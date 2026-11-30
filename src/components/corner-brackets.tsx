type CornerBracketsTone = "navy" | "white" | "brand";

type CornerBracketsProps = {
  tone?: CornerBracketsTone;
};

const TONES: Record<CornerBracketsTone, string> = {
  navy: "border-navy",
  white: "border-white",
  brand: "border-brand",
};

const COMMON =
  "absolute w-[24px] h-[24px] sm:w-[30px] sm:h-[30px]";

export function CornerBrackets({ tone = "navy" }: CornerBracketsProps) {
  const color = TONES[tone];

  return (
    <span className="absolute inset-0 pointer-events-none" aria-hidden="true">
      <span
        className={`${COMMON} ${color} top-[18px] left-[18px] sm:top-[28px] sm:left-[28px] border-t-[3px] border-l-[3px] rounded-tl-[8px] sm:rounded-tl-[10px]`}
      />
      <span
        className={`${COMMON} ${color} top-[18px] right-[18px] sm:top-[28px] sm:right-[28px] border-t-[3px] border-r-[3px] rounded-tr-[8px] sm:rounded-tr-[10px]`}
      />
      <span
        className={`${COMMON} ${color} bottom-[18px] left-[18px] sm:bottom-[28px] sm:left-[28px] border-b-[3px] border-l-[3px] rounded-bl-[8px] sm:rounded-bl-[10px]`}
      />
      <span
        className={`${COMMON} ${color} bottom-[18px] right-[18px] sm:bottom-[28px] sm:right-[28px] border-b-[3px] border-r-[3px] rounded-br-[8px] sm:rounded-br-[10px]`}
      />
    </span>
  );
}
