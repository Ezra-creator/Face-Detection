import { appConfig } from "@/config/app";
import { LogoMark } from "./logo-mark";

export function AppHeader() {
  return (
    <header className="flex items-center justify-between h-[56px] sm:h-auto pt-5 px-5 pb-0 sm:pt-6 sm:px-8 sm:pb-0 lg:py-[28px] lg:px-[48px] shrink-0">
      <div className="flex items-center gap-[12px]">
        <LogoMark className="w-[26px] h-[26px] sm:w-[28px] sm:h-[28px]" />
        <span className="font-display font-bold text-[22px] sm:text-[26px] tracking-[-0.02em] leading-none text-white">
          {appConfig.name}
        </span>
      </div>
      <span className="text-[14px] sm:text-[15px] text-mist">
        {appConfig.descriptor}
      </span>
    </header>
  );
}
