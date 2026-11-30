import { type ReactNode } from "react";

type StageFrameProps = {
  children?: ReactNode;
  dragOver?: boolean;
  done?: boolean;
};

export function StageFrame({
  children,
  dragOver = false,
  done = false,
}: StageFrameProps) {
  return (
    <div
      className={[
        "relative overflow-hidden transition-colors",
        dragOver ? "bg-[#E3E8FF]" : "bg-stage",
        done
          ? "rounded-[28px] flex-none h-[min(62dvh,560px)] sm:rounded-[32px] sm:h-[min(56dvh,640px)]"
          : "rounded-[28px] flex-1 min-h-[360px] sm:rounded-[32px] sm:min-h-[420px]",
        "lg:rounded-l-[36px] lg:rounded-r-none lg:flex-none lg:h-full lg:min-h-[min(640px,calc(100dvh-132px))]",
      ].join(" ")}
    >
      {children}
    </div>
  );
}
