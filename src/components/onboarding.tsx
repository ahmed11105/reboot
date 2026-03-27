"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateProfile, addCreature } from "@/lib/store";
import { getCurrentPosition } from "@/lib/gps";
import { STARTER_CREATURES } from "@/types";
import { MapPin, Loader2, Shield } from "lucide-react";

interface OnboardingProps {
  onComplete: () => void;
}

export function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState<"name" | "creature" | "location">("name");
  const [name, setName] = useState("");
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState("");

  function handleName() {
    if (!name.trim()) return;
    updateProfile({ displayName: name.trim() });
    setStep("creature");
  }

  function handleCreature(emoji: string, creatureName: string) {
    updateProfile({ starterCreature: emoji });
    addCreature(creatureName, emoji);
    setStep("location");
  }

  async function handleSetLocation() {
    setLocating(true);
    setLocError("");
    try {
      const pos = await getCurrentPosition();
      updateProfile({
        homeLocation: { lat: pos.lat, lng: pos.lng },
        currentLocation: { lat: pos.lat, lng: pos.lng },
        onboardingComplete: true,
      });
      onComplete();
    } catch {
      setLocError("Couldn't get location. You can set it later.");
      setLocating(false);
    }
  }

  function handleSkipLocation() {
    // Default to central London
    updateProfile({
      homeLocation: { lat: 51.505, lng: -0.09 },
      currentLocation: { lat: 51.505, lng: -0.09 },
      onboardingComplete: true,
    });
    onComplete();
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
            This is where your farm starts. You'll claim land around this point.
          </p>
        </div>

        <Card>
          <CardContent className="p-3 flex gap-3 items-start">
            <Shield className="h-5 w-5 text-emerald-400 mt-0.5 shrink-0" />
            <p className="text-xs text-muted-foreground">
              Location stays on your device. Nothing is sent anywhere.
            </p>
          </CardContent>
        </Card>

        <div className="space-y-2">
          <Button className="w-full h-12 bg-blue-600 hover:bg-blue-700" onClick={handleSetLocation} disabled={locating}>
            {locating ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Locating...</> : <><MapPin className="h-4 w-4 mr-2" /> Use my location</>}
          </Button>
          {locError && <p className="text-sm text-red-400">{locError}</p>}
          <Button variant="ghost" className="w-full text-muted-foreground" onClick={handleSkipLocation}>
            Skip (use default)
          </Button>
        </div>
      </div>
    );
  }

  if (step === "creature") {
    return (
      <div className="space-y-6 py-8">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold">Choose your starter</h1>
          <p className="text-muted-foreground text-sm">This creature will be the first resident of your farm.</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {STARTER_CREATURES.map((c) => (
            <Card
              key={c.emoji}
              className="cursor-pointer hover:border-emerald-500/40 hover:bg-emerald-950/10 transition-all"
              onClick={() => handleCreature(c.emoji, c.name)}
            >
              <CardContent className="p-4 text-center">
                <span className="text-4xl">{c.emoji}</span>
                <p className="font-bold mt-2">{c.name}</p>
                <p className="text-xs text-muted-foreground mt-1">{c.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 py-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Reboot</h1>
        <p className="text-muted-foreground">Claim land. Build your farm. Grow creatures.</p>
      </div>

      <div className="space-y-3 text-sm">
        <Card className="border-emerald-500/20 bg-emerald-950/10">
          <CardContent className="p-3 flex gap-3 items-center">
            <span className="text-lg">🗺️</span>
            <div>
              <p className="font-medium">Walk to claim territory</p>
              <p className="text-muted-foreground text-xs">The real world is your game board. Walk to expand your land.</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-amber-500/20 bg-amber-950/10">
          <CardContent className="p-3 flex gap-3 items-center">
            <span className="text-lg">🏗️</span>
            <div>
              <p className="font-medium">Build structures</p>
              <p className="text-muted-foreground text-xs">Place shelters, gardens, fountains on your claimed tiles.</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-purple-500/20 bg-purple-950/10">
          <CardContent className="p-3 flex gap-3 items-center">
            <span className="text-lg">🌿</span>
            <div>
              <p className="font-medium">Grow creatures</p>
              <p className="text-muted-foreground text-xs">Your creatures flourish as your territory grows.</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-2">
        <Input
          placeholder="What's your name?"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleName()}
          className="h-12 text-center text-lg"
          autoFocus
        />
        <Button className="w-full h-12" onClick={handleName} disabled={!name.trim()}>
          Start your journey
        </Button>
      </div>
    </div>
  );
}
