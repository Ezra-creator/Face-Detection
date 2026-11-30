import { type ButtonHTMLAttributes, type ReactNode, forwardRef } from "react";

type ButtonVariant = "primary" | "secondary";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  icon?: ReactNode;
  loading?: boolean;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      icon,
      loading = false,
      type = "button",
      className = "",
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    const base =
      "h-[56px] rounded-[14px] font-sans text-[16px] font-bold inline-flex items-center justify-center gap-[10px] transition-colors cursor-pointer select-none " +
      "active:translate-y-px disabled:opacity-50 disabled:pointer-events-none";

    const variants: Record<ButtonVariant, string> = {
      primary: "border-0 bg-sun text-navy px-[28px] hover:bg-sun-soft",
      secondary:
        "border-2 border-white/60 bg-transparent text-white px-[24px] hover:bg-white/[0.12]",
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading ? "true" : undefined}
        className={`${base} ${variants[variant]} ${className}`}
        {...props}
      >
        {loading ? (
          <span
            className="w-[22px] h-[22px] rounded-full border-[2.5px] border-current border-t-transparent animate-spin motion-reduce:animate-none"
            aria-hidden="true"
          />
        ) : (
          icon
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
