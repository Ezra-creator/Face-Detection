import type { Detection } from "@/types/detection";
import { DetectionOverlay } from "./detection-overlay";

type PhotoViewProps = {
  url: string;
  width: number;
  height: number;
  alt?: string;
  dimmed?: boolean;
  scanning?: boolean;
  detections?: Detection[];
  caption: string;
};

export function PhotoView({
  url,
  width,
  height,
  alt = "Selected photo",
  dimmed = false,
  scanning = false,
  detections = [],
  caption,
}: PhotoViewProps) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{ containerType: "size" }}
    >
      <div
        className="relative isolate"
        style={{
          width: `min(100cqw, calc(100cqh * ${width} / ${height}))`,
          height: `min(100cqh, calc(100cqw * ${height} / ${width}))`,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={url}
          alt={alt}
          className={[
            "w-full h-full block select-none",
            dimmed ? "opacity-70" : "",
          ].join(" ")}
        />
        {detections.length > 0 && (
          <DetectionOverlay
            detections={detections}
            photoWidth={width}
            photoHeight={height}
          />
        )}
      </div>

      {scanning && (
        <div
          className="absolute inset-x-0 h-[2px] bg-sun motion-reduce:hidden"
          style={{ animation: "sweep 1.6s linear infinite" }}
        />
      )}

      <span className="absolute left-4 bottom-4 bg-navy text-white rounded-[8px] py-[6px] px-[10px] text-[13px] font-semibold leading-tight">
        {caption}
      </span>
    </div>
  );
}
