const STEPS = [
  {
    number: "1",
    title: "Choose a photo",
    description: "Use the camera or pick one from your gallery.",
  },
  {
    number: "2",
    title: "Detection starts at once",
    description: "The model reads the photo and looks for faces as soon as it loads.",
  },
  {
    number: "3",
    title: "See what it finds",
    description: "Any face it detects is outlined on your photo.",
  },
] as const;

export function HowItWorks() {
  return (
    <ol className="list-none max-w-[440px] m-0 p-0">
      {STEPS.map((step) => (
        <li
          key={step.number}
          className="grid grid-cols-[40px_1fr] py-4 border-t border-white/[0.28]"
        >
          <span className="font-display text-[22px] font-bold leading-tight text-sun">
            {step.number}
          </span>
          <div>
            <div className="text-[16px] font-bold leading-snug text-white">
              {step.title}
            </div>
            <p className="text-[14px] leading-[1.5] text-mist mt-[2px]">
              {step.description}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
