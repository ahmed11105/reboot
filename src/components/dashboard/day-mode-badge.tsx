"use client";

import { DayMode } from "@/types";
import { getModeLabel } from "@/lib/engine/day-flow";
import { Badge } from "@/components/ui/badge";
import { updateDailyLog, getDailyLog } from "@/lib/store";

const modeStyles: Record<DayMode, string> = {
  minimum: "bg-zinc-800 text-zinc-300 hover:bg-zinc-700",
  standard: "bg-emerald-900/50 text-emerald-300 hover:bg-emerald-900",
  high: "bg-amber-900/50 text-amber-300 hover:bg-amber-900",
};

interface DayModeBadgeProps {
  mode: DayMode;
  onModeChange: (mode: DayMode) => void;
}

export function DayModeBadge({ mode, onModeChange }: DayModeBadgeProps) {
  const modes: DayMode[] = ["minimum", "standard", "high"];
  const nextMode = modes[(modes.indexOf(mode) + 1) % modes.length];

  return (
    <Badge
      className={`cursor-pointer text-xs px-3 py-1 ${modeStyles[mode]}`}
      onClick={() => {
        updateDailyLog({ day_mode: nextMode });
        onModeChange(nextMode);
      }}
    >
      {getModeLabel(mode)} — tap to change
    </Badge>
  );
}
