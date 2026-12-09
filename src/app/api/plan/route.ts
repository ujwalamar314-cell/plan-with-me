import { NextResponse } from "next/server";
import { LLMError } from "@/lib/llm";
import {
  DEFAULT_TIME_BUDGET_MS,
  runPlanningLoop,
} from "@/lib/orchestrator";
import { EventInputSchema, type AgentEvent } from "@/lib/schemas";

export const maxDuration = 60;

function toSafeErrorMessage(err: unknown): string {
  if (err instanceof LLMError) {
    switch (err.code) {
      case "missing_key":
        return "Server configuration error: Gemini API key is not configured.";
      case "rate_limit":
        return "AI service is currently rate-limited. Please try again shortly.";
      case "timeout":
        return "The planning request timed out. Please try again.";
      case "network_error":
        return "Unable to reach the AI service. Please try again.";
      case "invalid_output":
        return "The AI returned an invalid plan format. Please retry.";
      case "api_error":
        return "The AI service returned an error. Please try again.";
    }
  }
  return "An unexpected error occurred while generating the plan.";
}

function formatSseEvent(event: AgentEvent): string {
  return `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body" },
      { status: 400 }
    );
  }

  const parsed = EventInputSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    const message = firstIssue
      ? `${firstIssue.path.join(".") || "input"}: ${firstIssue.message}`
      : "Invalid event input";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const input = parsed.data;
  const abortController = new AbortController();
  const encoder = new TextEncoder();

  const onRequestAbort = () => {
    abortController.abort(new Error("Client disconnected"));
  };
  if (request.signal.aborted) {
    abortController.abort(new Error("Client disconnected"));
  } else {
    request.signal.addEventListener("abort", onRequestAbort, { once: true });
  }

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let closed = false;
      let errorEventSent = false;

      const safeClose = () => {
        if (!closed) {
          closed = true;
          try {
            controller.close();
          } catch {
            // Stream already closed by consumer
          }
        }
      };

      const sendEvent = (event: AgentEvent) => {
        if (closed || abortController.signal.aborted) return;
        const safeEvent: AgentEvent =
          event.type === "error"
            ? {
                ...event,
                message: toSafeErrorMessageFromString(event.message),
              }
            : event;
        if (safeEvent.type === "error") {
          errorEventSent = true;
        }
        try {
          controller.enqueue(encoder.encode(formatSseEvent(safeEvent)));
        } catch {
          abortController.abort(new Error("Stream enqueue failed"));
        }
      };

      try {
        await runPlanningLoop({
          input,
          timeBudgetMs: DEFAULT_TIME_BUDGET_MS,
          signal: abortController.signal,
          onEvent: sendEvent,
        });
      } catch (err) {
        if (!abortController.signal.aborted && !errorEventSent) {
          sendEvent({
            type: "error",
            timestamp: new Date().toISOString(),
            round: 0,
            message: toSafeErrorMessage(err),
          });
        }
      } finally {
        request.signal.removeEventListener("abort", onRequestAbort);
        safeClose();
      }
    },
    cancel() {
      abortController.abort(new Error("Stream cancelled by client"));
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}

function toSafeErrorMessageFromString(raw: string): string {
  const lower = raw.toLowerCase();
  if (lower.includes("gemini_api_key") || lower.includes("api key")) {
    return "Server configuration error: Gemini API key is not configured.";
  }
  if (lower.includes("rate limit") || lower.includes("429")) {
    return "AI service is currently rate-limited. Please try again shortly.";
  }
  if (lower.includes("timed out") || lower.includes("timeout")) {
    return "The planning request timed out. Please try again.";
  }
  if (lower.includes("503") || lower.includes("high demand")) {
    return "AI service is temporarily busy. Please try again.";
  }
  return "Planning failed due to a server error. Please try again.";
}
