"use client";

import { useCallback, useEffect, useState } from "react";
import { DayMode, DayProgress, DayState, NextAction } from "@/types";
import { getDayState, addXpEvent, getCompletedDates, getTotalXp } from "@/lib/store";
import { getNextActions } from "@/lib/engine/do-this-now";
import { calculateDayProgress } from "@/lib/engine/day-flow";
import { getLevelFromXp, calculateStreak, XP_VALUES, generateDailyMissions } from "@/lib/engine/xp";
import { WakeCheckin } from "@/components/dashboard/wake-checkin";
import { DoThisNow, NoActions } from "@/components/dashboard/do-this-now";
import { ProgressRings } from "@/components/dashboard/progress-rings";
import { DayModeBadge } from "@/components/dashboard/day-mode-badge";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { Card, CardContent } from "@/components/ui/card";
import { Zap, Flame, Trophy } from "lucide-react";

export default function DashboardPage() {
  const [state, setState] = useState<DayState | null>(null);
  const [actions, setActions] = useState<NextAction[]>([]);
  const [progress, setProgress] = useState<DayProgress | null>(null);
  const [showCheckin, setShowCheckin] = useState(false);

  const refresh = useCallback(() => {
    const s = getDayState();
    setState(s);
    setActions(getNextActions(s));
    setProgress(calculateDayProgress(s));
    setShowCheckin(!s.dailyLog?.wake_time);

    // Auto-award XP for completed missions
    const missions = generateDailyMissions(s);
    missions.forEach((m) => {
      if (m.check(s)) {
        addXpEvent(`mission_${m.id}`, m.xp);
      }
    });
  }, []);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 30000); // refresh every 30s
    return () => clearInterval(interval);
  }, [refresh]);

  if (!state || !progress) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (showCheckin) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Welcome back</h1>
        <p className="text-muted-foreground">Let's set up your day.</p>
        <WakeCheckin onComplete={() => { refresh(); setShowCheckin(false); }} />
      </div>
    );
  }

  const totalXp = getTotalXp();
  const { level, xpInLevel, xpForNext } = getLevelFromXp(totalXp);
  const streak = calculateStreak(getCompletedDates());
  const topAction = actions[0] ?? null;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Reboot</h1>
          <DayModeBadge
            mode={state.dailyLog?.day_mode ?? "standard"}
            onModeChange={() => refresh()}
          />
        </div>
        <div className="flex items-center gap-3 text-sm">
          {streak > 0 && (
            <div className="flex items-center gap-1 text-amber-400">
              <Flame className="h-4 w-4" />
              <span className="font-mono font-bold">{streak}</span>
            </div>
          )}
          <div className="flex items-center gap-1 text-emerald-400">
            <Zap className="h-4 w-4" />
            <span className="font-mono font-bold">Lv {level}</span>
          </div>
        </div>
      </div>

      {/* Do This Now */}
      {topAction ? <DoThisNow action={topAction} /> : <NoActions />}

      {/* Progress Rings */}
      <Card>
        <CardContent className="p-4">
          <ProgressRings progress={progress} />
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <QuickActions onAction={refresh} />

      {/* XP Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-muted-foreground">Today's XP</span>
            <span className="font-mono font-bold text-emerald-400">
              +{state.xpEvents.reduce((sum, e) => sum + e.xp_amount, 0)} XP
            </span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${(xpInLevel / xpForNext) * 100}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {xpInLevel} / {xpForNext} XP to Level {level + 1}
          </p>
        </CardContent>
      </Card>

      {/* Upcoming Actions */}
      {actions.length > 1 && (
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Coming up
          </p>
          {actions.slice(1, 4).map((action) => (
            <Card key={action.id} className="border-border/50">
              <CardContent className="flex items-center gap-3 p-3">
                <div className="h-2 w-2 rounded-full bg-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">{action.title}</p>
                  <p className="text-xs text-muted-foreground">{action.reason}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Daily Missions */}
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Today's Missions
        </p>
        {generateDailyMissions(state).map((mission) => {
          const done = mission.check(state);
          return (
            <Card key={mission.id} className={done ? "border-emerald-500/30 bg-emerald-950/10" : "border-border/50"}>
              <CardContent className="flex items-center justify-between p-3">
                <div className="flex items-center gap-3">
                  <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                    done ? "border-emerald-400 bg-emerald-400" : "border-muted-foreground"
                  }`}>
                    {done && <span className="text-xs text-background font-bold">✓</span>}
                  </div>
                  <div>
                    <p className={`text-sm ${done ? "line-through text-muted-foreground" : "font-medium"}`}>
                      {mission.title}
                    </p>
                  </div>
                </div>
                <span className={`text-xs font-mono ${done ? "text-emerald-400" : "text-muted-foreground"}`}>
                  +{mission.xp} XP
                </span>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
