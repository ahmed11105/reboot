"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getProfile, updateProfile, getDailyLog, updateDailyLog } from "@/lib/store";
import { Profile, DayMode, MovementPhase } from "@/types";
import { Settings, User, Dumbbell, Pill, RotateCcw } from "lucide-react";

export default function SettingsPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [dayMode, setDayMode] = useState<DayMode>("standard");
  const [showReset, setShowReset] = useState(false);

  useEffect(() => {
    setProfile(getProfile());
    setDayMode(getDailyLog().day_mode);
  }, []);

  function handlePhaseChange(phase: string | null) {
    if (!phase) return;
    const p = parseInt(phase) as MovementPhase;
    updateProfile({ movement_phase: p });
    setProfile(getProfile());
  }

  function handleDayModeChange(mode: string | null) {
    if (!mode) return;
    const m = mode as DayMode;
    updateDailyLog({ day_mode: m });
    setDayMode(m);
  }

  function handleReset() {
    if (typeof window === "undefined") return;
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith("reboot_")) keys.push(key);
    }
    keys.forEach((k) => localStorage.removeItem(k));
    window.location.reload();
  }

  if (!profile) return null;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold flex items-center gap-2">
        <Settings className="h-5 w-5 text-muted-foreground" />
        Settings
      </h1>

      {/* Day Mode */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Day Mode</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Select value={dayMode} onValueChange={handleDayModeChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="minimum">Recovery Day — low energy basics</SelectItem>
              <SelectItem value="standard">Standard Day — meals + movement</SelectItem>
              <SelectItem value="high">High Energy Day — gym + full targets</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            This is auto-suggested when you check in, but you can override it here.
          </p>
        </CardContent>
      </Card>

      {/* Movement Phase */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Dumbbell className="h-4 w-4" />
            Movement Phase
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Select value={String(profile.movement_phase)} onValueChange={handlePhaseChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">Phase 1 — Walking only</SelectItem>
              <SelectItem value="2">Phase 2 — Walking + Gym</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            Phase 1: Build a walking habit first (2-4 weeks). Phase 2: Introduce gym when ready.
          </p>
        </CardContent>
      </Card>

      {/* Medication Info */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Pill className="h-4 w-4" />
            Medications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-center justify-between py-2 border-b border-border/30">
            <div>
              <p className="text-sm font-medium">Apixaban</p>
              <p className="text-xs text-muted-foreground">Blood thinner — 8am & 6pm</p>
            </div>
            <Badge variant="outline" className="text-xs">Until May 2026</Badge>
          </div>
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm font-medium">Elvanse</p>
              <p className="text-xs text-muted-foreground">40mg — as needed</p>
            </div>
            <Badge variant="outline" className="text-xs">Optional</Badge>
          </div>
        </CardContent>
      </Card>

      {/* About */}
      <Card>
        <CardContent className="p-4 space-y-2">
          <p className="text-sm font-medium">About Reboot</p>
          <p className="text-xs text-muted-foreground">
            A personal daily coaching engine designed for post-chemo recovery with ADHD.
            All data is stored locally on your device.
          </p>
          <p className="text-xs text-muted-foreground">
            No account needed. No data leaves your phone.
          </p>
        </CardContent>
      </Card>

      {/* Reset */}
      <Card className="border-red-500/20">
        <CardContent className="p-4">
          {showReset ? (
            <div className="space-y-3">
              <p className="text-sm text-red-400">This will delete all your data. Are you sure?</p>
              <div className="flex gap-2">
                <Button variant="destructive" size="sm" onClick={handleReset}>
                  Yes, reset everything
                </Button>
                <Button variant="outline" size="sm" onClick={() => setShowReset(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <Button
              variant="ghost"
              className="w-full text-muted-foreground hover:text-red-400"
              onClick={() => setShowReset(true)}
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset all data
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
