import { DayMode, DayState, EnergyLevel } from "@/types";
import { getHoursSinceWake, hoursRemainingInDay } from "./time";

export function suggestDayMode(
  energyLevel: EnergyLevel | null,
  hoursRemaining: number,
  hoursSinceWake: number
): DayMode {
  // If very limited time left, suggest minimum
  if (hoursRemaining <= 4) return "minimum";

  // If low energy, always minimum
  if (energyLevel === "low") return "minimum";

  // If woke up late (less than 8 hours of day left), cap at standard
  if (hoursRemaining <= 8) return "standard";

  // If high energy and enough time
  if (energyLevel === "high" && hoursRemaining >= 10) return "high";

  return "standard";
}

export function getDayTargets(mode: DayMode) {
  switch (mode) {
    case "minimum":
      return {
        meals: 2,
        waterMl: 1500,
        movementMinutes: 10,
        description: "Low energy day — just the basics",
        gymAllowed: false,
      };
    case "standard":
      return {
        meals: 3,
        waterMl: 2000,
        movementMinutes: 20,
        description: "Solid day — meals, movement, hydration",
        gymAllowed: true,
      };
    case "high":
      return {
        meals: 3,
        waterMl: 2500,
        movementMinutes: 30,
        description: "Full send — gym, full meals, high step count",
        gymAllowed: true,
      };
  }
}

export function getModeLabel(mode: DayMode): string {
  switch (mode) {
    case "minimum": return "Recovery Day";
    case "standard": return "Standard Day";
    case "high": return "High Energy Day";
  }
}

export function getModeEmoji(mode: DayMode): string {
  switch (mode) {
    case "minimum": return "🔋";
    case "standard": return "⚡";
    case "high": return "🔥";
  }
}

export function calculateDayProgress(state: DayState) {
  const mode = state.dailyLog?.day_mode ?? "standard";
  const targets = getDayTargets(mode);

  const mealsCurrent = state.meals.length;
  const waterCurrent = state.hydration.reduce((sum, h) => sum + h.amount_ml, 0);
  const movementCurrent = state.movements.reduce((sum, m) => sum + m.duration_minutes, 0);
  const medsTaken = state.medications.filter((m) => m.taken).length;
  // Count expected meds based on time of day
  const now = new Date();
  const hour = now.getHours();
  let medsExpected = 0;
  if (hour >= 6) medsExpected++; // morning apixaban
  if (hour >= 16) medsExpected++; // evening apixaban

  const xpTotal = state.xpEvents.reduce((sum, e) => sum + e.xp_amount, 0);

  return {
    meals: { current: mealsCurrent, target: targets.meals },
    hydration: { current: waterCurrent, target: targets.waterMl },
    movement: { current: movementCurrent, target: targets.movementMinutes },
    medications: { taken: medsTaken, total: Math.max(medsExpected, medsTaken) },
    xp: xpTotal,
    streak: 0, // calculated separately
    level: Math.floor(xpTotal / 500) + 1,
  };
}
