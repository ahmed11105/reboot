"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getTotalXp, getCompletedDates, getXpEvents, getDayState } from "@/lib/store";
import { getLevelFromXp, getLevelTitle, calculateStreak, generateDailyMissions } from "@/lib/engine/xp";
import { Trophy, Zap, Flame, Calendar, Target, Star } from "lucide-react";

export default function ProgressPage() {
  const [totalXp, setTotalXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [completedDays, setCompletedDays] = useState(0);
  const [todayXp, setTodayXp] = useState(0);
  const [missions, setMissions] = useState<{ title: string; done: boolean; xp: number }[]>([]);

  useEffect(() => {
    const total = getTotalXp();
    const dates = getCompletedDates();
    const todayEvents = getXpEvents();
    const state = getDayState();
    const dailyMissions = generateDailyMissions(state);

    setTotalXp(total);
    setStreak(calculateStreak(dates));
    setCompletedDays(dates.length);
    setTodayXp(todayEvents.reduce((sum, e) => sum + e.xp_amount, 0));
    setMissions(dailyMissions.map((m) => ({
      title: m.title,
      done: m.check(state),
      xp: m.xp,
    })));
  }, []);

  const { level, xpInLevel, xpForNext } = getLevelFromXp(totalXp);
  const title = getLevelTitle(level);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold flex items-center gap-2">
        <Trophy className="h-5 w-5 text-amber-400" />
        Progress
      </h1>

      {/* Level card */}
      <Card className="border-emerald-500/20 bg-gradient-to-br from-emerald-950/30 to-background">
        <CardContent className="p-6 text-center">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-emerald-500/20 mb-3">
            <Star className="h-8 w-8 text-emerald-400" />
          </div>
          <p className="text-3xl font-bold font-mono">Level {level}</p>
          <p className="text-sm text-emerald-400 font-medium">{title}</p>
          <div className="mt-4 space-y-1">
            <div className="h-3 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${(xpInLevel / xpForNext) * 100}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              {xpInLevel} / {xpForNext} XP to Level {level + 1}
            </p>
          </div>
          <p className="text-xs text-muted-foreground mt-3 font-mono">
            Total: {totalXp.toLocaleString()} XP
          </p>
        </CardContent>
      </Card>

      {/* Stats grid */}
      <div className="grid grid-cols-3 gap-2">
        <Card>
          <CardContent className="p-3 text-center">
            <Flame className="h-5 w-5 text-amber-400 mx-auto mb-1" />
            <p className="text-2xl font-bold font-mono">{streak}</p>
            <p className="text-[10px] text-muted-foreground">Day Streak</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <Calendar className="h-5 w-5 text-blue-400 mx-auto mb-1" />
            <p className="text-2xl font-bold font-mono">{completedDays}</p>
            <p className="text-[10px] text-muted-foreground">Days Active</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <Zap className="h-5 w-5 text-emerald-400 mx-auto mb-1" />
            <p className="text-2xl font-bold font-mono">+{todayXp}</p>
            <p className="text-[10px] text-muted-foreground">Today's XP</p>
          </CardContent>
        </Card>
      </div>

      {/* Missions */}
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Today's Missions
        </p>
        {missions.map((m) => (
          <Card key={m.title} className={m.done ? "border-emerald-500/30 bg-emerald-950/10" : ""}>
            <CardContent className="flex items-center justify-between p-3">
              <div className="flex items-center gap-3">
                <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                  m.done ? "border-emerald-400 bg-emerald-400" : "border-muted-foreground"
                }`}>
                  {m.done && <span className="text-xs text-background font-bold">✓</span>}
                </div>
                <p className={`text-sm ${m.done ? "line-through text-muted-foreground" : ""}`}>
                  {m.title}
                </p>
              </div>
              <Badge variant="outline" className="text-xs font-mono">
                +{m.xp}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Motivational note */}
      <Card className="border-border/30">
        <CardContent className="p-4 text-center">
          <p className="text-sm text-muted-foreground">
            {streak === 0
              ? "Every journey starts somewhere. Log one meal and some water to start a streak."
              : streak < 3
                ? "You're building momentum. Keep showing up."
                : streak < 7
                  ? "Consistency is everything. You're doing it."
                  : "Incredible consistency. Your future self is grateful."
            }
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
