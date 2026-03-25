"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getHydration, addHydration, getDailyLog, addXpEvent } from "@/lib/store";
import { getDayTargets } from "@/lib/engine/day-flow";
import { HydrationLog } from "@/types";
import { XP_VALUES } from "@/lib/engine/xp";
import { Droplets, Plus, GlassWater } from "lucide-react";

const quickAmounts = [
  { label: "Small glass", ml: 200, icon: "🥛" },
  { label: "Glass", ml: 250, icon: "🥤" },
  { label: "Large glass", ml: 350, icon: "🍺" },
  { label: "Bottle", ml: 500, icon: "🧴" },
  { label: "Big bottle", ml: 750, icon: "💧" },
];

export default function HydrationPage() {
  const [logs, setLogs] = useState<HydrationLog[]>([]);
  const [target, setTarget] = useState(2000);

  useEffect(() => {
    setLogs(getHydration());
    const dayLog = getDailyLog();
    setTarget(getDayTargets(dayLog.day_mode).waterMl);
  }, []);

  function handleAdd(ml: number) {
    addHydration(ml);
    addXpEvent(`water_${Date.now()}`, XP_VALUES.water_logged);
    setLogs(getHydration());
  }

  const total = logs.reduce((sum, l) => sum + l.amount_ml, 0);
  const pct = Math.min(100, (total / target) * 100);
  const remaining = Math.max(0, target - total);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Droplets className="h-5 w-5 text-blue-400" />
          Hydration
        </h1>
        <Badge variant="outline" className="font-mono">
          {(total / 1000).toFixed(1)}L / {(target / 1000).toFixed(1)}L
        </Badge>
      </div>

      {/* Big visual progress */}
      <Card className="border-blue-500/20 bg-blue-950/10">
        <CardContent className="p-6 flex flex-col items-center">
          <div className="relative h-48 w-32">
            {/* Water bottle shape */}
            <div className="absolute inset-0 rounded-2xl border-2 border-blue-500/30 overflow-hidden">
              <div
                className="absolute bottom-0 left-0 right-0 bg-blue-500/30 transition-all duration-700 ease-out"
                style={{ height: `${pct}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-blue-600/40 to-blue-400/20" />
              </div>
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <p className="text-3xl font-bold font-mono text-blue-300">
                  {Math.round(pct)}%
                </p>
                <p className="text-xs text-muted-foreground">
                  {remaining > 0 ? `${remaining}ml left` : "Target hit!"}
                </p>
              </div>
            </div>
          </div>

          {pct >= 100 && (
            <p className="mt-4 text-emerald-400 font-medium">
              You hit your water target!
            </p>
          )}
        </CardContent>
      </Card>

      {/* Quick add buttons */}
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Tap to log
        </p>
        <div className="grid grid-cols-2 gap-2">
          {quickAmounts.map((a) => (
            <Button
              key={a.ml}
              variant="outline"
              className="h-14 flex-col gap-0.5 hover:border-blue-500/30 hover:bg-blue-950/20"
              onClick={() => handleAdd(a.ml)}
            >
              <span className="text-lg">{a.icon}</span>
              <span className="text-xs">{a.label} · {a.ml}ml</span>
            </Button>
          ))}
        </div>
      </div>

      {/* Today's log */}
      {logs.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Today's intake
          </p>
          <div className="space-y-1">
            {[...logs].reverse().map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between text-sm py-1.5 px-2 rounded-md bg-muted/30"
              >
                <span className="text-muted-foreground">
                  {new Date(log.logged_at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                </span>
                <span className="font-mono font-medium">+{log.amount_ml}ml</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
