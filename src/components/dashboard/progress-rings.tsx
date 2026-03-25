"use client";

import { DayProgress } from "@/types";
import { UtensilsCrossed, Droplets, Footprints, Pill } from "lucide-react";

interface RingProps {
  icon: React.ElementType;
  label: string;
  current: number;
  target: number;
  unit?: string;
  color: string;
}

function ProgressRing({ icon: Icon, label, current, target, unit, color }: RingProps) {
  const pct = Math.min(100, target > 0 ? (current / target) * 100 : 0);
  const complete = pct >= 100;
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative h-16 w-16">
        <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            className="text-muted/30"
          />
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke={complete ? "#34d399" : color}
            strokeWidth="4"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <Icon className={`h-5 w-5 ${complete ? "text-emerald-400" : "text-muted-foreground"}`} />
        </div>
      </div>
      <div className="text-center">
        <p className="text-xs font-medium">
          {current}{unit ? ` ${unit}` : ""} / {target}{unit ? ` ${unit}` : ""}
        </p>
        <p className="text-[10px] text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

export function ProgressRings({ progress }: { progress: DayProgress }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      <ProgressRing
        icon={UtensilsCrossed}
        label="Meals"
        current={progress.meals.current}
        target={progress.meals.target}
        color="#f59e0b"
      />
      <ProgressRing
        icon={Droplets}
        label="Water"
        current={Math.round(progress.hydration.current / 1000 * 10) / 10}
        target={progress.hydration.target / 1000}
        unit="L"
        color="#3b82f6"
      />
      <ProgressRing
        icon={Footprints}
        label="Move"
        current={progress.movement.current}
        target={progress.movement.target}
        unit="min"
        color="#10b981"
      />
      <ProgressRing
        icon={Pill}
        label="Meds"
        current={progress.medications.taken}
        target={Math.max(progress.medications.total, 1)}
        color="#a855f7"
      />
    </div>
  );
}
