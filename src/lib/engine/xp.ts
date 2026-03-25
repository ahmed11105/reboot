import { DayState, Mission } from "@/types";

export const XP_VALUES = {
  meal_logged: 25,
  water_logged: 10,
  medication_taken: 30,
  walk_completed: 40,
  gym_completed: 60,
  first_meal_within_hour: 20,
  all_meals_hit: 50,
  hydration_target_hit: 40,
  movement_target_hit: 50,
  all_meds_taken: 40,
  day_completed: 100,
} as const;

export function getLevelFromXp(totalXp: number): { level: number; xpInLevel: number; xpForNext: number } {
  const level = Math.floor(totalXp / 500) + 1;
  const xpInLevel = totalXp % 500;
  return { level, xpInLevel, xpForNext: 500 };
}

export function getLevelTitle(level: number): string {
  if (level <= 2) return "Starting Out";
  if (level <= 5) return "Building Momentum";
  if (level <= 10) return "Getting Stronger";
  if (level <= 20) return "Consistent";
  if (level <= 35) return "Unstoppable";
  return "Legend";
}

export function generateDailyMissions(state: DayState): Mission[] {
  const missions: Mission[] = [
    {
      id: "first_meal_1h",
      title: "Eat within 1 hour of waking",
      description: "Log your first meal within 60 minutes of your wake time",
      xp: XP_VALUES.first_meal_within_hour,
      category: "meal",
      check: (s) => {
        if (!s.dailyLog?.wake_time || s.meals.length === 0) return false;
        const wake = new Date(`${s.dailyLog.wake_time}`);
        const firstMeal = new Date(s.meals[0].logged_at);
        // Check if first meal was within 60 minutes
        return (firstMeal.getTime() - wake.getTime()) / 60000 <= 60;
      },
    },
    {
      id: "drink_500ml",
      title: "Drink 500ml of water",
      description: "Log at least 500ml of water today",
      xp: 15,
      category: "hydration",
      check: (s) => s.hydration.reduce((sum, h) => sum + h.amount_ml, 0) >= 500,
    },
    {
      id: "walk_20",
      title: "Walk for 20 minutes",
      description: "Go for a 20-minute walk today",
      xp: 30,
      category: "movement",
      check: (s) => s.movements.reduce((sum, m) => sum + m.duration_minutes, 0) >= 20,
    },
    {
      id: "two_meals",
      title: "Eat at least 2 meals",
      description: "Log 2 separate meals today",
      xp: 30,
      category: "meal",
      check: (s) => s.meals.length >= 2,
    },
    {
      id: "meds_on_time",
      title: "Take all medications",
      description: "Take both Apixaban doses today",
      xp: XP_VALUES.all_meds_taken,
      category: "medication",
      check: (s) => {
        const morning = s.medications.some(
          (m) => m.medication_type === "apixaban_morning" && m.taken
        );
        const evening = s.medications.some(
          (m) => m.medication_type === "apixaban_evening" && m.taken
        );
        return morning && evening;
      },
    },
    {
      id: "hydration_target",
      title: "Hit your water target",
      description: "Drink your full daily water target",
      xp: XP_VALUES.hydration_target_hit,
      category: "hydration",
      check: (s) => {
        const target = s.dailyLog?.day_mode === "minimum" ? 1500 : s.dailyLog?.day_mode === "high" ? 2500 : 2000;
        return s.hydration.reduce((sum, h) => sum + h.amount_ml, 0) >= target;
      },
    },
  ];

  return missions;
}

export function calculateStreak(completedDates: string[]): number {
  if (completedDates.length === 0) return 0;

  const sorted = [...completedDates].sort().reverse();
  const today = new Date().toISOString().split("T")[0];

  // Check if today or yesterday is in the list
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
  if (sorted[0] !== today && sorted[0] !== yesterday) return 0;

  let streak = 1;
  for (let i = 0; i < sorted.length - 1; i++) {
    const current = new Date(sorted[i]);
    const prev = new Date(sorted[i + 1]);
    const diff = (current.getTime() - prev.getTime()) / 86400000;
    if (diff === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}
