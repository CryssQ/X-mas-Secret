export type RankingMode = "global" | "referrals";

export type RankingEntry = {
  rank: number;
  publicId: string;
  firstName: string | null;
  photoUrl: string | null;
  score: number;
  referrals: number;
  badgeCode: string | null;
  badgeTitle: string | null;
  isMe: boolean;
};

export type RankingResponse = {
  success: boolean;
  mode: RankingMode;
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
  entries: RankingEntry[];
  me: RankingEntry | null;
  error?: string;
};
