"use client";

import { Quest, QuestTier, XP_MULTIPLIERS, GPS_BONUS_MULTIPLIER } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Droplets, Wind, Heart, Target, Pencil, Music, MessageCircle,
  UtensilsCrossed, Sparkles, Dumbbell, BookOpen, Palette, GlassWater,
  Footprints, MapPin, Zap, ShoppingBag, Camera, Sun, Users, Compass, Timer, ShowerHead,
} from "lucide-react";

const iconMap: Record<string, React.ElementType> = {
  droplets: Droplets, stretch: Wind, wind: Wind, heart: Heart, target: Target,
  pencil: Pencil, music: Music, "message-circle": MessageCircle, utensils: UtensilsCrossed,
  "shower-head": ShowerHead, sparkles: Sparkles, dumbbell: Dumbbell, "book-open": BookOpen,
  palette: Palette, "glass-water": GlassWater, footprints: Footprints, "map-pin": MapPin,
  zap: Zap, "shopping-bag": ShoppingBag, camera: Camera, sun: Sun, users: Users, compass: Compass,
};

const tierConfig: Record<QuestTier, { label: string; emoji: string; color: string; bg: string; border: string }> = {
  bed: { label: "Bed", emoji: "🛏️", color: "text-purple-300", bg: "bg-purple-950/20", border: "border-purple-500/20" },
  indoor: { label: "Indoor", emoji: "🏠", color: "text-blue-300", bg: "bg-blue-950/20", border: "border-blue-500/20" },
  outdoor: { label: "Outdoor", emoji: "🌍", color: "text-amber-300", bg: "bg-amber-950/20", border: "border-amber-500/20" },
};

interface QuestCardProps {
  quest: Quest;
  onClick?: () => void;
  completed?: boolean;
  compact?: boolean;
}

export function QuestCard({ quest, onClick, completed, compact }: QuestCardProps) {
  const tier = tierConfig[quest.tier];
  const Icon = iconMap[quest.icon] ?? Target;
  const xp = Math.round(quest.baseXp * XP_MULTIPLIERS[quest.tier]);
  const bonusXp = quest.requiresGps ? Math.round(xp * GPS_BONUS_MULTIPLIER) : xp;

  if (compact) {
    return (
      <Card
        className={`${tier.border} ${tier.bg} ${completed ? "opacity-50" : "cursor-pointer hover:brightness-110"} transition-all`}
        onClick={!completed ? onClick : undefined}
      >
        <CardContent className="flex items-center gap-3 p-3">
          <div className="shrink-0">
            <Icon className={`h-5 w-5 ${tier.color}`} />
          </div>
          <div className="flex-1 min-w-0">
            <p className={`text-sm font-medium ${completed ? "line-through text-muted-foreground" : ""}`}>
              {quest.title}
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-xs font-mono font-bold text-emerald-400">
              {completed ? "Done" : `+${xp} XP`}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      className={`${tier.border} ${tier.bg} ${completed ? "opacity-50" : "cursor-pointer hover:brightness-110"} transition-all`}
      onClick={!completed ? onClick : undefined}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className={`rounded-lg p-2 bg-background/30 ${tier.color}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <Badge className={`text-[10px] px-1.5 py-0 ${tier.bg} ${tier.color} border-0`}>
                {tier.emoji} {tier.label}
              </Badge>
              {quest.requiresGps && (
                <Badge variant="outline" className="text-[10px] px-1.5 py-0 gap-1">
                  <MapPin className="h-2.5 w-2.5" /> GPS
                </Badge>
              )}
            </div>
            <p className={`font-medium ${completed ? "line-through text-muted-foreground" : ""}`}>
              {quest.title}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">{quest.description}</p>
            <div className="flex items-center gap-3 mt-2">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Timer className="h-3 w-3" />
                {quest.timeMinutes} min
              </div>
              <div className="text-xs font-mono font-bold text-emerald-400">
                +{xp} XP
                {quest.requiresGps && (
                  <span className="text-amber-400 ml-1">(+{bonusXp} verified)</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
