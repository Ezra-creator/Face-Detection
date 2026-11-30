import { type ReactNode } from "react";

function IconFrame({ children }: { children: ReactNode }) {
  return (
    <svg
      width={22}
      height={22}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function CameraIcon() {
  return (
    <IconFrame>
      <path d="M4 8a2 2 0 0 1 2-2h1.5l1.2-1.6A1 1 0 0 1 9.5 4h5a1 1 0 0 1 .8.4L16.5 6H18a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8z" />
      <circle cx={12} cy={12.5} r={3.5} />
    </IconFrame>
  );
}

export function UploadIcon() {
  return (
    <IconFrame>
      <path d="M12 16V5" />
      <path d="M7.5 9.5 12 5l4.5 4.5" />
      <path d="M5 19h14" />
    </IconFrame>
  );
}

export function ShutterIcon() {
  return (
    <IconFrame>
      <circle cx={12} cy={12} r={9} />
      <circle cx={12} cy={12} r={4.5} fill="currentColor" stroke="none" />
    </IconFrame>
  );
}

export function ScanIcon() {
  return (
    <IconFrame>
      <path d="M4 9V6a2 2 0 0 1 2-2h3" />
      <path d="M15 4h3a2 2 0 0 1 2 2v3" />
      <path d="M20 15v3a2 2 0 0 1-2 2h-3" />
      <path d="M9 20H6a2 2 0 0 1-2-2v-3" />
      <circle cx={12} cy={12} r={2.5} />
    </IconFrame>
  );
}

export function RefreshIcon() {
  return (
    <IconFrame>
      <path d="M20 11a8 8 0 1 0-2.34 5.66" />
      <path d="M20 4v7h-7" />
    </IconFrame>
  );
}

export function PlusIcon() {
  return (
    <IconFrame>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </IconFrame>
  );
}
