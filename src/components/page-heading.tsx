import { appConfig } from "@/config/app";
import { formatWholePercent } from "@/lib/format";
import type { DetectionResult } from "@/types/detection";

type PageHeadingProps = {
  status: "idle" | "camera" | "preparing" | "submitting" | "failed" | "done";
  result?: DetectionResult | null;
};

export function PageHeading({ status, result = null }: PageHeadingProps) {
  if (status === "done" && result) {
    const count = result.detections.length;
    const sole = count === 1 ? result.detections[0] : null;
    const headline = sole
      ? `Detected ${sole.name} with ${formatWholePercent(sole.confidence)} confidence.`
      : count > 1
        ? `Detected ${count} faces.`
        : "No face found.";

    return (
      <>
        <h1 className="font-display font-bold tracking-[-0.035em] leading-[1] text-balance text-white m-0 text-[28px] sm:text-[40px] lg:text-[48px]">
          {headline}
        </h1>
        {sole && (
          <div
            className="mt-4 max-w-[400px] h-[8px] rounded-[4px] bg-white/[0.28] overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="h-full rounded-[4px] bg-sun"
              style={{ width: `${sole.confidence * 100}%` }}
            />
          </div>
        )}
        {count === 0 && (
          <p className="mt-[14px] text-[16px] leading-[1.5] text-mist">
            Try a clearer photo with the face turned toward the camera.
          </p>
        )}
      </>
    );
  }

  return (
    <>
      <h1 className="font-display text-[38px] leading-[0.98] sm:text-[56px] sm:leading-[0.96] lg:text-[72px] lg:leading-[0.96] font-bold tracking-[-0.035em] text-balance text-white m-0 sm:mb-[24px]">
        {appConfig.tagline}
      </h1>
      <p className="hidden sm:block text-[18px] leading-[1.55] text-mist max-w-[460px] lg:max-w-[400px]">
        {appConfig.description}
      </p>
    </>
  );
}
