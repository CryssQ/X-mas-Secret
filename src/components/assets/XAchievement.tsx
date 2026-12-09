
import { XIcon } from "../icons";
import { ASSETS } from "../../config/assets";

import {
  getAchievementConfig,
  RARITIES,
} from "../../config/achievements";

import XAsset from "./XAsset";

import "./XAchievement.css";

type XAchievementProps = {
  code: string;
  unlocked?: boolean;
  size?: number;
  showName?: boolean;
  showRarity?: boolean;
  onClick?: () => void;
};

export default function XAchievement({
  code,
  unlocked = true,
  size = 64,
  showName = false,
  showRarity = false,
  onClick,
}: XAchievementProps) {
  const achievement = getAchievementConfig(code);

  const rarity =
    RARITIES[achievement?.rarity ?? "common"];

  const content = (
    <>
      <span
        className={`xa-art ${
          !unlocked ? "xa-art--locked" : ""
        }`}
        style={{
          width: size,
          height: size,
          color: rarity.color,
        }}
      >
        <XAsset
          src={
            achievement?.image ??
            ASSETS.placeholders.badge
          }
          fallback={ASSETS.placeholders.badge}
          size={size}
        />

        {!unlocked && (
          <span className="xa-lock">
            <XIcon name="lock" size={12} />
          </span>
        )}
      </span>

      {showName && (
        <span className="xa-name">
          {achievement?.name ?? "Achievement"}
        </span>
      )}

      {showRarity && (
        <span
          className="xa-rarity"
          style={{ color: rarity.color }}
        >
          {rarity.label}
        </span>
      )}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        className="xa-achievement"
        onClick={onClick}
        aria-label={
          achievement?.name ?? "Achievement"
        }
      >
        {content}
      </button>
    );
  }

  return (
    <span className="xa-achievement">
      {content}
    </span>
  );
}
