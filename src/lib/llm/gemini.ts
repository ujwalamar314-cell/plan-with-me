import { z } from "zod";
import { LLMError } from "./errors";

const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
const DEFAULT_TIMEOUT_MS = 30_000;
const MAX_RETRIES = 2;
const TRANSIENT_STATUSES = new Set([429, 500, 502, 503, 504]);
const TRANSIENT_BACKOFF_MS = [1200, 2400];

export interface GenerateStructuredOptions<T extends z.ZodType> {
  systemPrompt: string;
  userMessage: string;
  schema: T;
  timeoutMs?: number;
  signal?: AbortSignal;
}

interface GeminiContentPart {
  text?: string;
}

interface GeminiContent {
  role: "user" | "model";
  parts: GeminiContentPart[];
}

interface GeminiApiResponse {
  candidates?: Array<{
    content?: {
      parts?: GeminiContentPart[];
    };
  }>;
  error?: {
    message?: string;
    code?: number;
  };
}

export function stripCodeFences(raw: string): string {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
}

function buildCombinedSignal(
  timeoutMs: number,
  externalSignal?: AbortSignal
): { signal: AbortSignal; cleanup: () => void } {
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort(new LLMError("timeout", `LLM request timed out after ${timeoutMs}ms`));
  }, timeoutMs);

  const onExternalAbort = () => {
    controller.abort(externalSignal?.reason ?? new Error("Request aborted"));
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      onExternalAbort();
    } else {
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      clearTimeout(timer);
      externalSignal?.removeEventListener("abort", onExternalAbort);
    },
  };
}

function formatZodIssues(error: z.ZodError): string {
  return error.issues
    .slice(0, 8)
    .map((issue) => `${issue.path.join(".") || "root"}: ${issue.message}`)
    .join("; ");
}

async function sleepWithSignal(
  ms: number,
  signal?: AbortSignal
): Promise<void> {
  if (signal?.aborted) {
    throw new LLMError("timeout", "LLM request aborted");
  }
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new LLMError("timeout", "LLM request aborted"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

async function callGeminiOnce(
  apiKey: string,
  model: string,
  systemPrompt: string,
  contents: GeminiContent[],
  timeoutMs: number,
  externalSignal?: AbortSignal
): Promise<string> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  const { signal, cleanup } = buildCombinedSignal(timeoutMs, externalSignal);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents,
        generationConfig: {
          responseMimeType: "application/json",
        },
      }),
      signal,
    });

    if (response.status === 429) {
      throw new LLMError("rate_limit", "Gemini API rate limit exceeded", 429);
    }

    const payload = (await response.json().catch(() => null)) as GeminiApiResponse | null;

    if (!response.ok) {
      const apiMsg = payload?.error?.message || `Gemini API returned HTTP ${response.status}`;
      throw new LLMError("api_error", apiMsg, response.status);
    }

    const text = payload?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("")
      .trim();

    if (!text) {
      throw new LLMError("invalid_output", "Gemini returned an empty response");
    }

    return text;
  } catch (err) {
    if (err instanceof LLMError) {
      throw err;
    }
    if (signal.aborted && signal.reason instanceof LLMError) {
      throw signal.reason;
    }
    if (err instanceof Error && err.name === "AbortError") {
      throw new LLMError("timeout", "LLM request aborted or timed out");
    }
    const message = err instanceof Error ? err.message : "Network request failed";
    throw new LLMError("network_error", message);
  } finally {
    cleanup();
  }
}

async function callGemini(
  apiKey: string,
  model: string,
  systemPrompt: string,
  contents: GeminiContent[],
  timeoutMs: number,
  externalSignal?: AbortSignal
): Promise<string> {
  for (let i = 0; i <= TRANSIENT_BACKOFF_MS.length; i++) {
    try {
      return await callGeminiOnce(
        apiKey,
        model,
        systemPrompt,
        contents,
        timeoutMs,
        externalSignal
      );
    } catch (err) {
      const isTransient =
        err instanceof LLMError &&
        err.status !== undefined &&
        TRANSIENT_STATUSES.has(err.status);
      if (isTransient && i < TRANSIENT_BACKOFF_MS.length) {
        await sleepWithSignal(TRANSIENT_BACKOFF_MS[i], externalSignal);
        continue;
      }
      throw err;
    }
  }
  throw new LLMError("api_error", "Gemini request failed after retries");
}

export async function generateStructured<T extends z.ZodType>(
  options: GenerateStructuredOptions<T>
): Promise<z.infer<T>> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new LLMError("missing_key", "GEMINI_API_KEY is not configured");
  }

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  const contents: GeminiContent[] = [
    { role: "user", parts: [{ text: options.userMessage }] },
  ];

  let lastError = "Unknown validation error";

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const rawText = await callGemini(
      apiKey,
      model,
      options.systemPrompt,
      contents,
      timeoutMs,
      options.signal
    );

    const cleaned = stripCodeFences(rawText);

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(cleaned);
    } catch (parseErr) {
      lastError =
        parseErr instanceof Error
          ? `Invalid JSON: ${parseErr.message}`
          : "Invalid JSON syntax";

      if (attempt < MAX_RETRIES) {
        contents.push(
          { role: "model", parts: [{ text: rawText }] },
          {
            role: "user",
            parts: [
              {
                text: `Your previous response could not be parsed (${lastError}). Return ONLY valid JSON matching the required schema.`,
              },
            ],
          }
        );
        continue;
      }
      throw new LLMError("invalid_output", `Invalid JSON after retries: ${lastError}`);
    }

    const validation = options.schema.safeParse(parsedJson);
    if (validation.success) {
      return validation.data;
    }

    lastError = formatZodIssues(validation.error);

    if (attempt < MAX_RETRIES) {
      contents.push(
        { role: "model", parts: [{ text: rawText }] },
        {
          role: "user",
          parts: [
            {
              text: `Your JSON failed schema validation: ${lastError}. Fix all fields and return ONLY valid JSON.`,
            },
          ],
        }
      );
      continue;
    }

    throw new LLMError(
      "invalid_output",
      `Schema validation failed after retries: ${lastError}`
    );
  }

  throw new LLMError("invalid_output", lastError);
}
