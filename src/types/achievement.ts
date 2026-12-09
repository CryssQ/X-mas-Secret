export type Achievement = {
  code: string;
  name: string;
  description: string;
  unlocked: boolean;
};

export type SelectedBadge = Pick<Achievement, "code" | "name">;

export type ReferralMilestone = {
  title: string;
  target: number;
};
