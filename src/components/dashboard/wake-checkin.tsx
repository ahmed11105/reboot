"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DayMode, EnergyLevel } from "@/types";
import { updateDailyLog } from "@/lib/store";
import { suggestDayMode } from "@/lib/engine/day-flow";
import { hoursRemainingInDay } from "@/lib/engine/time";
import { Sun, Battery, BatteryMedium, BatteryFull } from "lucide-react";

interface WakeCheckinProps {
  onComplete: () => void;
}

export function WakeCheckin({ onComplete }: WakeCheckinProps) {
  const [step, setStep] = useState<"energy" | "elvanse">("energy");
  const [energy, setEnergy] = useState<EnergyLevel | null>(null);

  function handleEnergy(level: EnergyLevel) {
    setEnergy(level);
    const now = new Date();
    const wakeTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const hoursLeft = hoursRemainingInDay();
    const suggested = suggestDayMode(level, hoursLeft, 0);

    updateDailyLog({
      wake_time: wakeTime,
      energy_level: level,
      day_mode: suggested,
    });

    setStep("elvanse");
  }

  function handleElvanse(taken: boolean) {
    updateDailyLog({ elvanse_taken: taken });
    onComplete();
  }

  if (step === "energy") {
    return (
      <Card className="border-emerald-500/20 bg-emerald-950/20">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Sun className="h-5 w-5 text-amber-400" />
            How's your energy?
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <Button
            variant="outline"
            className="justify-start gap-3 h-12"
            onClick={() => handleEnergy("low")}
          >
            <Battery className="h-5 w-5 text-red-400" />
            Low — tired, foggy, just surviving
          </Button>
          <Button
            variant="outline"
            className="justify-start gap-3 h-12"
            onClick={() => handleEnergy("medium")}
          >
            <BatteryMedium className="h-5 w-5 text-amber-400" />
            Okay — can do basics
          </Button>
          <Button
            variant="outline"
            className="justify-start gap-3 h-12"
            onClick={() => handleEnergy("high")}
          >
            <BatteryFull className="h-5 w-5 text-emerald-400" />
            Good — let's go
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-emerald-500/20 bg-emerald-950/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Did you take Elvanse today?</CardTitle>
      </CardHeader>
      <CardContent className="flex gap-3">
        <Button
          variant="outline"
          className="flex-1 h-12"
          onClick={() => handleElvanse(true)}
        >
          Yes
        </Button>
        <Button
          variant="outline"
          className="flex-1 h-12"
          onClick={() => handleElvanse(false)}
        >
          No
        </Button>
        <Button
          variant="ghost"
          className="flex-1 h-12 text-muted-foreground"
          onClick={() => handleElvanse(false)}
        >
          Skip
        </Button>
      </CardContent>
    </Card>
  );
}
