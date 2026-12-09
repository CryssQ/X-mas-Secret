import type { HTMLAttributes, ReactNode } from "react";

export type XCardProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  variant?: "default" | "accent";
  padding?: "none" | "small" | "medium" | "large";
};

export default function XCard({
  children,
  variant = "default",
  padding = "medium",
  className = "",
  ...props
}: XCardProps) {
  return (
    <div
      className={`x-card x-card--${variant} x-card--padding-${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
