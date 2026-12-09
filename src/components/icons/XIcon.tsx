
import type { SVGProps } from "react";
import { iconPaths, type XIconName } from "./icons";

export type XIconProps = Omit<
  SVGProps<SVGSVGElement>,
  "name" | "children"
> & {
  name: XIconName;
  size?: number;
  active?: boolean;
  filled?: boolean;
};

export default function XIcon({
  name,
  size = 24,
  active = false,
  filled = false,
  color = "currentColor",
  strokeWidth,
  className,
  ...props
}: XIconProps) {
  return (
    <svg
      {...props}
      className={[
        "x-icon",
        active ? "x-icon--active" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? color : "none"}
      stroke={color}
      strokeWidth={strokeWidth ?? (active ? 2 : 1.7)}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {iconPaths[name]}
    </svg>
  );
}
