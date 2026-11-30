import { type ReactNode } from "react";

type PageGridProps = {
  heading: ReactNode;
  stage: ReactNode;
  side: ReactNode;
  actions: ReactNode;
};

export function PageGrid({ heading, stage, side, actions }: PageGridProps) {
  const hasSide = side !== null && side !== undefined && side !== false;

  return (
    <main className="flex-1 flex flex-col lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-[64px] lg:grid-rows-[auto_1fr_auto] lg:gap-y-[40px] lg:pt-[8px] lg:pr-0 lg:pb-[40px] lg:pl-[48px]">
      <div className="px-5 pt-[22px] pb-[18px] sm:px-8 sm:pt-[28px] sm:pb-[24px] lg:p-0 lg:col-start-1 lg:row-start-1">
        {heading}
      </div>

      <div className="mx-4 sm:mx-8 lg:mx-0 flex-1 flex flex-col lg:block lg:col-start-2 lg:row-start-1 lg:row-span-3">
        {stage}
      </div>

      {hasSide && (
        <div className="lg:col-start-1 lg:row-start-2">{side}</div>
      )}

      <div className="flex flex-col gap-[10px] pt-4 px-4 pb-[max(28px,calc(env(safe-area-inset-bottom,0px)+12px))] [&>button]:w-full sm:flex-row sm:gap-[12px] sm:pt-4 sm:px-8 sm:pb-8 sm:[&>button]:w-auto sm:[&>button]:flex-1 lg:flex-row lg:justify-start lg:p-0 lg:col-start-1 lg:row-start-3 lg:self-end lg:[&>button]:flex-none">
        {actions}
      </div>
    </main>
  );
}
