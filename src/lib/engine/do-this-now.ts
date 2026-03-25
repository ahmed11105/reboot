import { NextAction, DayState } from "@/types";
import { minutesSince, isWithinWindow, isPast, currentTimeStr, getHoursSinceWake } from "./time";

export function getNextActions(state: DayState): NextAction[] {
  const actions: NextAction[] = [];
  const currentTime = currentTimeStr();
  const wakeTime = state.dailyLog?.wake_time ?? null;
  const hoursSinceWake = getHoursSinceWake(wakeTime);
  const elvanseTaken = state.dailyLog?.elvanse_taken ?? false;

  // 1. MEDICATION — highest priority
  const morningMedTaken = state.medications.some(
    (m) => m.medication_type === "apixaban_morning" && m.taken
  );
  const eveningMedTaken = state.medications.some(
    (m) => m.medication_type === "apixaban_evening" && m.taken
  );

  if (!morningMedTaken && isWithinWindow("08:00", 120)) {
    actions.push({
      id: "med_morning",
      title: "Take Apixaban (morning dose)",
      reason: "Your morning blood thinner is due. Take it now.",
      category: "medication",
      priority: 100,
      icon: "pill",
    });
  }

  if (!eveningMedTaken && isWithinWindow("18:00", 120)) {
    actions.push({
      id: "med_evening",
      title: "Take Apixaban (evening dose)",
      reason: "Your evening blood thinner is due. Take it now.",
      category: "medication",
      priority: 100,
      icon: "pill",
    });
  }

  // 2. FIRST MEAL — within 1 hour of waking
  const mealCount = state.meals.length;
  if (mealCount === 0 && wakeTime && hoursSinceWake >= 0 && hoursSinceWake < 2) {
    actions.push({
      id: "first_meal",
      title: "Eat your first meal",
      reason:
        hoursSinceWake > 1
          ? "You've been awake over an hour without eating. Even something small helps."
          : "Try to eat within the first hour of waking. Keeps your energy steady.",
      category: "meal",
      priority: 90,
      icon: "utensils",
    });
  }

  // 3. HAVEN'T EATEN in 4+ hours
  if (mealCount > 0) {
    const lastMealTime = state.meals[state.meals.length - 1]?.logged_at;
    if (lastMealTime) {
      const lastMealDate = new Date(lastMealTime);
      const minutesAgo = (Date.now() - lastMealDate.getTime()) / 60000;
      if (minutesAgo > 240) {
        actions.push({
          id: "eat_again",
          title: "Time for another meal",
          reason: `It's been ${Math.round(minutesAgo / 60)} hours since you last ate. Eat something to keep energy up.`,
          category: "meal",
          priority: 85,
          icon: "utensils",
        });
      }
    }
  }

  // 4. No meals at all and been awake 2+ hours
  if (mealCount === 0 && hoursSinceWake >= 2) {
    actions.push({
      id: "eat_anything",
      title: "You need to eat something",
      reason: "You've been awake for hours without food. Even toast or a banana counts.",
      category: "meal",
      priority: 95,
      icon: "utensils",
    });
  }

  // 5. HYDRATION
  const totalWater = state.hydration.reduce((sum, h) => sum + h.amount_ml, 0);
  const lastWater = state.hydration[state.hydration.length - 1]?.logged_at;
  const hydrationIntervalMinutes = elvanseTaken ? 90 : 120;

  if (lastWater) {
    const lastWaterDate = new Date(lastWater);
    const minutesAgo = (Date.now() - lastWaterDate.getTime()) / 60000;
    if (minutesAgo > hydrationIntervalMinutes) {
      actions.push({
        id: "drink_water",
        title: "Drink some water",
        reason: elvanseTaken
          ? `Elvanse reduces thirst signals. It's been ${Math.round(minutesAgo / 60)}h since your last drink.`
          : `It's been ${Math.round(minutesAgo / 60)} hours since you last drank water.`,
        category: "hydration",
        priority: 75,
        icon: "droplets",
      });
    }
  } else if (wakeTime && hoursSinceWake >= 0) {
    actions.push({
      id: "first_water",
      title: "Drink a glass of water",
      reason: "Start the day with water. Your body needs it after sleep.",
      category: "hydration",
      priority: 80,
      icon: "droplets",
    });
  }

  // 6. MOVEMENT
  const totalMovement = state.movements.reduce((sum, m) => sum + m.duration_minutes, 0);
  const dayMode = state.dailyLog?.day_mode ?? "standard";
  const movementTarget =
    dayMode === "minimum" ? 10 : dayMode === "standard" ? 20 : 30;

  if (totalMovement < movementTarget && hoursSinceWake >= 2) {
    const remaining = movementTarget - totalMovement;
    actions.push({
      id: "movement",
      title:
        totalMovement === 0
          ? `Go for a ${remaining} min walk`
          : `${remaining} more minutes of movement`,
      reason:
        totalMovement === 0
          ? "You haven't moved yet today. A short walk does wonders for energy and mood."
          : "Almost at your movement goal. You've got this.",
      category: "movement",
      priority: 60,
      icon: "footprints",
    });
  }

  // 7. LATE NIGHT EATING PREVENTION
  if (isPast("22:00") && mealCount < 2) {
    actions.push({
      id: "late_meal_warning",
      title: "Have a light meal, then stop eating",
      reason: "It's late. Eat something reasonable now rather than binging later.",
      category: "meal",
      priority: 70,
      icon: "utensils",
    });
  }

  // 8. REST suggestion for low energy
  if (state.dailyLog?.energy_level === "low" && hoursSinceWake > 3) {
    actions.push({
      id: "rest",
      title: "Take a 20-min rest",
      reason: "Low energy day. Rest is productive — it's part of recovery.",
      category: "rest",
      priority: 40,
      icon: "moon",
    });
  }

  // Sort by priority (highest first)
  return actions.sort((a, b) => b.priority - a.priority);
}
