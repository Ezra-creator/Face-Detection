import type { DetectErrorCode } from "@/types/api";

type ErrorExtCode = DetectErrorCode | "NETWORK" | "TIMEOUT";

const USER_MESSAGES: Record<ErrorExtCode, string> = {
  INVALID_IMAGE: "That file isn't a photo the model can read. Try a JPEG or PNG.",
  UNSUPPORTED_TYPE: "That file isn't a photo the model can read. Try a JPEG or PNG.",
  TOO_LARGE: "That photo is too large, even after shrinking it. Try another one.",
  UPSTREAM_TIMEOUT: "The model took too long to answer. Try again in a moment.",
  TIMEOUT: "The model took too long to answer. Try again in a moment.",
  UPSTREAM_RATE_LIMIT: "Too many requests right now. Wait a few seconds and try again.",
  UPSTREAM_AUTH: "The app can't reach the model right now.",
  SERVER_MISCONFIGURED: "The app can't reach the model right now.",
  FORBIDDEN_ORIGIN: "The app can't reach the model right now.",
  NETWORK: "No connection. Check your internet and try again.",
  UPSTREAM_ERROR: "Something went wrong on the model's side. Try again.",
};

export class DetectRequestError extends Error {
  code: ErrorExtCode;

  constructor(code: ErrorExtCode) {
    super(USER_MESSAGES[code]);
    this.name = "DetectRequestError";
    this.code = code;
  }
}

export async function submitPhoto(
  blob: Blob,
  callerSignal: AbortSignal
): Promise<unknown> {
  const form = new FormData();
  form.append("file", blob, "photo.jpg");

  const timeoutSignal = AbortSignal.timeout(35_000);
  const signal = AbortSignal.any([callerSignal, timeoutSignal]);

  let response: Response;
  try {
    response = await fetch("/api/detect", {
      method: "POST",
      body: form,
      signal,
    });
  } catch (err) {
    if (callerSignal.aborted) throw err;
    if (
      timeoutSignal.aborted ||
      (err instanceof Error && err.name === "TimeoutError")
    ) {
      throw new DetectRequestError("TIMEOUT");
    }
    if (err instanceof Error && err.name === "AbortError") throw err;
    throw new DetectRequestError("NETWORK");
  }

  if (!response.ok) {
    let code: ErrorExtCode = "UPSTREAM_ERROR";
    try {
      const body = (await response.json()) as { error?: { code?: string } };
      const raw = body?.error?.code;
      if (typeof raw === "string" && raw in USER_MESSAGES) {
        code = raw as ErrorExtCode;
      }
    } catch {
      if (response.status === 413) code = "TOO_LARGE";
    }
    throw new DetectRequestError(code);
  }

  return response.json();
}
