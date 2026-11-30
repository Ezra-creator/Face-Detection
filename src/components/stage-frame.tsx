import { type ReactNode } from "react";

type StageFrameProps = {
  children?: ReactNode;
  dragOver?: boolean;
};

export function StageFrame({ children, dragOver = false }: StageFrameProps) {
  return (
    <div
      className={[
        "relative overflow-hidden transition-colors",
        dragOver ? "bg-[#E3E8FF]" : "bg-stage",
        "rounded-[28px] flex-1 min-h-[360px]",
        "sm:rounded-[32px] sm:min-h-[420px]",
        "lg:rounded-l-[36px] lg:rounded-r-none lg:flex-none lg:h-full lg:min-h-[640px]",
      ].join(" ")}
    >
      {children}
    </div>
  );
}
