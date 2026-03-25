import { format, parse, differenceInMinutes, differenceInHours, isAfter, isBefore, setHours, setMinutes } from "date-fns";

export function now() {
  return new Date();
}

export function todayStr() {
  return format(now(), "yyyy-MM-dd");
}

export function currentTimeStr() {
  return format(now(), "HH:mm");
}

export function parseTime(timeStr: string): Date {
  return parse(timeStr, "HH:mm", now());
}

export function minutesSince(timeStr: string): number {
  const target = parseTime(timeStr);
  return differenceInMinutes(now(), target);
}

export function hoursSince(timeStr: string): number {
  return differenceInHours(now(), parseTime(timeStr));
}

export function isWithinWindow(timeStr: string, windowMinutes: number): boolean {
  const target = parseTime(timeStr);
  const diff = Math.abs(differenceInMinutes(now(), target));
  return diff <= windowMinutes;
}

export function isPast(timeStr: string): boolean {
  return isAfter(now(), parseTime(timeStr));
}

export function hoursRemainingInDay(bedtimeHour: number = 23): number {
  const bedtime = setMinutes(setHours(now(), bedtimeHour), 0);
  const remaining = differenceInHours(bedtime, now());
  return Math.max(0, remaining);
}

export function getHoursSinceWake(wakeTime: string | null): number {
  if (!wakeTime) return 0;
  return Math.max(0, hoursSince(wakeTime));
}

export function compressDaySchedule(wakeTime: string, hoursRemaining: number) {
  // How many meal slots we can fit
  if (hoursRemaining <= 3) return { meals: 1, walkMinutes: 0 };
  if (hoursRemaining <= 6) return { meals: 2, walkMinutes: 15 };
  if (hoursRemaining <= 10) return { meals: 2, walkMinutes: 20 };
  return { meals: 3, walkMinutes: 30 };
}
