"use client";

import { useRef } from "react";
import { appConfig } from "@/config/app";
import { useInstallPrompt } from "@/lib/use-install-prompt";

export function HeaderEnd() {
  const { canPrompt, isIosManual, promptInstall } = useInstallPrompt();
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const showButton = canPrompt || isIosManual;

  return (
    <div className="flex items-center gap-4 shrink-0">
      <span
        className={[
          "text-[14px] sm:text-[15px] text-mist",
          showButton ? "hidden sm:inline" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {appConfig.descriptor}
      </span>

      {showButton && (
        <button
          type="button"
          onClick={() => {
            if (canPrompt) {
              void promptInstall();
            } else {
              dialogRef.current?.showModal();
            }
          }}
          className="h-[40px] px-4 rounded-[12px] border-2 border-white/60 bg-transparent text-white text-[14px] font-bold hover:bg-white/[0.12] whitespace-nowrap cursor-pointer transition-colors"
        >
          {canPrompt ? "Install app" : "Add to home screen"}
        </button>
      )}

      {isIosManual && (
        <dialog
          ref={dialogRef}
          aria-labelledby="ios-install-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              event.currentTarget.close();
            }
          }}
          className="m-auto p-0 border-0 rounded-[24px] bg-[#F3F5FF] text-[#0A1050] w-[min(360px,calc(100vw-32px))] max-w-none backdrop:bg-[#0A1050]/60"
        >
          <div className="p-6">
            <h2
              id="ios-install-title"
              className="font-display text-[24px] leading-[1.1] font-bold tracking-[-0.03em] m-0"
            >
              Add Facecheck to your home screen
            </h2>
            <ol className="mt-4 mb-0 pl-5 list-decimal space-y-3 text-[16px] leading-[1.5]">
              <li>Tap the Share button in the browser toolbar.</li>
              <li>Scroll down and choose Add to Home Screen.</li>
              <li>
                Tap Add. Facecheck then opens full screen from your home
                screen.
              </li>
            </ol>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="mt-5 h-[48px] px-6 rounded-[14px] bg-[#0A1050] text-white text-[16px] font-bold inline-flex items-center justify-center cursor-pointer"
            >
              Done
            </button>
          </div>
        </dialog>
      )}
    </div>
  );
}
