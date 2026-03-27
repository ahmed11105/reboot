// Quest types
export type QuestTier = "bed" | "indoor" | "outdoor";
export type QuestCategory = "mindfulness" | "hydration" | "movement" | "social" | "productivity" | "explore" | "fitness" | "creative";
export type QuestStatus = "available" | "active" | "verifying" | "completed" | "expired";
export type EnergyLevel = "low" | "medium" | "high";

export interface Quest {
  id: string;
  title: string;
  description: string;
  tier: QuestTier;
  category: QuestCategory;
  baseXp: number;
  timeMinutes: number; // time limit to complete
  requiresGps: boolean;
  minDistanceMeters?: number; // minimum distance from home for outdoor verification
  icon: string;
}

export interface ActiveQuest {
  questId: string;
  startedAt: string;
  expiresAt: string;
  status: QuestStatus;
  verifiedAt?: string;
  gpsVerified: boolean;
  xpEarned: number;
}

export interface CompletedQuest {
  id: string;
  questId: string;
  completedAt: string;
  gpsVerified: boolean;
  xpEarned: number;
  tier: QuestTier;
}

export interface UserProfile {
  id: string;
  displayName: string;
  homeLocation: { lat: number; lng: number } | null;
  homeLocationSet: boolean;
  level: number;
  totalXp: number;
  createdAt: string;
  onboardingComplete: boolean;
}

export interface DailyState {
  date: string;
  energyLevel: EnergyLevel | null;
  questsCompleted: CompletedQuest[];
  activeQuest: ActiveQuest | null;
  dailyBonusClaimed: boolean;
}

export interface DayProgress {
  bedQuests: number;
  indoorQuests: number;
  outdoorQuests: number;
  totalXpToday: number;
  streak: number;
  level: number;
  xpInLevel: number;
  xpForNext: number;
}

// XP Multipliers
export const XP_MULTIPLIERS: Record<QuestTier, number> = {
  bed: 1,
  indoor: 1.5,
  outdoor: 3,
};

export const GPS_BONUS_MULTIPLIER = 1.5; // extra 50% for GPS-verified outdoor quests

// Level thresholds
export const XP_PER_LEVEL = 500;
