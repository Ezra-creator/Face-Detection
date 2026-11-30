import type { Detection } from "@/types/detection";
import { formatWholePercent } from "@/lib/format";

type DetectionOverlayProps = {
  detections: Detection[];
  photoWidth: number;
  photoHeight: number;
};

export function DetectionOverlay({
  detections,
  photoWidth,
  photoHeight,
}: DetectionOverlayProps) {
  if (photoWidth <= 0 || photoHeight <= 0 || detections.length === 0) {
    return null;
  }

  return (
    <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
      {detections.map((det, index) => {
        const leftPct = (det.box.x1 / photoWidth) * 100;
        const topPct = (det.box.y1 / photoHeight) * 100;
        const widthPct = Math.max(0, ((det.box.x2 - det.box.x1) / photoWidth) * 100);
        const heightPct = Math.max(
          0,
          ((det.box.y2 - det.box.y1) / photoHeight) * 100
        );
        const label =
          detections.length > 1
            ? `${index + 1} · ${det.name} · ${formatWholePercent(det.confidence)}`
            : `${det.name} · ${formatWholePercent(det.confidence)}`;
        const placeInsideTop = topPct < 10;

        return (
          <div
            key={`${index}-${det.reportedBox.x1}-${det.reportedBox.y1}`}
            className="absolute border-[2.5px] border-sun outline outline-1 outline-navy/70 rounded-[6px]"
            style={{
              left: `${leftPct}%`,
              top: `${topPct}%`,
              width: `${widthPct}%`,
              height: `${heightPct}%`,
            }}
          >
            <span
              className={[
                "absolute left-0 bg-navy text-white text-[12px] font-bold leading-none px-2 py-1 rounded-[6px] whitespace-nowrap",
                placeInsideTop ? "top-1 left-1" : "-top-7 left-0",
              ].join(" ")}
            >
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
