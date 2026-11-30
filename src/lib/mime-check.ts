const SIGNATURES: Record<string, (bytes: Uint8Array) => boolean> = {
  "image/jpeg": (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  "image/png": (b) =>
    b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  "image/webp": (b) =>
    b[0] === 0x52 &&
    b[1] === 0x49 &&
    b[2] === 0x46 &&
    b[3] === 0x46 &&
    b[8] === 0x57 &&
    b[9] === 0x45 &&
    b[10] === 0x42 &&
    b[11] === 0x50,
};

const ALLOWED = new Set(Object.keys(SIGNATURES));

export function isAllowedType(mimeType: string): boolean {
  return ALLOWED.has(mimeType);
}

export async function signatureMatchesMime(file: File): Promise<boolean> {
  // Read enough bytes for the longest signature (WebP needs 12)
  const slice = file.slice(0, 12);
  const buffer = await slice.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const check = SIGNATURES[file.type];
  if (!check) return false;
  return check(bytes);
}
