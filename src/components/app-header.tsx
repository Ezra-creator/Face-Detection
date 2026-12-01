import { appConfig } from "@/config/app";
import { HeaderEnd } from "./header-end";
import { LogoMark } from "./logo-mark";

export function AppHeader() {
  return (
    <header className="flex items-center justify-between min-h-[calc(56px+env(safe-area-inset-top))] sm:min-h-0 pt-[calc(20px+env(safe-area-inset-top))] pl-[max(20px,env(safe-area-inset-left))] pr-[max(20px,env(safe-area-inset-right))] pb-0 sm:pt-[calc(24px+env(safe-area-inset-top))] sm:pl-[max(32px,env(safe-area-inset-left))] sm:pr-[max(32px,env(safe-area-inset-right))] sm:pb-0 lg:pt-[calc(28px+env(safe-area-inset-top))] lg:pb-[28px] lg:pl-[max(48px,env(safe-area-inset-left))] lg:pr-[max(48px,env(safe-area-inset-right))] shrink-0">
      <div className="flex items-center gap-[12px]">
        <LogoMark className="w-[26px] h-[26px] sm:w-[28px] sm:h-[28px]" />
        <span className="font-display font-bold text-[22px] sm:text-[26px] tracking-[-0.02em] leading-none text-white">
          {appConfig.name}
        </span>
      </div>
      <HeaderEnd />
    </header>
  );
}
