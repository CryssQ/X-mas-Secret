import { XAsset } from "../assets";
import { ASSETS } from "../../config/assets";

export type XAvatarProps = {
  src?: string | null;
  alt?: string;
  size?: "small" | "medium" | "large" | "xlarge";
  className?: string;
};

const sizeMap = { small: 36, medium: 48, large: 64, xlarge: 96 };

export default function XAvatar({
  src, alt = "User avatar", size = "medium", className = "",
}: XAvatarProps) {
  const pixels = sizeMap[size];
  return (
    <XAsset
      src={src || ASSETS.placeholders.avatar}
      fallback={ASSETS.placeholders.avatar}
      alt={alt}
      size={pixels}
      fit="cover"
      className={`x-avatar x-avatar--${size} ${className}`}
      style={{ flex: "0 0 auto", minWidth: pixels, minHeight: pixels,
        aspectRatio: "1 / 1", borderRadius: "50%", overflow: "hidden" }}
    />
  );
}
