import type {
  Detection,
  DetectionResult,
  InferenceSpeed,
  ModelRuntime,
} from "@/types/detection";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function finiteNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function nonEmptyString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function parseDetectionsList(
  results: unknown,
  photoWidth: number,
  photoHeight: number
): Detection[] {
  if (!Array.isArray(results)) return [];

  const detections: Detection[] = [];
  for (const item of results) {
    if (!isRecord(item)) continue;

    const name = nonEmptyString(item.name);
    const classId = finiteNumber(item.class);
    const confidence = finiteNumber(item.confidence);
    if (
      name === null ||
      classId === null ||
      confidence === null ||
      confidence < 0 ||
      confidence > 1
    ) {
      continue;
    }

    if (!isRecord(item.box)) continue;
    const x1 = finiteNumber(item.box.x1);
    const y1 = finiteNumber(item.box.y1);
    const x2 = finiteNumber(item.box.x2);
    const y2 = finiteNumber(item.box.y2);
    if (x1 === null || y1 === null || x2 === null || y2 === null) continue;

    detections.push({
      name,
      classId,
      confidence,
      reportedBox: { x1, y1, x2, y2 },
      box: {
        x1: clamp(x1, 0, photoWidth),
        y1: clamp(y1, 0, photoHeight),
        x2: clamp(x2, 0, photoWidth),
        y2: clamp(y2, 0, photoHeight),
      },
    });
  }

  detections.sort((a, b) => b.confidence - a.confidence);
  return detections;
}

function parseSpeed(value: unknown): InferenceSpeed | null {
  if (!isRecord(value)) return null;
  const preprocess = finiteNumber(value.preprocess);
  const inference = finiteNumber(value.inference);
  const postprocess = finiteNumber(value.postprocess);
  if (preprocess === null || inference === null || postprocess === null) {
    return null;
  }
  return { preprocess, inference, postprocess };
}

function parseShape(value: unknown): [number, number] | null {
  if (!Array.isArray(value) || value.length !== 2) return null;
  const first = finiteNumber(value[0]);
  const second = finiteNumber(value[1]);
  if (first === null || second === null) return null;
  return [first, second];
}

function parseRuntime(metadata: unknown): ModelRuntime {
  if (!isRecord(metadata)) {
    return {
      task: null,
      ultralytics: null,
      torch: null,
      torchvision: null,
      python: null,
    };
  }
  const version = isRecord(metadata.version) ? metadata.version : null;
  return {
    task: nonEmptyString(metadata.task),
    ultralytics: nonEmptyString(version?.ultralytics),
    torch: nonEmptyString(version?.torch),
    torchvision: nonEmptyString(version?.torchvision),
    python: nonEmptyString(version?.python),
  };
}

export function parseDetections(
  raw: unknown,
  photoWidth: number,
  photoHeight: number
): DetectionResult {
  const root = isRecord(raw) ? raw : null;
  const images = root && Array.isArray(root.images) ? root.images : null;
  const firstImage =
    images && images.length > 0 && isRecord(images[0]) ? images[0] : null;

  return {
    detections: parseDetectionsList(
      firstImage?.results,
      photoWidth,
      photoHeight
    ),
    speed: parseSpeed(firstImage?.speed),
    reportedShape: parseShape(firstImage?.shape),
    runtime: parseRuntime(root?.metadata),
    raw,
  };
}
