export type BoundingBox = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
};

export type Detection = {
  name: string;
  classId: number;
  confidence: number;
  box: BoundingBox;
  reportedBox: BoundingBox;
};

export type InferenceSpeed = {
  preprocess: number;
  inference: number;
  postprocess: number;
};

export type ModelRuntime = {
  task: string | null;
  ultralytics: string | null;
  torch: string | null;
  torchvision: string | null;
  python: string | null;
};

export type DetectionResult = {
  detections: Detection[];
  speed: InferenceSpeed | null;
  reportedShape: [number, number] | null;
  runtime: ModelRuntime;
  raw: unknown;
};
