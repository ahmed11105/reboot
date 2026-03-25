"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getMovements, addMovement, getDailyLog, getProfile, addXpEvent } from "@/lib/store";
import { getDayTargets } from "@/lib/engine/day-flow";
import { gymPlan, getGymDayForDate, safetyNotes } from "@/lib/data/exercises";
import { MovementLog, GymDay } from "@/types";
import { XP_VALUES } from "@/lib/engine/xp";
import { Footprints, Dumbbell, AlertTriangle, Timer, Plus } from "lucide-react";

const walkOptions = [
  { label: "Quick walk", minutes: 10 },
  { label: "Standard walk", minutes: 20 },
  { label: "Long walk", minutes: 30 },
  { label: "Extended walk", minutes: 45 },
];

export default function MovementPage() {
  const [movements, setMovements] = useState<MovementLog[]>([]);
  const [target, setTarget] = useState(20);
  const [phase, setPhase] = useState<1 | 2>(1);
  const [todayGym, setTodayGym] = useState<GymDay | null>(null);
  const [showGym, setShowGym] = useState(false);

  useEffect(() => {
    setMovements(getMovements());
    const dayLog = getDailyLog();
    const profile = getProfile();
    setTarget(getDayTargets(dayLog.day_mode).movementMinutes);
    setPhase(profile.movement_phase);
    setTodayGym(getGymDayForDate(new Date()));
  }, []);

  function handleLogWalk(minutes: number) {
    addMovement("walk", minutes);
    addXpEvent(`walk_${Date.now()}`, XP_VALUES.walk_completed);
    setMovements(getMovements());
  }

  function handleLogGym() {
    addMovement("gym", 45, todayGym?.name ?? "Gym session");
    addXpEvent(`gym_${Date.now()}`, XP_VALUES.gym_completed);
    setMovements(getMovements());
  }

  const totalMinutes = movements.reduce((sum, m) => sum + m.duration_minutes, 0);
  const pct = Math.min(100, (totalMinutes / target) * 100);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Footprints className="h-5 w-5 text-emerald-400" />
          Movement
        </h1>
        <Badge variant="outline" className="font-mono">
          {totalMinutes} / {target} min
        </Badge>
      </div>

      {/* Progress */}
      <Card className="border-emerald-500/20 bg-emerald-950/10">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Today's movement</span>
            <span className="text-sm font-mono font-bold text-emerald-400">{Math.round(pct)}%</span>
          </div>
          <div className="h-3 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          {pct >= 100 && (
            <p className="text-sm text-emerald-400 mt-2 font-medium">Movement target hit!</p>
          )}
        </CardContent>
      </Card>

      {/* Walking */}
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Log a walk
        </p>
        <div className="grid grid-cols-2 gap-2">
          {walkOptions.map((opt) => (
            <Button
              key={opt.minutes}
              variant="outline"
              className="h-14 flex-col gap-0.5 hover:border-emerald-500/30 hover:bg-emerald-950/20"
              onClick={() => handleLogWalk(opt.minutes)}
            >
              <Timer className="h-4 w-4 text-emerald-400" />
              <span className="text-xs">{opt.label} · {opt.minutes} min</span>
            </Button>
          ))}
        </div>
      </div>

      {/* Gym — Phase 2 only */}
      {phase >= 2 && todayGym && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Gym — Phase 2
            </p>
            <Button variant="ghost" size="sm" onClick={() => setShowGym(!showGym)}>
              {showGym ? "Hide" : "Show plan"}
            </Button>
          </div>

          {showGym && (
            <Card className="border-purple-500/20 bg-purple-950/10">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Dumbbell className="h-4 w-4 text-purple-400" />
                  {todayGym.name}
                </CardTitle>
                <p className="text-xs text-muted-foreground">{todayGym.focus}</p>
              </CardHeader>
              <CardContent className="space-y-2">
                {todayGym.exercises.map((ex) => (
                  <div key={ex.name} className="flex items-start justify-between py-1.5 border-b border-border/30 last:border-0">
                    <div>
                      <p className="text-sm font-medium">{ex.name}</p>
                      <p className="text-xs text-muted-foreground">{ex.notes}</p>
                    </div>
                    <p className="text-xs font-mono text-muted-foreground whitespace-nowrap">
                      {ex.sets}×{ex.reps}
                    </p>
                  </div>
                ))}
                <Button
                  className="w-full mt-2 bg-purple-600 hover:bg-purple-700"
                  onClick={handleLogGym}
                >
                  <Dumbbell className="h-4 w-4 mr-2" />
                  Log gym session
                </Button>
              </CardContent>
            </Card>
          )}

          {!showGym && (
            <Button
              variant="outline"
              className="w-full h-12 gap-2 hover:border-purple-500/30"
              onClick={handleLogGym}
            >
              <Dumbbell className="h-4 w-4" />
              Log gym session ({todayGym.name})
            </Button>
          )}
        </div>
      )}

      {/* Safety Notes */}
      <Card className="border-amber-500/20 bg-amber-950/10">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            <p className="text-xs font-medium text-amber-400">Safety reminders</p>
          </div>
          <ul className="space-y-1">
            {safetyNotes.slice(0, 3).map((note) => (
              <li key={note} className="text-xs text-muted-foreground flex gap-2">
                <span>·</span>
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Today's log */}
      {movements.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Today's activity
          </p>
          {movements.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between text-sm py-2 px-3 rounded-md bg-muted/30"
            >
              <div className="flex items-center gap-2">
                {m.movement_type === "walk" ? (
                  <Footprints className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Dumbbell className="h-4 w-4 text-purple-400" />
                )}
                <span>{m.movement_type === "walk" ? "Walk" : m.notes ?? "Gym"}</span>
              </div>
              <span className="font-mono text-muted-foreground">{m.duration_minutes} min</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
