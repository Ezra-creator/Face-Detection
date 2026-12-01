"use client";

import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { PageGrid } from "./page-grid";
import { StageFrame } from "./stage-frame";
import { CornerBrackets } from "./corner-brackets";
import { HowItWorks } from "./how-it-works";
import { PageHeading } from "./page-heading";
import { PhotoView } from "./photo-view";
import { ResultDetails } from "./result-details";
import { Button } from "./button";
import {
  CameraIcon,
  PlusIcon,
  RefreshIcon,
  ShutterIcon,
  UploadIcon,
} from "./icons";
import { prepareImage, DecodeError, TooLargeError } from "@/lib/image";
import { submitPhoto, DetectRequestError } from "@/lib/detect-client";
import { parseDetections } from "@/lib/parse-detections";
import { formatBytes } from "@/lib/format";
import { useCamera } from "@/lib/use-camera";
import type { DetectionResult } from "@/types/detection";

type PreparedPhoto = {
  blob: Blob;
  url: string;
  width: number;
  height: number;
};

type State =
  | { status: "idle" }
  | { status: "camera" }
  | { status: "preparing" }
  | { status: "submitting"; photo: PreparedPhoto }
  | { status: "failed"; photo: PreparedPhoto; message: string }
  | { status: "done"; photo: PreparedPhoto; result: DetectionResult };

type Action =
  | { type: "OPEN_CAMERA" }
  | { type: "START_PREPARING" }
  | { type: "SUBMIT"; photo: PreparedPhoto }
  | { type: "SUCCESS"; result: DetectionResult }
  | { type: "FAIL"; message: string }
  | { type: "RESET" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "OPEN_CAMERA":
      return { status: "camera" };
    case "START_PREPARING":
      return { status: "preparing" };
    case "SUBMIT":
      return { status: "submitting", photo: action.photo };
    case "SUCCESS":
      if (state.status !== "submitting") return state;
      return { status: "done", photo: state.photo, result: action.result };
    case "FAIL":
      if (state.status !== "submitting") return state;
      return { status: "failed", photo: state.photo, message: action.message };
    case "RESET":
      return { status: "idle" };
    default:
      return state;
  }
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
  const requestCounterRef = useRef(0);
  const preparingRef = useRef(false);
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
      requestCounterRef.current += 1;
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

  const startDetection = useCallback(async (activePhoto: PreparedPhoto) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const requestId = ++requestCounterRef.current;

    setLocalError(null);
    setSlowSubmit(false);
    dispatch({ type: "SUBMIT", photo: activePhoto });

    try {
      const raw = await submitPhoto(activePhoto.blob, controller.signal);
      if (requestCounterRef.current !== requestId) return;
      const result = parseDetections(
        raw,
        activePhoto.width,
        activePhoto.height
      );
      if (requestCounterRef.current !== requestId) return;
      dispatch({ type: "SUCCESS", result });
    } catch (err) {
      if (requestCounterRef.current !== requestId) return;
      if (controller.signal.aborted) return;
      if (err instanceof Error && err.name === "AbortError") return;
      const message =
        err instanceof DetectRequestError
          ? err.message
          : "Something went wrong on the model's side. Try again.";
      dispatch({ type: "FAIL", message });
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  }, []);

  const prepareAndDetect = useCallback(
    async (input: Blob) => {
      preparingRef.current = true;
      dispatch({ type: "START_PREPARING" });
      const prepId = ++requestCounterRef.current;

      let prepared: PreparedPhoto;
      try {
        prepared = await prepareImage(input);
      } catch (err) {
        preparingRef.current = false;
        if (requestCounterRef.current !== prepId) return;
        if (err instanceof DecodeError) {
          setLocalError("This image can't be read. Try a JPEG or PNG.");
        } else if (err instanceof TooLargeError) {
          setLocalError(
            "That photo is too large, even after shrinking it. Try another one."
          );
        }
        dispatch({ type: "RESET" });
        return;
      }

      preparingRef.current = false;
      if (requestCounterRef.current !== prepId) {
        URL.revokeObjectURL(prepared.url);
        return;
      }
      await startDetection(prepared);
    },
    [startDetection]
  );

  const isBusy =
    state.status === "preparing" || state.status === "submitting";

  const handleFileChosen = useCallback(
    async (file: File) => {
      if (preparingRef.current || isBusy) return;
      setLocalError(null);
      if (!file.type.startsWith("image/")) {
        setLocalError("That isn't an image file.");
        return;
      }
      await prepareAndDetect(file);
    },
    [isBusy, prepareAndDetect]
  );

  const openUpload = useCallback(() => {
    if (preparingRef.current || isBusy) return;
    fileInputRef.current?.click();
  }, [isBusy]);

  const handleFileInput = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (preparingRef.current || isBusy) return;
      if (file) await handleFileChosen(file);
    },
    [isBusy, handleFileChosen]
  );

  const handleOpenCamera = useCallback(async () => {
    if (preparingRef.current || isBusy) return;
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
  }, [isBusy, supportsLiveCamera, startCamera]);

  const handleCapture = useCallback(async () => {
    if (preparingRef.current || isBusy) return;
    const blob = await capture();
    if (!blob) {
      setLocalError("The camera couldn't be started.");
      dispatch({ type: "RESET" });
      return;
    }
    await prepareAndDetect(blob);
  }, [isBusy, capture, prepareAndDetect]);

  const handleCancelCamera = useCallback(() => {
    stop();
    dispatch({ type: "RESET" });
  }, [stop]);

  const handleRetry = useCallback(() => {
    if (state.status !== "failed") return;
    void startDetection(state.photo);
  }, [state, startDetection]);

  const handleReset = useCallback(() => {
    requestCounterRef.current += 1;
    preparingRef.current = false;
    abortRef.current?.abort();
    abortRef.current = null;
    setLocalError(null);
    setSlowSubmit(false);
    dispatch({ type: "RESET" });
  }, []);

  const canDrop = state.status !== "camera" && !isBusy;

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
      if (!canDrop || preparingRef.current) return;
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
    state.status === "preparing"
      ? "Preparing photo"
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
    state.status === "preparing";

  const hasPreResultStatus =
    Boolean(alertMessage) || state.status === "submitting";

  const showIdleStage =
    state.status === "idle" || state.status === "preparing";

  const stageContent = (
    <div
      className="absolute inset-0"
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {showIdleStage && (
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
              Take a photo or choose one from your device. It is checked as soon
              as it loads.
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
          <PhotoView
            url={photo.url}
            width={photo.width}
            height={photo.height}
            dimmed={state.status === "submitting"}
            scanning={state.status === "submitting"}
            detections={
              state.status === "done" ? state.result.detections : undefined
            }
            caption={
              isDragOver
                ? "Release to load"
                : state.status === "submitting"
                  ? "Analysing"
                  : `${photo.width} × ${photo.height}, ${formatBytes(photo.blob.size)}`
            }
          />
          {isDragOver && <CornerBrackets tone="brand" />}
        </>
      )}
    </div>
  );

  const sideContent =
    state.status === "done" ? (
      <div className="mt-[20px] mx-[20px] mb-[24px] sm:mx-[32px] lg:m-0">
        <ResultDetails
          result={state.result}
          photo={{
            width: state.photo.width,
            height: state.photo.height,
            size: state.photo.blob.size,
          }}
        />
      </div>
    ) : hasPreResultStatus || showHowItWorks ? (
      <>
        {hasPreResultStatus && (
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
          </div>
        )}

        {showHowItWorks && (
          <div
            className={
              hasPreResultStatus ? "hidden lg:block lg:mt-6" : "hidden lg:block"
            }
          >
            <HowItWorks />
          </div>
        )}
      </>
    ) : null;

  const actionsContent = (
    <>
      {(state.status === "idle" || state.status === "preparing") && (
        <>
          <Button
            variant="primary"
            icon={<CameraIcon />}
            onClick={handleOpenCamera}
            disabled={state.status === "preparing"}
          >
            Open camera
          </Button>
          <Button
            variant="secondary"
            icon={<UploadIcon />}
            onClick={openUpload}
            disabled={state.status === "preparing"}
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
      {state.status === "submitting" && (
        <>
          <Button variant="primary" loading>
            Analysing
          </Button>
          <Button variant="secondary" onClick={handleReset}>
            Cancel
          </Button>
        </>
      )}
      {state.status === "failed" && (
        <>
          <Button variant="primary" icon={<RefreshIcon />} onClick={handleRetry}>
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
        done={state.status === "done"}
        heading={
          <PageHeading
            status={state.status}
            result={state.status === "done" ? state.result : null}
          />
        }
        stage={
          <StageFrame dragOver={isDragOver} done={state.status === "done"}>
            {stageContent}
          </StageFrame>
        }
        side={sideContent}
        actions={actionsContent}
      />
    </>
  );
}
