"use client";

import {
  UserProfile,
  DailyState,
  ActiveQuest,
  CompletedQuest,
  QuestTier,
  EnergyLevel,
  XP_MULTIPLIERS,
  GPS_BONUS_MULTIPLIER,
  XP_PER_LEVEL,
} from "@/types";

// Generic localStorage helpers
function getItem<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function todayStr(): string {
  return new Date().toISOString().split("T")[0];
}

// ===== PROFILE =====

export function getProfile(): UserProfile {
  return getItem<UserProfile>("reboot_profile", {
    id: "local",
    displayName: "",
    homeLocation: null,
    homeLocationSet: false,
    level: 1,
    totalXp: 0,
    createdAt: new Date().toISOString(),
    onboardingComplete: false,
  });
}

export function updateProfile(updates: Partial<UserProfile>): UserProfile {
  const profile = { ...getProfile(), ...updates };
  setItem("reboot_profile", profile);
  return profile;
}

export function setHomeLocation(lat: number, lng: number): UserProfile {
  return updateProfile({
    homeLocation: { lat, lng },
    homeLocationSet: true,
  });
}

// ===== DAILY STATE =====

function dailyKey(date?: string) {
  return `reboot_day_${date ?? todayStr()}`;
}

export function getDailyState(date?: string): DailyState {
  const d = date ?? todayStr();
  return getItem<DailyState>(dailyKey(d), {
    date: d,
    energyLevel: null,
    questsCompleted: [],
    activeQuest: null,
    dailyBonusClaimed: false,
  });
}

export function updateDailyState(updates: Partial<DailyState>, date?: string): DailyState {
  const state = { ...getDailyState(date), ...updates };
  setItem(dailyKey(date), state);
  return state;
}

// ===== QUESTS =====

export function startQuest(questId: string, timeMinutes: number): ActiveQuest {
  const now = new Date();
  const expires = new Date(now.getTime() + timeMinutes * 60000);
  const active: ActiveQuest = {
    questId,
    startedAt: now.toISOString(),
    expiresAt: expires.toISOString(),
    status: "active",
    gpsVerified: false,
    xpEarned: 0,
  };
  updateDailyState({ activeQuest: active });
  return active;
}

export function completeQuest(
  questId: string,
  tier: QuestTier,
  baseXp: number,
  gpsVerified: boolean
): CompletedQuest {
  // Calculate XP with multipliers
  let xp = baseXp * XP_MULTIPLIERS[tier];
  if (gpsVerified && tier === "outdoor") {
    xp *= GPS_BONUS_MULTIPLIER;
  }
  xp = Math.round(xp);

  const completed: CompletedQuest = {
    id: generateId(),
    questId,
    completedAt: new Date().toISOString(),
    gpsVerified,
    xpEarned: xp,
    tier,
  };

  const state = getDailyState();
  const questsCompleted = [...state.questsCompleted, completed];
  updateDailyState({ questsCompleted, activeQuest: null });

  // Update total XP and level
  const profile = getProfile();
  const newTotalXp = profile.totalXp + xp;
  const newLevel = Math.floor(newTotalXp / XP_PER_LEVEL) + 1;
  updateProfile({ totalXp: newTotalXp, level: newLevel });

  return completed;
}

export function cancelQuest(): void {
  updateDailyState({ activeQuest: null });
}

export function getActiveQuest(): ActiveQuest | null {
  const state = getDailyState();
  if (!state.activeQuest) return null;

  // Check if expired
  if (new Date(state.activeQuest.expiresAt) < new Date()) {
    updateDailyState({ activeQuest: null });
    return null;
  }

  return state.activeQuest;
}

// ===== STATS =====

export function getTodayXp(): number {
  const state = getDailyState();
  return state.questsCompleted.reduce((sum, q) => sum + q.xpEarned, 0);
}

export function getTodayQuestCounts(): { bed: number; indoor: number; outdoor: number } {
  const state = getDailyState();
  return {
    bed: state.questsCompleted.filter((q) => q.tier === "bed").length,
    indoor: state.questsCompleted.filter((q) => q.tier === "indoor").length,
    outdoor: state.questsCompleted.filter((q) => q.tier === "outdoor").length,
  };
}

export function getLevelInfo(totalXp: number) {
  const level = Math.floor(totalXp / XP_PER_LEVEL) + 1;
  const xpInLevel = totalXp % XP_PER_LEVEL;
  return { level, xpInLevel, xpForNext: XP_PER_LEVEL };
}

export function getLevelTitle(level: number): string {
  if (level <= 2) return "Beginner";
  if (level <= 5) return "Getting Started";
  if (level <= 10) return "Adventurer";
  if (level <= 20) return "Explorer";
  if (level <= 35) return "Champion";
  if (level <= 50) return "Legend";
  return "Mythic";
}

// ===== STREAKS =====

export function getStreak(): number {
  if (typeof window === "undefined") return 0;
  const dates: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith("reboot_day_")) {
      const date = key.replace("reboot_day_", "");
      const state = getItem<DailyState>(key, null as unknown as DailyState);
      if (state && state.questsCompleted.length >= 1) {
        dates.push(date);
      }
    }
  }

  if (dates.length === 0) return 0;
  const sorted = [...dates].sort().reverse();
  const today = todayStr();
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
  if (sorted[0] !== today && sorted[0] !== yesterday) return 0;

  let streak = 1;
  for (let i = 0; i < sorted.length - 1; i++) {
    const current = new Date(sorted[i]);
    const prev = new Date(sorted[i + 1]);
    const diff = (current.getTime() - prev.getTime()) / 86400000;
    if (Math.round(diff) === 1) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

// ===== ALL-TIME STATS =====

export function getAllTimeStats() {
  if (typeof window === "undefined")
    return { totalQuests: 0, outdoorQuests: 0, gpsVerified: 0, daysActive: 0 };

  let totalQuests = 0;
  let outdoorQuests = 0;
  let gpsVerified = 0;
  let daysActive = 0;

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith("reboot_day_")) {
      const state = getItem<DailyState>(key, null as unknown as DailyState);
      if (state && state.questsCompleted.length > 0) {
        daysActive++;
        totalQuests += state.questsCompleted.length;
        outdoorQuests += state.questsCompleted.filter((q) => q.tier === "outdoor").length;
        gpsVerified += state.questsCompleted.filter((q) => q.gpsVerified).length;
      }
    }
  }

  return { totalQuests, outdoorQuests, gpsVerified, daysActive };
}

// ===== RESET =====

export function resetAllData(): void {
  if (typeof window === "undefined") return;
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith("reboot_")) keys.push(key);
  }
  keys.forEach((k) => localStorage.removeItem(k));
}
