import type { HTMLAttributes, ReactNode } from "react";

export type XBadgeProps = HTMLAttributes<HTMLSpanElement> & {
  children: ReactNode;
  variant?: "default" | "gold" | "success" | "locked";
  size?: "small" | "medium";
  className?: string;
};

export default function XBadge({
  children,
  variant = "default",
  size = "medium",
  className = "",
  ...props
}: XBadgeProps) {
  return (
    <span
      {...props}
      className={[
        "x-badge",
        `x-badge--${variant}`,
        `x-badge--${size}`,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </span>
  );
}
