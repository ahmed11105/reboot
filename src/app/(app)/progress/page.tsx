"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  getProfile, getLevelInfo, getLevelTitle, getStreak, getTodayXp,
  getTodayQuestCounts, getAllTimeStats, getDailyState,
} from "@/lib/store";
import { getQuestById } from "@/lib/data/quests";
import { QuestCard } from "@/components/quest-card";
import { Trophy, Zap, Flame, Calendar, MapPin, Star, Target, Shield } from "lucide-react";

export default function ProgressPage() {
  const [totalXp, setTotalXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [todayXp, setTodayXp] = useState(0);
  const [counts, setCounts] = useState({ bed: 0, indoor: 0, outdoor: 0 });
  const [stats, setStats] = useState({ totalQuests: 0, outdoorQuests: 0, gpsVerified: 0, daysActive: 0 });

  useEffect(() => {
    const profile = getProfile();
    setTotalXp(profile.totalXp);
    setStreak(getStreak());
    setTodayXp(getTodayXp());
    setCounts(getTodayQuestCounts());
    setStats(getAllTimeStats());
  }, []);

  const { level, xpInLevel, xpForNext } = getLevelInfo(totalXp);
  const title = getLevelTitle(level);
  const completedToday = getDailyState().questsCompleted;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold flex items-center gap-2">
        <Trophy className="h-5 w-5 text-amber-400" />
        Progress
      </h1>

      {/* Level */}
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
      <div className="grid grid-cols-2 gap-2">
        <Card>
          <CardContent className="p-3 text-center">
            <Flame className="h-5 w-5 text-amber-400 mx-auto mb-1" />
            <p className="text-2xl font-bold font-mono">{streak}</p>
            <p className="text-[10px] text-muted-foreground">Day Streak</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <Zap className="h-5 w-5 text-emerald-400 mx-auto mb-1" />
            <p className="text-2xl font-bold font-mono">+{todayXp}</p>
            <p className="text-[10px] text-muted-foreground">Today's XP</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <Target className="h-5 w-5 text-blue-400 mx-auto mb-1" />
            <p className="text-2xl font-bold font-mono">{stats.totalQuests}</p>
            <p className="text-[10px] text-muted-foreground">Total Quests</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <Shield className="h-5 w-5 text-amber-400 mx-auto mb-1" />
            <p className="text-2xl font-bold font-mono">{stats.gpsVerified}</p>
            <p className="text-[10px] text-muted-foreground">GPS Verified</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <MapPin className="h-5 w-5 text-purple-400 mx-auto mb-1" />
            <p className="text-2xl font-bold font-mono">{stats.outdoorQuests}</p>
            <p className="text-[10px] text-muted-foreground">Outdoor Quests</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <Calendar className="h-5 w-5 text-emerald-400 mx-auto mb-1" />
            <p className="text-2xl font-bold font-mono">{stats.daysActive}</p>
            <p className="text-[10px] text-muted-foreground">Days Active</p>
          </CardContent>
        </Card>
      </div>

      {/* XP Multiplier explainer */}
      <Card className="border-border/50">
        <CardContent className="p-4 space-y-2">
          <p className="text-sm font-medium">XP Multipliers</p>
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-purple-300">🛏️ Bed quests</span>
              <span className="font-mono">1x XP</span>
            </div>
            <div className="flex justify-between">
              <span className="text-blue-300">🏠 Indoor quests</span>
              <span className="font-mono">1.5x XP</span>
            </div>
            <div className="flex justify-between">
              <span className="text-amber-300">🌍 Outdoor quests</span>
              <span className="font-mono">3x XP</span>
            </div>
            <div className="flex justify-between">
              <span className="text-emerald-300">🛰️ GPS verified outdoor</span>
              <span className="font-mono">4.5x XP</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Today's completed */}
      {completedToday.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Completed Today
          </p>
          {completedToday.map((cq) => {
            const quest = getQuestById(cq.questId);
            if (!quest) return null;
            return (
              <QuestCard key={cq.id} quest={quest} completed compact />
            );
          })}
        </div>
      )}
    </div>
  );
}
