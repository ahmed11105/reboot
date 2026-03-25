import { GymDay } from "@/types";

// Phase 2 gym plan — Push/Pull/Legs split
// Light starting weights, focus on form, gradual progression
// Safe for someone on blood thinners (avoid high-impact, contact)

export const gymPlan: GymDay[] = [
  {
    name: "Push Day",
    focus: "Chest, Shoulders, Triceps",
    exercises: [
      { name: "Dumbbell Bench Press", sets: 3, reps: "10-12", notes: "Start light — 8-10kg dumbbells" },
      { name: "Overhead Press", sets: 3, reps: "10-12", notes: "Seated for stability, 6-8kg" },
      { name: "Incline Dumbbell Press", sets: 3, reps: "10-12", notes: "30° incline, light weight" },
      { name: "Lateral Raises", sets: 3, reps: "12-15", notes: "4-6kg, controlled movement" },
      { name: "Tricep Pushdowns", sets: 3, reps: "12-15", notes: "Cable or band" },
    ],
  },
  {
    name: "Pull Day",
    focus: "Back, Biceps",
    exercises: [
      { name: "Lat Pulldown", sets: 3, reps: "10-12", notes: "Light weight, full range" },
      { name: "Seated Cable Row", sets: 3, reps: "10-12", notes: "Squeeze shoulder blades" },
      { name: "Dumbbell Rows", sets: 3, reps: "10-12 each", notes: "8-10kg, brace on bench" },
      { name: "Face Pulls", sets: 3, reps: "15", notes: "Light cable, great for posture" },
      { name: "Bicep Curls", sets: 3, reps: "12-15", notes: "6-8kg dumbbells" },
    ],
  },
  {
    name: "Legs Day",
    focus: "Quads, Hamstrings, Glutes",
    exercises: [
      { name: "Goblet Squat", sets: 3, reps: "10-12", notes: "Hold dumbbell at chest, 8-12kg" },
      { name: "Romanian Deadlift", sets: 3, reps: "10-12", notes: "Dumbbells, focus on hamstrings" },
      { name: "Leg Press", sets: 3, reps: "12-15", notes: "Light weight, full depth" },
      { name: "Walking Lunges", sets: 2, reps: "10 each leg", notes: "Bodyweight or light dumbbells" },
      { name: "Calf Raises", sets: 3, reps: "15-20", notes: "Bodyweight, slow and controlled" },
    ],
  },
];

export function getGymDayForDate(date: Date): GymDay {
  // Rotate through push/pull/legs based on gym session count
  // For simplicity, use day of year modulo 3
  const dayOfYear = Math.floor(
    (date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000
  );
  return gymPlan[dayOfYear % 3];
}

export const safetyNotes = [
  "You're on blood thinners — avoid contact sports and high-impact exercises",
  "If you feel dizzy, stop immediately and sit down",
  "Start with lower weights than you think you need",
  "Increase weight by ~5% every 4-6 weeks, not sooner",
  "Focus on form over weight — injuries set you back weeks",
  "It's okay to cut a session short if energy drops",
  "Warm up for 5 minutes before lifting (walk, light bike)",
];
