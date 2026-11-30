import { type ReactNode } from "react";
import { formatBytes, formatMs, formatPercent, formatPx } from "@/lib/format";
import type { DetectionResult } from "@/types/detection";

type ResultDetailsProps = {
  result: DetectionResult;
  photo: {
    width: number;
    height: number;
    size: number;
  };
};

type SectionProps = {
  title: string;
  children: ReactNode;
};

function DataSection({ title, children }: SectionProps) {
  return (
    <section className="mt-[10px] pt-[20px] border-t border-white/[0.28] first:mt-0 first:pt-0 first:border-t-0">
      <h2 className="font-display text-[18px] font-bold leading-tight text-white m-0 mb-[8px]">
        {title}
      </h2>
      {children}
    </section>
  );
}

type RowProps = {
  label: string;
  children: ReactNode;
  compact?: boolean;
  below?: ReactNode;
};

function DataRow({ label, children, compact = false, below }: RowProps) {
  return (
    <div className="grid grid-cols-[112px_1fr] sm:grid-cols-[132px_1fr] gap-x-[16px] py-[10px] border-b border-white/[0.14] last:border-b-0">
      <dt
        className={
          compact ? "text-[13px] text-mist" : "text-[14px] text-mist"
        }
      >
        {label}
      </dt>
      <dd
        className={[
          "text-white tabular-nums [word-break:break-word] m-0",
          compact
            ? "text-[13px] font-medium"
            : "text-[15px] font-bold",
        ].join(" ")}
      >
        {children}
      </dd>
      {below && <div className="col-span-2 mt-2">{below}</div>}
    </div>
  );
}

export function ResultDetails({ result, photo }: ResultDetailsProps) {
  const shown = result.detections.slice(0, 5);
  const totalDetections = result.detections.length;
  const multiple = totalDetections > 1;

  const runtimeEntries: Array<[string, string]> = [];
  if (result.runtime.task !== null) {
    runtimeEntries.push(["Task", result.runtime.task]);
  }
  if (result.runtime.ultralytics !== null) {
    runtimeEntries.push(["Ultralytics", result.runtime.ultralytics]);
  }
  if (result.runtime.torch !== null) {
    runtimeEntries.push(["PyTorch", result.runtime.torch]);
  }
  if (result.runtime.torchvision !== null) {
    runtimeEntries.push(["Torchvision", result.runtime.torchvision]);
  }
  if (result.runtime.python !== null) {
    runtimeEntries.push(["Python", result.runtime.python]);
  }

  const speed = result.speed;
  const speedTotal = speed
    ? speed.preprocess + speed.inference + speed.postprocess
    : 0;

  return (
    <div className="flex flex-col">
      {shown.map((det, index) => {
        const title = totalDetections === 1 ? "Face" : `Face ${index + 1}`;
        const boxW = det.reportedBox.x2 - det.reportedBox.x1;
        const boxH = det.reportedBox.y2 - det.reportedBox.y1;

        return (
          <DataSection
            key={`${index}-${det.classId}-${det.confidence}`}
            title={title}
          >
            <dl className="m-0">
              <DataRow label="Name">{det.name}</DataRow>
              <DataRow label="Class number">{det.classId}</DataRow>
              <DataRow
                label="Confidence"
                below={
                  multiple ? (
                    <div
                      className="h-[6px] rounded-[3px] bg-white/[0.28] overflow-hidden"
                      aria-hidden="true"
                    >
                      <div
                        className="h-full rounded-[3px] bg-sun"
                        style={{ width: `${det.confidence * 100}%` }}
                      />
                    </div>
                  ) : undefined
                }
              >
                <span>{formatPercent(det.confidence)}</span>
                <span className="ml-[8px] text-[13px] font-normal text-mist">
                  {String(det.confidence)}
                </span>
              </DataRow>
              <DataRow label="Top-left corner">
                {`${formatPx(det.reportedBox.x1)}, ${formatPx(det.reportedBox.y1)} px`}
              </DataRow>
              <DataRow label="Bottom-right corner">
                {`${formatPx(det.reportedBox.x2)}, ${formatPx(det.reportedBox.y2)} px`}
              </DataRow>
              <DataRow label="Box size">
                {`${formatPx(boxW)} × ${formatPx(boxH)} px`}
              </DataRow>
            </dl>
            {index === 4 && totalDetections > 5 && (
              <p className="mt-2 text-[14px] text-mist">
                Showing the 5 most confident of {totalDetections}.
              </p>
            )}
          </DataSection>
        );
      })}

      <DataSection title="Photo">
        <dl className="m-0">
          <DataRow label="Sent to the model">
            {`${photo.width} × ${photo.height} px, ${formatBytes(photo.size)}`}
          </DataRow>
          {result.reportedShape !== null && (
            <DataRow label="Shape reported by the model">
              {`${result.reportedShape[0]}, ${result.reportedShape[1]}`}
            </DataRow>
          )}
        </dl>
      </DataSection>

      {speed !== null && (
        <DataSection title="Speed">
          <div
            className="h-[8px] rounded-[4px] flex gap-[2px] mb-2 overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="bg-sun h-full min-w-0"
              style={{ flexGrow: speedTotal > 0 ? speed.preprocess : 1, flexBasis: 0 }}
            />
            <div
              className="bg-white h-full min-w-0"
              style={{ flexGrow: speedTotal > 0 ? speed.inference : 1, flexBasis: 0 }}
            />
            <div
              className="bg-mist h-full min-w-0"
              style={{ flexGrow: speedTotal > 0 ? speed.postprocess : 1, flexBasis: 0 }}
            />
          </div>
          <dl className="m-0">
            <DataRow label="Preprocess">{`${formatMs(speed.preprocess)} ms`}</DataRow>
            <DataRow label="Inference">{`${formatMs(speed.inference)} ms`}</DataRow>
            <DataRow label="Postprocess">{`${formatMs(speed.postprocess)} ms`}</DataRow>
            <DataRow label="Total">{`${formatMs(speedTotal)} ms`}</DataRow>
          </dl>
        </DataSection>
      )}

      {runtimeEntries.length > 0 && (
        <DataSection title="Model">
          <dl className="m-0">
            {runtimeEntries.map(([label, value]) => (
              <DataRow key={label} label={label} compact>
                {value}
              </DataRow>
            ))}
          </dl>
        </DataSection>
      )}

      <details className="mt-[10px] pt-[20px] border-t border-white/[0.28]">
        <summary className="text-[14px] font-bold text-white cursor-pointer rounded-[4px] select-none">
          Raw JSON
        </summary>
        <pre className="mt-3 bg-black/[0.22] p-[14px] rounded-[12px] font-[ui-monospace,SFMono-Regular,Menlo,Consolas,monospace] text-[12px] leading-[1.5] text-white max-h-[260px] overflow-auto">
          {JSON.stringify(result.raw, null, 2)}
        </pre>
      </details>
    </div>
  );
}
