export type ProfileSettings = { selectedBadge: string | null; isPublic: boolean; globalRank: number | null };
export type ProfilePatch = Partial<Pick<ProfileSettings, "selectedBadge" | "isPublic">>;
