export type DetectErrorCode =
  | "INVALID_IMAGE"
  | "UNSUPPORTED_TYPE"
  | "TOO_LARGE"
  | "FORBIDDEN_ORIGIN"
  | "SERVER_MISCONFIGURED"
  | "UPSTREAM_AUTH"
  | "UPSTREAM_RATE_LIMIT"
  | "UPSTREAM_TIMEOUT"
  | "UPSTREAM_ERROR";

export type DetectErrorBody = {
  error: { code: DetectErrorCode; message: string };
};
