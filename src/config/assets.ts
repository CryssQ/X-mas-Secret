
export const ASSETS = {
  brand: {
    symbol: "/assets/brand/symbol.svg",
    logo: "/assets/brand/logo.svg",
    wordmark: "/assets/brand/wordmark.svg",
  },

  badges: {
    codebreaker: "/assets/badges/codebreaker.webp",
    hidden_star: "/assets/badges/hidden-star.webp",
    tree_whisperer: "/assets/badges/tree-whisperer.webp",
    first_snow: "/assets/badges/first-snow.webp",

    first_friend: "/assets/badges/first-friend.webp",

    snow_recruiter: "/assets/badges/snow-recruiter.webp",

    christmas_ambassador:
      "/assets/badges/christmas-ambassador.webp",

    christmas_legend:
      "/assets/badges/christmas-legend.webp",

    early_bird: "/assets/badges/early-bird.webp",
  },

  illustrations: {
    preseasonGift:
      "/assets/illustrations/preseason-gift.webp",

    seasonGift:
      "/assets/illustrations/season-gift.webp",

    invitation:
      "/assets/illustrations/invitation.webp",

    mysteryBox:
      "/assets/illustrations/mystery-box.webp",
  },

  placeholders: {
    avatar:
      "/assets/placeholders/avatar-placeholder.webp",

    badge:
      "/assets/placeholders/badge-placeholder.webp",
  },

  backgrounds: {
    snowPattern:
      "/assets/backgrounds/snow-pattern.svg",

    season:
      "/assets/backgrounds/season-background.webp",
  },
} as const;

export type BadgeAssetCode = keyof typeof ASSETS.badges;

export function getBadgeAsset(code: string): string {
  if (
    Object.prototype.hasOwnProperty.call(
      ASSETS.badges,
      code
    )
  ) {
    return ASSETS.badges[code as BadgeAssetCode];
  }

  return ASSETS.placeholders.badge;
}