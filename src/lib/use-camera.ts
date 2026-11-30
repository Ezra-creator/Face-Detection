"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

type UseCameraReturn = {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  isStreaming: boolean;
  supportsLiveCamera: boolean;
  startCamera: () => Promise<string | null>;
  capture: () => Promise<Blob | null>;
  stop: () => void;
};

function errorMessage(err: unknown): string {
  if (!(err instanceof Error)) return "The camera couldn't be started.";
  switch (err.name) {
    case "NotAllowedError":
      return "Camera access was blocked. Allow it in your browser settings, or upload a photo instead.";
    case "NotFoundError":
      return "No camera was found on this device.";
    case "NotReadableError":
      return "Another app is using the camera.";
    default:
      return "The camera couldn't be started.";
  }
}

function hasLiveCameraSupport(): boolean {
  return (
    typeof window !== "undefined" &&
    window.isSecureContext &&
    typeof navigator.mediaDevices?.getUserMedia === "function"
  );
}

function subscribeNoop() {
  return () => {};
}

export function useCamera(): UseCameraReturn {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cancelledRef = useRef(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const supportsLiveCamera = useSyncExternalStore(
    subscribeNoop,
    hasLiveCameraSupport,
    () => false
  );

  const stop = useCallback(() => {
    cancelledRef.current = true;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsStreaming(false);
  }, []);

  const startCamera = useCallback(async (): Promise<string | null> => {
    if (!hasLiveCameraSupport()) {
      return "The camera couldn't be started.";
    }
    cancelledRef.current = false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      });
      if (cancelledRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return null;
      }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsStreaming(true);
      return null;
    } catch (err) {
      return errorMessage(err);
    }
  }, []);

  useEffect(() => {
    if (isStreaming && videoRef.current && streamRef.current) {
      if (videoRef.current.srcObject !== streamRef.current) {
        videoRef.current.srcObject = streamRef.current;
      }
    }
  }, [isStreaming]);

  const capture = useCallback(async (): Promise<Blob | null> => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      return null;
    }
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    // Draw unmirrored pixels; CSS mirroring on <video> is display-only.
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((result) => resolve(result), "image/jpeg", 0.92);
    });
    stop();
    return blob;
  }, [stop]);

  useEffect(() => {
    window.addEventListener("pagehide", stop);
    return () => {
      stop();
      window.removeEventListener("pagehide", stop);
    };
  }, [stop]);

  return {
    videoRef,
    isStreaming,
    supportsLiveCamera,
    startCamera,
    capture,
    stop,
  };
}
