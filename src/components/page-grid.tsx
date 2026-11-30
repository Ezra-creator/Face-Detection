import { type ReactNode } from "react";

type PageGridProps = {
  heading: ReactNode;
  stage: ReactNode;
  side: ReactNode;
  actions: ReactNode;
  done?: boolean;
};

export function PageGrid({
  heading,
  stage,
  side,
  actions,
  done = false,
}: PageGridProps) {
  const hasSide = side !== null && side !== undefined && side !== false;

  return (
    <main className="flex-1 flex flex-col lg:min-h-0 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-[64px] lg:grid-rows-[auto_minmax(0,1fr)_auto] lg:gap-y-[40px] lg:pt-[8px] lg:pr-0 lg:pb-[40px] lg:pl-[48px]">
      <div className="px-5 pt-[22px] pb-[18px] sm:px-8 sm:pt-[28px] sm:pb-[24px] lg:p-0 lg:col-start-1 lg:row-start-1">
        {heading}
      </div>

      <div
        className={[
          "mx-4 sm:mx-8 lg:mx-0 flex flex-col lg:block lg:min-h-0 lg:col-start-2 lg:row-start-1 lg:row-span-3",
          done ? "flex-none" : "flex-1",
        ].join(" ")}
      >
        {stage}
      </div>

      {hasSide && (
        <div className="lg:col-start-1 lg:row-start-2 lg:min-h-0 lg:overflow-y-auto lg:pr-[8px] lg:[scrollbar-width:thin] lg:[scrollbar-color:rgba(255,255,255,0.45)_transparent]">
          {side}
        </div>
      )}

      <div className="sticky bottom-0 z-10 bg-brand border-t border-white/[0.28] flex flex-col gap-[10px] pt-4 px-4 pb-[max(28px,calc(env(safe-area-inset-bottom,0px)+12px))] [&>button]:w-full sm:flex-row sm:gap-[12px] sm:pt-4 sm:px-8 sm:pb-8 sm:[&>button]:w-auto sm:[&>button]:flex-1 lg:static lg:z-auto lg:bg-transparent lg:border-t-0 lg:p-0 lg:flex-row lg:justify-start lg:col-start-1 lg:row-start-3 lg:self-end lg:[&>button]:flex-none">
        {actions}
      </div>
    </main>
  );
}
