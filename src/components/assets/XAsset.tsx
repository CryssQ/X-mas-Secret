
import { useState } from "react";
import type { CSSProperties } from "react";

import { ASSETS } from "../../config/assets";

import "./XAsset.css";

type XAssetProps = {
  src: string;
  fallback?: string;
  alt?: string;
  size?: number;
  className?: string;
  fit?: "contain" | "cover";
  style?: CSSProperties;
  loading?: "eager" | "lazy";
};

export default function XAsset({
  src,
  fallback = ASSETS.brand.symbol,
  alt = "",
  size,
  className = "",
  fit = "contain",
  style,
  loading = "eager",
}: XAssetProps) {
  const [failedSources, setFailedSources] =
    useState<string[]>([]);

  const candidates = [
    src,
    fallback,
    ASSETS.brand.symbol,
  ];

  const currentSrc = candidates.find(
    (candidate) =>
      candidate &&
      !failedSources.includes(candidate)
  );

  return (
    <span
      className={`x-asset ${className}`}
      style={{
        width: size,
        height: size,
        ...style,
      }}
    >
      {currentSrc ? (
        <img
          src={currentSrc}
          alt={alt}
          draggable={false}
          decoding="async"
          loading={loading}
          style={{ objectFit: fit }}
          onError={() =>
            setFailedSources((previous) => [
              ...previous,
              currentSrc,
            ])
          }
        />
      ) : (
        <span
          className="x-asset-placeholder"
          role={alt ? "img" : undefined}
          aria-label={alt || undefined}
        />
      )}
    </span>
  );
}
