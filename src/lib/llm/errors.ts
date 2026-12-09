export type LLMErrorCode =
  | "missing_key"
  | "network_error"
  | "rate_limit"
  | "timeout"
  | "invalid_output"
  | "api_error";

export class LLMError extends Error {
  readonly code: LLMErrorCode;
  readonly status?: number;

  constructor(code: LLMErrorCode, message: string, status?: number) {
    super(message);
    this.name = "LLMError";
    this.code = code;
    this.status = status;
  }
}
