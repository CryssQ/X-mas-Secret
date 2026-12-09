
import type { ReactNode } from "react";

type XBadgeProps = {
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
}: XBadgeProps) {
  return (
    <span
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
