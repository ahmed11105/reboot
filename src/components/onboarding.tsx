"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateProfile, setHomeLocation } from "@/lib/store";
import { getCurrentPosition, isGpsAvailable } from "@/lib/gps";
import { MapPin, Zap, Shield, Loader2 } from "lucide-react";

interface OnboardingProps {
  onComplete: () => void;
}

export function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState<"name" | "location" | "done">("name");
  const [name, setName] = useState("");
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState("");

  function handleName() {
    if (!name.trim()) return;
    updateProfile({ displayName: name.trim() });
    setStep("location");
  }

  async function handleSetLocation() {
    setLocating(true);
    setLocError("");
    try {
      const pos = await getCurrentPosition();
      setHomeLocation(pos.lat, pos.lng);
      updateProfile({ onboardingComplete: true });
      setStep("done");
      setTimeout(onComplete, 1500);
    } catch {
      setLocError("Couldn't get your location. You can set it later in Settings.");
      setLocating(false);
    }
  }

  function handleSkipLocation() {
    updateProfile({ onboardingComplete: true });
    onComplete();
  }

  if (step === "done") {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <div className="h-16 w-16 rounded-full bg-emerald-500/20 flex items-center justify-center">
          <Zap className="h-8 w-8 text-emerald-400" />
        </div>
        <p className="text-xl font-bold">You're in.</p>
        <p className="text-muted-foreground">Let's start earning XP.</p>
      </div>
    );
  }

  if (step === "location") {
    return (
      <div className="space-y-6 py-8">
        <div className="text-center space-y-2">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-blue-500/20">
            <MapPin className="h-7 w-7 text-blue-400" />
          </div>
          <h1 className="text-2xl font-bold">Set your home base</h1>
          <p className="text-muted-foreground text-sm max-w-xs mx-auto">
            We use this to verify outdoor quests. Outdoor quests earn <strong className="text-emerald-400">3x XP</strong> — but only if you actually go outside.
          </p>
        </div>

        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="flex items-start gap-3 text-sm">
              <Shield className="h-5 w-5 text-emerald-400 mt-0.5 shrink-0" />
              <p className="text-muted-foreground">
                Your location stays on your device. Nothing is sent anywhere.
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-2">
          <Button
            className="w-full h-12 bg-blue-600 hover:bg-blue-700"
            onClick={handleSetLocation}
            disabled={locating}
          >
            {locating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Finding your location...
              </>
            ) : (
              <>
                <MapPin className="h-4 w-4 mr-2" />
                Set home location
              </>
            )}
          </Button>
          {locError && <p className="text-sm text-red-400">{locError}</p>}
          <Button
            variant="ghost"
            className="w-full text-muted-foreground"
            onClick={handleSkipLocation}
          >
            Skip for now
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 py-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Reboot</h1>
        <p className="text-muted-foreground">Your daily quest engine</p>
      </div>

      <div className="space-y-3 text-sm">
        <Card className="border-emerald-500/20 bg-emerald-950/10">
          <CardContent className="p-3 flex gap-3 items-center">
            <span className="text-lg">🛏️</span>
            <div>
              <p className="font-medium">Play from bed</p>
              <p className="text-muted-foreground text-xs">Complete quests without getting up. 1x XP.</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-blue-500/20 bg-blue-950/10">
          <CardContent className="p-3 flex gap-3 items-center">
            <span className="text-lg">🏠</span>
            <div>
              <p className="font-medium">Do stuff at home</p>
              <p className="text-muted-foreground text-xs">Get up and do something. 1.5x XP.</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-amber-500/20 bg-amber-950/10">
          <CardContent className="p-3 flex gap-3 items-center">
            <span className="text-lg">🌍</span>
            <div>
              <p className="font-medium">Go outside — GPS verified</p>
              <p className="text-muted-foreground text-xs">Prove you went out. 3x XP + bonus.</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-2">
        <Input
          placeholder="What should we call you?"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleName()}
          className="h-12 text-center text-lg"
          autoFocus
        />
        <Button
          className="w-full h-12"
          onClick={handleName}
          disabled={!name.trim()}
        >
          Let's go
        </Button>
      </div>
    </div>
  );
}
