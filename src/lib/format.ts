export function formatPx(n: number): string {
  return n.toFixed(1);
}

export function formatMs(n: number): string {
  return n.toFixed(1);
}

export function formatPercent(confidence: number): string {
  return `${(confidence * 100).toFixed(1)}%`;
}

export function formatWholePercent(confidence: number): string {
  return `${Math.round(confidence * 100)}%`;
}

export function formatBytes(n: number): string {
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}
