export type DayMode = "minimum" | "standard" | "high";

export type EnergyLevel = "low" | "medium" | "high";

export type MovementPhase = 1 | 2;

export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export type MovementType = "walk" | "gym";

export type MedicationType = "apixaban_morning" | "apixaban_evening" | "elvanse";

export interface Profile {
  id: string;
  user_id: string;
  display_name: string;
  wake_time: string | null; // HH:mm
  movement_phase: MovementPhase;
  created_at: string;
  updated_at: string;
}

export interface DailyLog {
  id: string;
  user_id: string;
  date: string; // YYYY-MM-DD
  wake_time: string | null; // actual wake time HH:mm
  energy_level: EnergyLevel | null;
  day_mode: DayMode;
  elvanse_taken: boolean;
  created_at: string;
  updated_at: string;
}

export interface Meal {
  id: string;
  user_id: string;
  daily_log_id: string;
  meal_type: MealType;
  description: string;
  logged_at: string;
}

export interface HydrationLog {
  id: string;
  user_id: string;
  daily_log_id: string;
  amount_ml: number;
  logged_at: string;
}

export interface MedicationLog {
  id: string;
  user_id: string;
  daily_log_id: string;
  medication_type: MedicationType;
  taken: boolean;
  scheduled_time: string;
  logged_at: string;
}

export interface MovementLog {
  id: string;
  user_id: string;
  daily_log_id: string;
  movement_type: MovementType;
  duration_minutes: number;
  notes: string | null;
  logged_at: string;
}

export interface XpEvent {
  id: string;
  user_id: string;
  daily_log_id: string;
  action: string;
  xp_amount: number;
  created_at: string;
}

// Engine types
export interface NextAction {
  id: string;
  title: string;
  reason: string;
  category: "medication" | "meal" | "hydration" | "movement" | "rest";
  priority: number;
  icon: string;
}

export interface DayProgress {
  meals: { current: number; target: number };
  hydration: { current: number; target: number }; // ml
  movement: { current: number; target: number }; // minutes
  medications: { taken: number; total: number };
  xp: number;
  streak: number;
  level: number;
}

export interface DayState {
  dailyLog: DailyLog | null;
  meals: Meal[];
  hydration: HydrationLog[];
  medications: MedicationLog[];
  movements: MovementLog[];
  xpEvents: XpEvent[];
  profile: Profile | null;
}

export interface MealSuggestion {
  name: string;
  description: string;
  type: MealType;
  effort: "minimal" | "easy" | "medium";
  tags: string[];
}

export interface GymExercise {
  name: string;
  sets: number;
  reps: string;
  notes: string;
}

export interface GymDay {
  name: string;
  focus: string;
  exercises: GymExercise[];
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  xp: number;
  category: "meal" | "hydration" | "movement" | "medication" | "routine";
  check: (state: DayState) => boolean;
}
