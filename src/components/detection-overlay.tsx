import type { Detection } from "@/types/detection";
import { formatWholePercent } from "@/lib/format";

type DetectionOverlayProps = {
  detections: Detection[];
  photoWidth: number;
  photoHeight: number;
};

const CORNERS = [
  {
    className:
      "-top-[2px] -left-[2px] rounded-tl-[4px] border-t-[4px] border-l-[4px]",
    shadow: "-1.5px -1.5px 0 0 #0A1050",
  },
  {
    className:
      "-top-[2px] -right-[2px] rounded-tr-[4px] border-t-[4px] border-r-[4px]",
    shadow: "1.5px -1.5px 0 0 #0A1050",
  },
  {
    className:
      "-bottom-[2px] -left-[2px] rounded-bl-[4px] border-b-[4px] border-l-[4px]",
    shadow: "-1.5px 1.5px 0 0 #0A1050",
  },
  {
    className:
      "-bottom-[2px] -right-[2px] rounded-br-[4px] border-b-[4px] border-r-[4px]",
    shadow: "1.5px 1.5px 0 0 #0A1050",
  },
] as const;

export function DetectionOverlay({
  detections,
  photoWidth,
  photoHeight,
}: DetectionOverlayProps) {
  if (photoWidth <= 0 || photoHeight <= 0 || detections.length === 0) {
    return null;
  }

  return (
    <div
      className="absolute inset-0 z-10 pointer-events-none"
      aria-hidden="true"
    >
      {detections.map((det, index) => {
        const leftPct = (det.box.x1 / photoWidth) * 100;
        const topPct = (det.box.y1 / photoHeight) * 100;
        const widthPct = Math.max(
          0,
          ((det.box.x2 - det.box.x1) / photoWidth) * 100
        );
        const heightPct = Math.max(
          0,
          ((det.box.y2 - det.box.y1) / photoHeight) * 100
        );
        const label =
          detections.length > 1
            ? `${index + 1} · ${det.name} · ${formatWholePercent(det.confidence)}`
            : `${det.name} · ${formatWholePercent(det.confidence)}`;
        const placeInsideTop = topPct < 14;
        const alignRight = leftPct > 65;

        return (
          <div
            key={`${index}-${det.reportedBox.x1}-${det.reportedBox.y1}`}
            className="absolute rounded-[4px] border-2 border-[#FFE14D]"
            style={{
              left: `${leftPct}%`,
              top: `${topPct}%`,
              width: `${widthPct}%`,
              height: `${heightPct}%`,
              boxShadow:
                "0 0 0 1.5px #0A1050, inset 0 0 0 1px rgba(10, 16, 80, 0.5)",
              animation:
                "box-reveal 220ms cubic-bezier(0.22, 1, 0.36, 1) backwards",
            }}
          >
            {CORNERS.map((corner, cIdx) => (
              <span
                key={cIdx}
                className={`absolute w-[clamp(10px,18%,20px)] h-[clamp(10px,18%,20px)] border-[#FFE14D] ${corner.className}`}
                style={{ boxShadow: corner.shadow }}
              />
            ))}
            <span
              className={[
                "absolute bg-[#FFE14D] text-[#0A1050] border border-[#0A1050] text-[12px] font-bold leading-none px-2 py-1 rounded-[6px] whitespace-nowrap",
                placeInsideTop ? "top-1.5" : "-top-7",
                alignRight
                  ? placeInsideTop
                    ? "right-1.5"
                    : "right-0"
                  : placeInsideTop
                    ? "left-1.5"
                    : "left-0",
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
