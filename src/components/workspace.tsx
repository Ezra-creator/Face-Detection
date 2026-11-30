"use client";

import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { PageGrid } from "./page-grid";
import { StageFrame } from "./stage-frame";
import { CornerBrackets } from "./corner-brackets";
import { HowItWorks } from "./how-it-works";
import { Button } from "./button";
import {
  CameraIcon,
  PlusIcon,
  RefreshIcon,
  ScanIcon,
  ShutterIcon,
  UploadIcon,
} from "./icons";
import { prepareImage, DecodeError, TooLargeError } from "@/lib/image";
import { submitPhoto, DetectRequestError } from "@/lib/detect-client";
import { useCamera } from "@/lib/use-camera";
import { appConfig } from "@/config/app";

type PreparedPhoto = {
  blob: Blob;
  url: string;
  width: number;
  height: number;
};

type State =
  | { status: "idle" }
  | { status: "camera" }
  | { status: "ready"; photo: PreparedPhoto }
  | { status: "submitting"; photo: PreparedPhoto }
  | { status: "failed"; photo: PreparedPhoto; message: string }
  | { status: "done"; photo: PreparedPhoto; result: unknown };

type Action =
  | { type: "OPEN_CAMERA" }
  | { type: "PHOTO_READY"; photo: PreparedPhoto }
  | { type: "SUBMIT" }
  | { type: "SUCCESS"; result: unknown }
  | { type: "FAIL"; message: string }
  | { type: "RESET" }
  | { type: "CANCEL_SUBMIT" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "OPEN_CAMERA":
      return { status: "camera" };
    case "PHOTO_READY":
      return { status: "ready", photo: action.photo };
    case "SUBMIT":
      if (state.status !== "ready" && state.status !== "failed") return state;
      return { status: "submitting", photo: state.photo };
    case "SUCCESS":
      if (state.status !== "submitting") return state;
      return { status: "done", photo: state.photo, result: action.result };
    case "FAIL":
      if (state.status !== "submitting") return state;
      return { status: "failed", photo: state.photo, message: action.message };
    case "CANCEL_SUBMIT":
      if (state.status !== "submitting") return state;
      return { status: "ready", photo: state.photo };
    case "RESET":
      return { status: "idle" };
    default:
      return state;
  }
}

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function ThirdsLines({ tone }: { tone: "idle" | "camera" }) {
  const color =
    tone === "camera" ? "bg-white/[0.35]" : "bg-[rgba(38,50,217,0.09)]";

  return (
    <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
      <span className={`absolute inset-y-0 left-1/3 w-px ${color}`} />
      <span className={`absolute inset-y-0 left-2/3 w-px ${color}`} />
      <span className={`absolute inset-x-0 top-1/3 h-px ${color}`} />
      <span className={`absolute inset-x-0 top-2/3 h-px ${color}`} />
    </div>
  );
}

function Reticle() {
  return (
    <svg
      viewBox="0 0 400 400"
      fill="none"
      aria-hidden="true"
      className="absolute left-1/2 top-[42%] sm:top-[44%] -translate-x-1/2 -translate-y-1/2 h-[62%] max-h-[440px] max-w-[82%] aspect-square pointer-events-none"
    >
      <circle
        cx={200}
        cy={200}
        r={190}
        className="stroke-ring stroke-[2] sm:stroke-[1.5]"
      />
      <circle
        cx={200}
        cy={200}
        r={130}
        className="stroke-ring stroke-[2] sm:stroke-[1.5]"
      />
      <circle
        cx={200}
        cy={200}
        r={70}
        className="stroke-ring stroke-[2] sm:stroke-[1.5]"
      />
      <path
        d="M200 6V40M200 360V394M6 200H40M360 200H394"
        className="stroke-tick stroke-[3] sm:stroke-[2]"
        strokeLinecap="round"
      />
      <path
        d="M189 200H211M200 189V211"
        className="stroke-brand stroke-[3.5] sm:stroke-[2.5]"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Workspace() {
  const [state, dispatch] = useReducer(reducer, { status: "idle" });
  const [localError, setLocalError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [slowSubmit, setSlowSubmit] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const currentPhotoUrl = useRef<string | null>(null);
  const dragCounter = useRef(0);

  const {
    videoRef,
    isStreaming,
    supportsLiveCamera,
    startCamera,
    capture,
    stop,
  } = useCamera();

  const photo =
    state.status === "ready" ||
    state.status === "submitting" ||
    state.status === "failed" ||
    state.status === "done"
      ? state.photo
      : null;

  const photoUrl = photo?.url ?? null;

  useEffect(() => {
    const prevUrl = currentPhotoUrl.current;
    if (prevUrl && prevUrl !== photoUrl) {
      URL.revokeObjectURL(prevUrl);
    }
    currentPhotoUrl.current = photoUrl;
  }, [photoUrl]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (currentPhotoUrl.current) {
        URL.revokeObjectURL(currentPhotoUrl.current);
        currentPhotoUrl.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (state.status !== "submitting") return;
    const id = setTimeout(() => setSlowSubmit(true), 6000);
    return () => clearTimeout(id);
  }, [state.status]);

  const handleFileChosen = useCallback(async (file: File) => {
    setLocalError(null);
    if (!file.type.startsWith("image/")) {
      setLocalError("That isn't an image file.");
      return;
    }
    try {
      const prepared = await prepareImage(file);
      dispatch({ type: "PHOTO_READY", photo: prepared });
    } catch (err) {
      if (err instanceof DecodeError) {
        setLocalError("This image can't be read. Try a JPEG or PNG.");
      } else if (err instanceof TooLargeError) {
        setLocalError(
          "That photo is too large, even after shrinking it. Try another one."
        );
      }
    }
  }, []);

  const openUpload = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileInput = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (file) await handleFileChosen(file);
    },
    [handleFileChosen]
  );

  const handleOpenCamera = useCallback(async () => {
    setLocalError(null);
    if (!supportsLiveCamera) {
      cameraInputRef.current?.click();
      return;
    }
    dispatch({ type: "OPEN_CAMERA" });
    const message = await startCamera();
    if (message) {
      setLocalError(message);
      dispatch({ type: "RESET" });
    }
  }, [supportsLiveCamera, startCamera]);

  const handleCapture = useCallback(async () => {
    const blob = await capture();
    if (!blob) {
      setLocalError("The camera couldn't be started.");
      dispatch({ type: "RESET" });
      return;
    }
    try {
      const prepared = await prepareImage(blob);
      dispatch({ type: "PHOTO_READY", photo: prepared });
    } catch (err) {
      if (err instanceof DecodeError) {
        setLocalError("This image can't be read. Try a JPEG or PNG.");
      } else if (err instanceof TooLargeError) {
        setLocalError(
          "That photo is too large, even after shrinking it. Try another one."
        );
      }
      dispatch({ type: "RESET" });
    }
  }, [capture]);

  const handleCancelCamera = useCallback(() => {
    stop();
    dispatch({ type: "RESET" });
  }, [stop]);

  const handleSubmit = useCallback(async () => {
    if (state.status !== "ready" && state.status !== "failed") return;
    const { photo: activePhoto } = state;
    setLocalError(null);
    setSlowSubmit(false);
    dispatch({ type: "SUBMIT" });
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const result = await submitPhoto(activePhoto.blob, controller.signal);
      if (controller.signal.aborted) return;
      dispatch({ type: "SUCCESS", result });
    } catch (err) {
      if (controller.signal.aborted) return;
      if (err instanceof Error && err.name === "AbortError") return;
      const message =
        err instanceof DetectRequestError
          ? err.message
          : "Something went wrong on the model's side. Try again.";
      dispatch({ type: "FAIL", message });
    }
  }, [state]);

  const handleCancelSubmit = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setSlowSubmit(false);
    dispatch({ type: "CANCEL_SUBMIT" });
  }, []);

  const handleReset = useCallback(() => {
    setLocalError(null);
    setSlowSubmit(false);
    dispatch({ type: "RESET" });
  }, []);

  const canDrop = state.status !== "camera" && state.status !== "submitting";

  const handleDragEnter = useCallback(
    (e: React.DragEvent) => {
      if (!canDrop || !e.dataTransfer.types.includes("Files")) return;
      e.preventDefault();
      dragCounter.current += 1;
      setIsDragOver(true);
    },
    [canDrop]
  );

  const handleDragLeave = useCallback(
    (e: React.DragEvent) => {
      if (!canDrop || !e.dataTransfer.types.includes("Files")) return;
      e.preventDefault();
      dragCounter.current = Math.max(0, dragCounter.current - 1);
      if (dragCounter.current === 0) setIsDragOver(false);
    },
    [canDrop]
  );

  const handleDragOver = useCallback(
    (e: React.DragEvent) => {
      if (!canDrop || !e.dataTransfer.types.includes("Files")) return;
      e.preventDefault();
    },
    [canDrop]
  );

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      if (!canDrop) return;
      e.preventDefault();
      dragCounter.current = 0;
      setIsDragOver(false);
      const file = e.dataTransfer.files[0];
      if (!file) return;
      await handleFileChosen(file);
    },
    [canDrop, handleFileChosen]
  );

  const alertMessage = state.status === "failed" ? state.message : localError;

  const announcement =
    state.status === "ready"
      ? "Photo ready"
      : state.status === "submitting"
        ? "Analysing"
        : state.status === "failed"
          ? state.message
          : state.status === "done"
            ? "Analysis complete"
            : (localError ?? "");

  const showHowItWorks =
    state.status === "idle" ||
    state.status === "camera" ||
    state.status === "ready";

  const hasStatus =
    Boolean(alertMessage) ||
    state.status === "submitting" ||
    state.status === "done";

  const stageContent = (
    <div
      className="absolute inset-0"
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {state.status === "idle" && (
        <>
          <ThirdsLines tone="idle" />
          <Reticle />
          <CornerBrackets tone={isDragOver ? "brand" : "navy"} />

          <span className="absolute top-[22px] left-[54px] sm:top-[34px] sm:left-[76px] font-sans text-[14px] sm:text-[15px] font-bold text-navy">
            Photo
          </span>
          <span className="absolute top-[23px] right-[54px] sm:top-[35px] sm:right-[76px] text-[12px] sm:text-[14px] text-dusk">
            JPEG, PNG or WebP
          </span>

          <div className="absolute left-[28px] right-[28px] bottom-[36px] sm:left-[48px] sm:right-auto sm:bottom-[52px]">
            <h2 className="font-display text-[34px] sm:text-[52px] leading-none font-bold tracking-[-0.03em] text-navy m-0">
              {isDragOver ? "Release to load" : "No photo yet."}
            </h2>
            <p className="mt-[10px] text-[14px] leading-[1.45] max-w-[260px] sm:text-[16px] sm:leading-[1.5] sm:max-w-[380px] text-dusk">
              Take a photo or choose one from your device to begin.
            </p>
          </div>
        </>
      )}

      {state.status === "camera" && (
        <>
          <video
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover -scale-x-100"
            playsInline
            muted
            autoPlay
            aria-label="Live camera preview"
          />
          <ThirdsLines tone="camera" />
          <CornerBrackets tone="white" />
        </>
      )}

      {photo && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.url}
            alt="Selected photo"
            className={[
              "absolute inset-0 w-full h-full object-contain",
              state.status === "submitting" ? "opacity-70" : "",
            ].join(" ")}
          />
          {state.status === "submitting" && (
            <div
              className="absolute inset-x-0 h-[2px] bg-sun motion-reduce:hidden"
              style={{ animation: "sweep 1.6s linear infinite" }}
            />
          )}
          {isDragOver && <CornerBrackets tone="brand" />}
          <span className="absolute left-4 bottom-4 bg-navy text-white rounded-[8px] py-[6px] px-[10px] text-[13px] font-semibold leading-tight">
            {isDragOver
              ? "Release to load"
              : state.status === "submitting"
                ? "Analysing"
                : `${photo.width} × ${photo.height}, ${formatSize(photo.blob.size)}`}
          </span>
        </>
      )}
    </div>
  );

  const sideContent =
    hasStatus || showHowItWorks ? (
      <>
        {hasStatus && (
          <div className="mt-3 mx-5 sm:mx-8 lg:m-0">
            {alertMessage && (
              <div
                role="alert"
                className="text-[15px] leading-[1.5] text-alert-text border-l-[3px] border-alert-rule pl-[14px]"
              >
                {alertMessage}
              </div>
            )}

            {state.status === "submitting" && (
              <div>
                <p className="text-[16px] font-bold text-white">Analysing</p>
                {slowSubmit && (
                  <p className="text-[14px] leading-[1.5] text-mist mt-1.5">
                    Still working. The model can be slow on the first request
                    after a quiet spell.
                  </p>
                )}
              </div>
            )}

            {/* Replaced when the result view is built. */}
            {state.status === "done" && (
              <div>
                <p className="text-[14px] font-bold text-white">Raw response</p>
                <pre className="mt-2 bg-black/[0.22] p-[14px] rounded-[12px] font-[ui-monospace,SFMono-Regular,Menlo,Consolas,monospace] text-[12px] leading-[1.5] text-white max-h-[160px] lg:max-h-[320px] overflow-auto">
                  {JSON.stringify(state.result, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}

        {showHowItWorks && (
          <div className={hasStatus ? "hidden lg:block lg:mt-6" : "hidden lg:block"}>
            <HowItWorks />
          </div>
        )}
      </>
    ) : null;

  const actionsContent = (
    <>
      {state.status === "idle" && (
        <>
          <Button
            variant="primary"
            icon={<CameraIcon />}
            onClick={handleOpenCamera}
          >
            Open camera
          </Button>
          <Button
            variant="secondary"
            icon={<UploadIcon />}
            onClick={openUpload}
          >
            Upload photo
          </Button>
        </>
      )}
      {state.status === "camera" && (
        <>
          <Button
            variant="primary"
            icon={<ShutterIcon />}
            onClick={handleCapture}
            disabled={!isStreaming}
          >
            Take photo
          </Button>
          <Button variant="secondary" onClick={handleCancelCamera}>
            Cancel
          </Button>
        </>
      )}
      {state.status === "ready" && (
        <>
          <Button variant="primary" icon={<ScanIcon />} onClick={handleSubmit}>
            Analyse photo
          </Button>
          <Button
            variant="secondary"
            icon={<UploadIcon />}
            onClick={handleReset}
          >
            Choose another
          </Button>
        </>
      )}
      {state.status === "submitting" && (
        <>
          <Button variant="primary" loading>
            Analysing
          </Button>
          <Button variant="secondary" onClick={handleCancelSubmit}>
            Cancel
          </Button>
        </>
      )}
      {state.status === "failed" && (
        <>
          <Button variant="primary" icon={<RefreshIcon />} onClick={handleSubmit}>
            Try again
          </Button>
          <Button
            variant="secondary"
            icon={<UploadIcon />}
            onClick={handleReset}
          >
            Choose another
          </Button>
        </>
      )}
      {state.status === "done" && (
        <Button variant="primary" icon={<PlusIcon />} onClick={handleReset}>
          New photo
        </Button>
      )}
    </>
  );

  return (
    <>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </span>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        onChange={handleFileInput}
        aria-hidden="true"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="user"
        className="sr-only"
        tabIndex={-1}
        onChange={handleFileInput}
        aria-hidden="true"
      />

      <PageGrid
        heading={
          <>
            <h1 className="font-display text-[38px] leading-[0.98] sm:text-[56px] sm:leading-[0.96] lg:text-[72px] lg:leading-[0.96] font-bold tracking-[-0.035em] text-balance text-white m-0 sm:mb-[24px]">
              {appConfig.tagline}
            </h1>
            <p className="hidden sm:block text-[18px] leading-[1.55] text-mist max-w-[460px] lg:max-w-[400px]">
              {appConfig.description}
            </p>
          </>
        }
        stage={<StageFrame dragOver={isDragOver}>{stageContent}</StageFrame>}
        side={sideContent}
        actions={actionsContent}
      />
    </>
  );
}
