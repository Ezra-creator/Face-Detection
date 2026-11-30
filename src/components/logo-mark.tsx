type LogoMarkProps = {
  size?: number;
  className?: string;
};

export function LogoMark({ size = 28, className = "" }: LogoMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M3 10V5a2 2 0 0 1 2-2h5"
        className="stroke-sun"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <path
        d="M18 3h5a2 2 0 0 1 2 2v5"
        className="stroke-sun"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <path
        d="M25 18v5a2 2 0 0 1-2 2h-5"
        className="stroke-sun"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <path
        d="M10 25H5a2 2 0 0 1-2-2v-5"
        className="stroke-sun"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <circle cx={14} cy={14} r={3} className="fill-sun" />
    </svg>
  );
}
