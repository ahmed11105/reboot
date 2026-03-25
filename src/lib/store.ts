"use client";

import { DailyLog, DayMode, DayState, EnergyLevel, HydrationLog, Meal, MealType, MedicationLog, MedicationType, MovementLog, MovementPhase, MovementType, Profile, XpEvent } from "@/types";
import { todayStr } from "./engine/time";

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

// Profile
export function getProfile(): Profile {
  return getItem<Profile>("reboot_profile", {
    id: "local",
    user_id: "local",
    display_name: "You",
    wake_time: null,
    movement_phase: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
}

export function updateProfile(updates: Partial<Profile>): Profile {
  const profile = { ...getProfile(), ...updates, updated_at: new Date().toISOString() };
  setItem("reboot_profile", profile);
  return profile;
}

// Daily Log
function dailyLogKey(date?: string) {
  return `reboot_daily_${date ?? todayStr()}`;
}

export function getDailyLog(date?: string): DailyLog {
  const d = date ?? todayStr();
  return getItem<DailyLog>(dailyLogKey(d), {
    id: d,
    user_id: "local",
    date: d,
    wake_time: null,
    energy_level: null,
    day_mode: "standard",
    elvanse_taken: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
}

export function updateDailyLog(updates: Partial<DailyLog>, date?: string): DailyLog {
  const log = { ...getDailyLog(date), ...updates, updated_at: new Date().toISOString() };
  setItem(dailyLogKey(date), log);
  return log;
}

// Meals
function mealsKey(date?: string) {
  return `reboot_meals_${date ?? todayStr()}`;
}

export function getMeals(date?: string): Meal[] {
  return getItem<Meal[]>(mealsKey(date), []);
}

export function addMeal(mealType: MealType, description: string): Meal {
  const meals = getMeals();
  const meal: Meal = {
    id: generateId(),
    user_id: "local",
    daily_log_id: todayStr(),
    meal_type: mealType,
    description,
    logged_at: new Date().toISOString(),
  };
  meals.push(meal);
  setItem(mealsKey(), meals);
  return meal;
}

export function removeMeal(id: string): void {
  const meals = getMeals().filter(m => m.id !== id);
  setItem(mealsKey(), meals);
}

// Hydration
function hydrationKey(date?: string) {
  return `reboot_hydration_${date ?? todayStr()}`;
}

export function getHydration(date?: string): HydrationLog[] {
  return getItem<HydrationLog[]>(hydrationKey(date), []);
}

export function addHydration(amountMl: number = 250): HydrationLog {
  const logs = getHydration();
  const log: HydrationLog = {
    id: generateId(),
    user_id: "local",
    daily_log_id: todayStr(),
    amount_ml: amountMl,
    logged_at: new Date().toISOString(),
  };
  logs.push(log);
  setItem(hydrationKey(), logs);
  return log;
}

// Medications
function medsKey(date?: string) {
  return `reboot_meds_${date ?? todayStr()}`;
}

export function getMedications(date?: string): MedicationLog[] {
  return getItem<MedicationLog[]>(medsKey(date), []);
}

export function logMedication(type: MedicationType, taken: boolean): MedicationLog {
  const meds = getMedications();
  // Remove existing log for this type today
  const filtered = meds.filter(m => m.medication_type !== type);
  const log: MedicationLog = {
    id: generateId(),
    user_id: "local",
    daily_log_id: todayStr(),
    medication_type: type,
    taken,
    scheduled_time: type === "apixaban_morning" ? "08:00" : type === "apixaban_evening" ? "18:00" : "09:00",
    logged_at: new Date().toISOString(),
  };
  filtered.push(log);
  setItem(medsKey(), filtered);
  return log;
}

// Movement
function movementKey(date?: string) {
  return `reboot_movement_${date ?? todayStr()}`;
}

export function getMovements(date?: string): MovementLog[] {
  return getItem<MovementLog[]>(movementKey(date), []);
}

export function addMovement(type: MovementType, durationMinutes: number, notes?: string): MovementLog {
  const logs = getMovements();
  const log: MovementLog = {
    id: generateId(),
    user_id: "local",
    daily_log_id: todayStr(),
    movement_type: type,
    duration_minutes: durationMinutes,
    notes: notes ?? null,
    logged_at: new Date().toISOString(),
  };
  logs.push(log);
  setItem(movementKey(), logs);
  return log;
}

// XP Events
function xpKey(date?: string) {
  return `reboot_xp_${date ?? todayStr()}`;
}

export function getXpEvents(date?: string): XpEvent[] {
  return getItem<XpEvent[]>(xpKey(date), []);
}

export function addXpEvent(action: string, xpAmount: number): XpEvent {
  const events = getXpEvents();
  // Don't duplicate same action today
  if (events.some(e => e.action === action)) return events.find(e => e.action === action)!;
  const event: XpEvent = {
    id: generateId(),
    user_id: "local",
    daily_log_id: todayStr(),
    action,
    xp_amount: xpAmount,
    created_at: new Date().toISOString(),
  };
  events.push(event);
  setItem(xpKey(), events);
  return event;
}

// Total XP (all time)
export function getTotalXp(): number {
  if (typeof window === "undefined") return 0;
  let total = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith("reboot_xp_")) {
      const events = getItem<XpEvent[]>(key, []);
      total += events.reduce((sum, e) => sum + e.xp_amount, 0);
    }
  }
  return total;
}

// Streak calculation
export function getCompletedDates(): string[] {
  if (typeof window === "undefined") return [];
  const dates: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith("reboot_daily_")) {
      const date = key.replace("reboot_daily_", "");
      const log = getItem<DailyLog>(key, null as unknown as DailyLog);
      if (log) {
        // A day is "completed" if at least 1 meal and some hydration
        const meals = getItem<Meal[]>(`reboot_meals_${date}`, []);
        const hydration = getItem<HydrationLog[]>(`reboot_hydration_${date}`, []);
        if (meals.length >= 1 && hydration.length >= 1) {
          dates.push(date);
        }
      }
    }
  }
  return dates;
}

// Get full day state
export function getDayState(date?: string): DayState {
  return {
    dailyLog: getDailyLog(date),
    meals: getMeals(date),
    hydration: getHydration(date),
    medications: getMedications(date),
    movements: getMovements(date),
    xpEvents: getXpEvents(date),
    profile: getProfile(),
  };
}
