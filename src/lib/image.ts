export class DecodeError extends Error {
  constructor() {
    super("Could not decode image.");
    this.name = "DecodeError";
  }
}

export class TooLargeError extends Error {
  constructor() {
    super("Image is too large to upload even after compression.");
    this.name = "TooLargeError";
  }
}

export type PreparedImage = {
  blob: Blob;
  url: string;
  width: number;
  height: number;
};

const MAX_SIDE = 1280;
const MAX_SIZE = 3.5 * 1024 * 1024;
const QUALITIES = [0.88, 0.75, 0.6];
const MAX_ROUNDS = 4;

function scaleToFit(w: number, h: number): [number, number] {
  const longest = Math.max(w, h);
  if (longest <= MAX_SIDE) return [w, h];
  const scale = MAX_SIDE / longest;
  return [Math.round(w * scale), Math.round(h * scale)];
}

function drawToBlob(
  bitmap: ImageBitmap,
  width: number,
  height: number,
  quality: number
): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.resolve(null);
  ctx.drawImage(bitmap, 0, 0, width, height);
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/jpeg", quality);
  });
}

export async function prepareImage(input: Blob): Promise<PreparedImage> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(input, { imageOrientation: "from-image" });
  } catch {
    throw new DecodeError();
  }

  try {
    const [baseW, baseH] = scaleToFit(bitmap.width, bitmap.height);

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const dimScale = Math.pow(0.8, round);
      const w = Math.max(1, Math.round(baseW * dimScale));
      const h = Math.max(1, Math.round(baseH * dimScale));

      for (const quality of QUALITIES) {
        const blob = await drawToBlob(bitmap, w, h, quality);
        if (blob && blob.size <= MAX_SIZE) {
          return {
            blob,
            url: URL.createObjectURL(blob),
            width: w,
            height: h,
          };
        }
      }
    }

    throw new TooLargeError();
  } finally {
    bitmap.close();
  }
}
