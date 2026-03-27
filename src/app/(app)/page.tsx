"use client";

import { useCallback, useEffect, useState } from "react";
import { Quest, ActiveQuest as ActiveQuestType, QuestTier } from "@/types";
import {
  getProfile, getDailyState, getActiveQuest, startQuest, getTodayXp,
  getTodayQuestCounts, getLevelInfo, getStreak,
} from "@/lib/store";
import { getRandomQuests, getQuestsByTier } from "@/lib/data/quests";
import { Onboarding } from "@/components/onboarding";
import { QuestCard } from "@/components/quest-card";
import { ActiveQuestView } from "@/components/active-quest";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Zap, Flame, RefreshCw } from "lucide-react";

type FilterTier = "all" | QuestTier;

export default function HomePage() {
  const [ready, setReady] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const [activeQuest, setActiveQuest] = useState<ActiveQuestType | null>(null);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [filter, setFilter] = useState<FilterTier>("all");
  const [todayXp, setTodayXp] = useState(0);
  const [counts, setCounts] = useState({ bed: 0, indoor: 0, outdoor: 0 });
  const [level, setLevel] = useState(1);
  const [xpInLevel, setXpInLevel] = useState(0);
  const [xpForNext, setXpForNext] = useState(500);
  const [streak, setStreak] = useState(0);
  const [displayName, setDisplayName] = useState("");

  const refresh = useCallback(() => {
    const profile = getProfile();
    setOnboarded(profile.onboardingComplete);
    setDisplayName(profile.displayName);

    const active = getActiveQuest();
    setActiveQuest(active);

    setTodayXp(getTodayXp());
    setCounts(getTodayQuestCounts());
    setStreak(getStreak());

    const info = getLevelInfo(profile.totalXp);
    setLevel(info.level);
    setXpInLevel(info.xpInLevel);
    setXpForNext(info.xpForNext);

    // Load quests based on filter
    const completedIds = getDailyState().questsCompleted.map((q) => q.questId);
    const available = getQuestsByTier(filter).filter((q) => !completedIds.includes(q.id));
    setQuests(available);

    setReady(true);
  }, [filter]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  function handleStartQuest(quest: Quest) {
    startQuest(quest.id, quest.timeMinutes);
    refresh();
  }

  function shuffleQuests() {
    const completedIds = getDailyState().questsCompleted.map((q) => q.questId);
    const available = getQuestsByTier(filter).filter((q) => !completedIds.includes(q.id));
    const shuffled = [...available].sort(() => Math.random() - 0.5);
    setQuests(shuffled);
  }

  if (!ready) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!onboarded) {
    return <Onboarding onComplete={refresh} />;
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">
            {getGreeting()}, {displayName}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {todayXp > 0 ? `+${todayXp} XP today` : "No XP yet — pick a quest"}
          </p>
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

      {/* XP Bar */}
      <Card>
        <CardContent className="p-3">
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${(xpInLevel / xpForNext) * 100}%` }}
            />
          </div>
          <p className="text-[10px] text-muted-foreground mt-1 text-center">
            {xpInLevel} / {xpForNext} XP to Level {level + 1}
          </p>
        </CardContent>
      </Card>

      {/* Quest counts */}
      <div className="grid grid-cols-3 gap-2">
        <Card className="border-purple-500/20 bg-purple-950/10">
          <CardContent className="p-2 text-center">
            <p className="text-lg font-bold font-mono">{counts.bed}</p>
            <p className="text-[10px] text-muted-foreground">Bed Quests</p>
          </CardContent>
        </Card>
        <Card className="border-blue-500/20 bg-blue-950/10">
          <CardContent className="p-2 text-center">
            <p className="text-lg font-bold font-mono">{counts.indoor}</p>
            <p className="text-[10px] text-muted-foreground">Indoor</p>
          </CardContent>
        </Card>
        <Card className="border-amber-500/20 bg-amber-950/10">
          <CardContent className="p-2 text-center">
            <p className="text-lg font-bold font-mono">{counts.outdoor}</p>
            <p className="text-[10px] text-muted-foreground">Outdoor</p>
          </CardContent>
        </Card>
      </div>

      {/* Active Quest */}
      {activeQuest && (
        <ActiveQuestView
          activeQuest={activeQuest}
          onComplete={refresh}
          onCancel={refresh}
        />
      )}

      {/* Quest Board */}
      {!activeQuest && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Quest Board
            </p>
            <Button variant="ghost" size="sm" onClick={shuffleQuests} className="h-7 gap-1 text-xs">
              <RefreshCw className="h-3 w-3" /> Shuffle
            </Button>
          </div>

          {/* Filter */}
          <div className="flex gap-2">
            {([
              { key: "all", label: "All" },
              { key: "bed", label: "🛏️ Bed" },
              { key: "indoor", label: "🏠 Indoor" },
              { key: "outdoor", label: "🌍 Outdoor" },
            ] as { key: FilterTier; label: string }[]).map(({ key, label }) => (
              <Button
                key={key}
                variant={filter === key ? "default" : "outline"}
                size="sm"
                className="text-xs"
                onClick={() => setFilter(key)}
              >
                {label}
              </Button>
            ))}
          </div>

          {/* Quest list */}
          <div className="space-y-2">
            {quests.length > 0 ? (
              quests.map((quest) => (
                <QuestCard
                  key={quest.id}
                  quest={quest}
                  onClick={() => handleStartQuest(quest)}
                />
              ))
            ) : (
              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-muted-foreground">
                    All {filter === "all" ? "" : `${filter} `}quests completed today!
                  </p>
                  <p className="text-xs text-emerald-400 mt-1">Check back tomorrow for new quests.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}
