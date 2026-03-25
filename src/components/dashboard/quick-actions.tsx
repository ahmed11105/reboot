"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { addMeal, addHydration, addMovement, logMedication, addXpEvent, getMedications } from "@/lib/store";
import { XP_VALUES } from "@/lib/engine/xp";
import { MedicationLog, MedicationType } from "@/types";
import { UtensilsCrossed, Droplets, Footprints, Pill, Check } from "lucide-react";
import { useState, useEffect } from "react";

interface QuickActionsProps {
  onAction: () => void;
}

export function QuickActions({ onAction }: QuickActionsProps) {
  const [meds, setMeds] = useState<MedicationLog[]>([]);

  useEffect(() => {
    setMeds(getMedications());
  }, []);

  const morningTaken = meds.some(m => m.medication_type === "apixaban_morning" && m.taken);
  const eveningTaken = meds.some(m => m.medication_type === "apixaban_evening" && m.taken);

  function handleMed(type: MedicationType) {
    logMedication(type, true);
    addXpEvent(`med_${type}`, XP_VALUES.medication_taken);
    setMeds(getMedications());
    onAction();
  }

  function handleQuickWater() {
    addHydration(250);
    addXpEvent(`water_quick_${Date.now()}`, XP_VALUES.water_logged);
    onAction();
  }

  function handleQuickMeal() {
    addMeal("snack", "Quick meal");
    addXpEvent(`meal_quick_${Date.now()}`, XP_VALUES.meal_logged);
    onAction();
  }

  function handleQuickWalk() {
    addMovement("walk", 20);
    addXpEvent(`walk_quick_${Date.now()}`, XP_VALUES.walk_completed);
    onAction();
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        Quick log
      </p>
      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="outline"
          className="h-12 gap-2 text-xs hover:border-blue-500/30 hover:bg-blue-950/20"
          onClick={handleQuickWater}
        >
          <Droplets className="h-4 w-4 text-blue-400" />
          Glass of water
        </Button>
        <Button
          variant="outline"
          className="h-12 gap-2 text-xs hover:border-amber-500/30 hover:bg-amber-950/20"
          onClick={handleQuickMeal}
        >
          <UtensilsCrossed className="h-4 w-4 text-amber-400" />
          Quick meal
        </Button>
        <Button
          variant="outline"
          className="h-12 gap-2 text-xs hover:border-emerald-500/30 hover:bg-emerald-950/20"
          onClick={handleQuickWalk}
        >
          <Footprints className="h-4 w-4 text-emerald-400" />
          20 min walk
        </Button>
        {!morningTaken ? (
          <Button
            variant="outline"
            className="h-12 gap-2 text-xs hover:border-purple-500/30 hover:bg-purple-950/20"
            onClick={() => handleMed("apixaban_morning")}
          >
            <Pill className="h-4 w-4 text-purple-400" />
            AM Apixaban
          </Button>
        ) : !eveningTaken ? (
          <Button
            variant="outline"
            className="h-12 gap-2 text-xs hover:border-purple-500/30 hover:bg-purple-950/20"
            onClick={() => handleMed("apixaban_evening")}
          >
            <Pill className="h-4 w-4 text-purple-400" />
            PM Apixaban
          </Button>
        ) : (
          <Button
            variant="outline"
            className="h-12 gap-2 text-xs"
            disabled
          >
            <Check className="h-4 w-4 text-emerald-400" />
            Meds done
          </Button>
        )}
      </div>
    </div>
  );
}
