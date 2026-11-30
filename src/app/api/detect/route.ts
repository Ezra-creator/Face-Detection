import { NextRequest, NextResponse } from "next/server";
import type { DetectErrorBody, DetectErrorCode } from "@/types/api";
import { isAllowedType, signatureMatchesMime } from "@/lib/mime-check";

export const maxDuration = 30;

const MAX_CONTENT_LENGTH = 5 * 1024 * 1024;
const MAX_FILE_SIZE = 4 * 1024 * 1024;

function errorBody(code: DetectErrorCode, message: string): DetectErrorBody {
  return { error: { code, message } };
}

function errorResponse(
  status: number,
  code: DetectErrorCode,
  message: string,
  extra?: Record<string, string>
): NextResponse {
  return NextResponse.json(errorBody(code, message), {
    status,
    headers: { "Cache-Control": "no-store", ...extra },
  });
}

function parseConfidence(raw: string | undefined): number {
  if (raw === undefined || raw.trim() === "") return 0.25;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > 1) return 0.25;
  return parsed;
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const origin = request.headers.get("origin");
  if (origin !== null) {
    const requestHost = request.headers.get("host") ?? "";
    try {
      const originHost = new URL(origin).host;
      if (originHost !== requestHost) {
        return errorResponse(403, "FORBIDDEN_ORIGIN", "Forbidden.");
      }
    } catch {
      return errorResponse(403, "FORBIDDEN_ORIGIN", "Forbidden.");
    }
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader !== null) {
    const contentLength = parseInt(contentLengthHeader, 10);
    if (!isNaN(contentLength) && contentLength > MAX_CONTENT_LENGTH) {
      return errorResponse(413, "TOO_LARGE", "File too large.");
    }
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return errorResponse(
      400,
      "INVALID_IMAGE",
      "Could not read the uploaded file."
    );
  }

  const fileEntry = formData.get("file");
  if (!(fileEntry instanceof File)) {
    return errorResponse(400, "INVALID_IMAGE", "No image file was provided.");
  }

  if (!isAllowedType(fileEntry.type)) {
    return errorResponse(415, "UNSUPPORTED_TYPE", "Unsupported image type.");
  }

  // Reject empty uploads before reading magic bytes so 0-byte images report INVALID_IMAGE.
  if (fileEntry.size === 0) {
    return errorResponse(400, "INVALID_IMAGE", "The file is empty.");
  }

  const signatureOk = await signatureMatchesMime(fileEntry);
  if (!signatureOk) {
    return errorResponse(
      415,
      "UNSUPPORTED_TYPE",
      "File type does not match its content."
    );
  }

  if (fileEntry.size > MAX_FILE_SIZE) {
    return errorResponse(413, "TOO_LARGE", "File too large.");
  }

  const apiKey = process.env.ULTRALYTICS_API_KEY;
  const modelUrl = process.env.MODEL_PREDICT_URL;

  if (!apiKey) {
    console.error("[detect] missing ULTRALYTICS_API_KEY");
    return errorResponse(
      500,
      "SERVER_MISCONFIGURED",
      "Server configuration error."
    );
  }
  if (!modelUrl) {
    console.error("[detect] missing MODEL_PREDICT_URL");
    return errorResponse(
      500,
      "SERVER_MISCONFIGURED",
      "Server configuration error."
    );
  }

  const conf = parseConfidence(process.env.DETECTION_CONF);

  const upstream = new FormData();
  upstream.append("file", fileEntry, fileEntry.name || "photo.jpg");
  upstream.append("conf", String(conf));

  let upstreamResponse: Response;
  try {
    upstreamResponse = await fetch(modelUrl, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: upstream,
      signal: AbortSignal.timeout(25_000),
    });
  } catch (err) {
    if (
      err instanceof Error &&
      (err.name === "TimeoutError" || err.name === "AbortError")
    ) {
      return errorResponse(
        504,
        "UPSTREAM_TIMEOUT",
        "The model did not respond in time."
      );
    }
    return errorResponse(502, "UPSTREAM_ERROR", "Could not reach the model.");
  }

  if (!upstreamResponse.ok) {
    const status = upstreamResponse.status;
    console.error(`[detect] upstream ${status}`);

    if (status === 401 || status === 403) {
      return errorResponse(
        502,
        "UPSTREAM_AUTH",
        "Authentication with the model failed."
      );
    }
    if (status === 429) {
      const retryAfter = upstreamResponse.headers.get("retry-after");
      return errorResponse(
        429,
        "UPSTREAM_RATE_LIMIT",
        "Rate limit reached.",
        retryAfter ? { "Retry-After": retryAfter } : undefined
      );
    }
    return errorResponse(
      502,
      "UPSTREAM_ERROR",
      "The model returned an error."
    );
  }

  let result: unknown;
  try {
    result = await upstreamResponse.json();
  } catch {
    return errorResponse(
      502,
      "UPSTREAM_ERROR",
      "Could not parse the model response."
    );
  }

  return NextResponse.json(result, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}
