
import { ASSETS } from "./assets";

export type AchievementRarity =
  | "common"
  | "rare"
  | "epic"
  | "legendary"
  | "limited";

export const RARITIES = {
  common: {
    label: "Common",
    color: "#BFC8CD",
  },
  rare: {
    label: "Rare",
    color: "#8BC3A5",
  },
  epic: {
    label: "Epic",
    color: "#C99CA8",
  },
  legendary: {
    label: "Legendary",
    color: "#E4C784",
  },
  limited: {
    label: "Limited",
    color: "#D4B87A",
  },
} as const;

type AchievementConfig = {
  name: string;
  description: string;
  rarity: AchievementRarity;
  image: string;
  limited: boolean;
  secret?: boolean;
};

export const ACHIEVEMENTS = {
  codebreaker: {name:"Codebreaker",description:"Every message hides a meaning.",rarity:"legendary",image:ASSETS.badges.codebreaker,limited:false,secret:true},
  hidden_star: {name:"Hidden Star",description:"Some secrets lie on the other side.",rarity:"legendary",image:ASSETS.badges.hidden_star,limited:false,secret:true},
  tree_whisperer: {
    name: "Tree Whisperer",
    description: "The tree listens to those who believe.",
    rarity: "legendary",
    image: ASSETS.badges.tree_whisperer,
    limited: false,
    secret: true,
  },
  first_snow: {
    name: "First Snow",
    description: "Join Xmas Secret.",
    rarity: "common",
    image: ASSETS.badges.first_snow,
    limited: false,
  },

  first_friend: {
    name: "First Friend",
    description: "Invite your first friend.",
    rarity: "common",
    image: ASSETS.badges.first_friend,
    limited: false,
  },

  snow_recruiter: {
    name: "Snow Recruiter",
    description: "Invite 10 friends.",
    rarity: "rare",
    image: ASSETS.badges.snow_recruiter,
    limited: false,
  },

  christmas_ambassador: {
    name: "Christmas Ambassador",
    description: "Invite 100 friends.",
    rarity: "epic",
    image: ASSETS.badges.christmas_ambassador,
    limited: false,
  },

  christmas_legend: {
    name: "Christmas Legend",
    description: "Invite 1,000 friends.",
    rarity: "legendary",
    image: ASSETS.badges.christmas_legend,
    limited: false,
  },

  early_bird: {
    name: "Early Bird",
    description: "Join during Pre-season 2026.",
    rarity: "limited",
    image: ASSETS.badges.early_bird,
    limited: true,
  },
} as const satisfies Record<string, AchievementConfig>;

export type AchievementCode =
  keyof typeof ACHIEVEMENTS;

export function getAchievementConfig(code: string) {
  if (
    Object.prototype.hasOwnProperty.call(
      ACHIEVEMENTS,
      code
    )
  ) {
    return ACHIEVEMENTS[code as AchievementCode];
  }

  return null;
}
