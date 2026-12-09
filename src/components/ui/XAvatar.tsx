
type XAvatarProps = {
  src?: string | null;
  alt?: string;
  size?: "small" | "medium" | "large" | "xlarge";
  className?: string;
};

const sizeMap = {
  small: 36,
  medium: 48,
  large: 64,
  xlarge: 96,
};

export default function XAvatar({
  src,
  alt = "User avatar",
  size = "medium",
  className = "",
}: XAvatarProps) {
  return (
    <div
      className={`x-avatar x-avatar--${size} ${className}`}
      style={{ width: sizeMap[size], height: sizeMap[size] }}
    >
      <img
        src={src || "/assets/placeholders/avatar-placeholder.webp"}
        alt={alt}
        className="x-avatar__image"
        onError={(event) => {
          event.currentTarget.onerror = null;
          event.currentTarget.src =
            "/assets/placeholders/avatar-placeholder.webp";
        }}
      />
    </div>
  );
}
