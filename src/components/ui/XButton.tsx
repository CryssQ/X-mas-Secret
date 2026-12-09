
import type { ButtonHTMLAttributes, ReactNode } from "react";

type XButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "small" | "medium" | "large";
  fullWidth?: boolean;
};

export default function XButton({
  children,
  variant = "primary",
  size = "medium",
  fullWidth = false,
  className = "",
  type = "button",
  ...props
}: XButtonProps) {
  return (
    <button
      type={type}
      className={[
        "x-button",
        `x-button--${variant}`,
        `x-button--${size}`,
        fullWidth ? "x-button--full" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </button>
  );
}
