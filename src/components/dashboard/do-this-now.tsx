"use client";

import { NextAction } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Pill, UtensilsCrossed, Droplets, Footprints, Moon } from "lucide-react";

const iconMap: Record<string, React.ElementType> = {
  pill: Pill,
  utensils: UtensilsCrossed,
  droplets: Droplets,
  footprints: Footprints,
  moon: Moon,
};

const categoryColors: Record<string, string> = {
  medication: "border-purple-500/30 bg-purple-950/20",
  meal: "border-amber-500/30 bg-amber-950/20",
  hydration: "border-blue-500/30 bg-blue-950/20",
  movement: "border-emerald-500/30 bg-emerald-950/20",
  rest: "border-zinc-500/30 bg-zinc-950/20",
};

const categoryIconColors: Record<string, string> = {
  medication: "text-purple-400",
  meal: "text-amber-400",
  hydration: "text-blue-400",
  movement: "text-emerald-400",
  rest: "text-zinc-400",
};

export function DoThisNow({ action }: { action: NextAction }) {
  const Icon = iconMap[action.icon] ?? Footprints;
  const cardClass = categoryColors[action.category] ?? "";
  const iconColor = categoryIconColors[action.category] ?? "";

  return (
    <Card className={`${cardClass} border`}>
      <CardContent className="flex items-start gap-4 p-4">
        <div className={`mt-0.5 rounded-lg bg-background/50 p-2.5 ${iconColor}`}>
          <Icon className="h-6 w-6" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1">
            Do this now
          </p>
          <p className="font-semibold text-lg leading-tight">{action.title}</p>
          <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
            {action.reason}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export function NoActions() {
  return (
    <Card className="border-emerald-500/20 bg-emerald-950/10">
      <CardContent className="p-4 text-center">
        <p className="text-lg font-semibold text-emerald-400">You're on track</p>
        <p className="text-sm text-muted-foreground mt-1">
          Nothing urgent right now. Nice work.
        </p>
      </CardContent>
    </Card>
  );
}
