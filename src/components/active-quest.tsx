"use client";

import { useState, useEffect } from "react";
import { Quest, ActiveQuest as ActiveQuestType, XP_MULTIPLIERS, GPS_BONUS_MULTIPLIER } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { completeQuest, cancelQuest, getProfile } from "@/lib/store";
import { verifyOutdoor, isGpsAvailable } from "@/lib/gps";
import { getQuestById } from "@/lib/data/quests";
import { MapPin, Check, X, Loader2, Timer, Shield, AlertTriangle } from "lucide-react";

interface ActiveQuestProps {
  activeQuest: ActiveQuestType;
  onComplete: () => void;
  onCancel: () => void;
}

export function ActiveQuestView({ activeQuest, onComplete, onCancel }: ActiveQuestProps) {
  const [quest, setQuest] = useState<Quest | null>(null);
  const [timeLeft, setTimeLeft] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<{ verified: boolean; distance: number } | null>(null);
  const [verifyError, setVerifyError] = useState("");

  useEffect(() => {
    const q = getQuestById(activeQuest.questId);
    setQuest(q ?? null);
  }, [activeQuest.questId]);

  useEffect(() => {
    const tick = () => {
      const remaining = new Date(activeQuest.expiresAt).getTime() - Date.now();
      if (remaining <= 0) {
        setTimeLeft("Expired");
        return;
      }
      const mins = Math.floor(remaining / 60000);
      const secs = Math.floor((remaining % 60000) / 1000);
      setTimeLeft(`${mins}:${String(secs).padStart(2, "0")}`);
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [activeQuest.expiresAt]);

  if (!quest) return null;

  const xp = Math.round(quest.baseXp * XP_MULTIPLIERS[quest.tier]);
  const bonusXp = Math.round(xp * GPS_BONUS_MULTIPLIER);

  async function handleVerifyAndComplete() {
    if (quest!.requiresGps) {
      setVerifying(true);
      setVerifyError("");
      try {
        const profile = getProfile();
        if (!profile.homeLocation) {
          setVerifyError("Home location not set. Complete without GPS verification, or set it in Settings.");
          setVerifying(false);
          return;
        }
        const result = await verifyOutdoor(
          profile.homeLocation.lat,
          profile.homeLocation.lng,
          quest!.minDistanceMeters ?? 50
        );
        setVerifyResult(result);
        setVerifying(false);

        if (result.verified) {
          completeQuest(quest!.id, quest!.tier, quest!.baseXp, true);
          onComplete();
        }
      } catch {
        setVerifyError("GPS check failed. You can still complete without verification.");
        setVerifying(false);
      }
    } else {
      completeQuest(quest!.id, quest!.tier, quest!.baseXp, false);
      onComplete();
    }
  }

  function handleCompleteWithout() {
    completeQuest(quest!.id, quest!.tier, quest!.baseXp, false);
    onComplete();
  }

  function handleCancel() {
    cancelQuest();
    onCancel();
  }

  const expired = timeLeft === "Expired";

  return (
    <Card className="border-emerald-500/30 bg-emerald-950/10">
      <CardContent className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <Badge className="bg-emerald-600 text-white">Active Quest</Badge>
          <div className="flex items-center gap-1.5 text-sm">
            <Timer className="h-4 w-4 text-muted-foreground" />
            <span className={`font-mono font-bold ${expired ? "text-red-400" : "text-emerald-400"}`}>
              {timeLeft}
            </span>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-bold">{quest.title}</h3>
          <p className="text-sm text-muted-foreground mt-1">{quest.description}</p>
        </div>

        {quest.requiresGps && (
          <div className="flex items-start gap-2 rounded-lg bg-amber-950/20 border border-amber-500/20 p-3">
            <MapPin className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
            <div className="text-xs">
              <p className="font-medium text-amber-300">GPS Verification Required</p>
              <p className="text-muted-foreground mt-0.5">
                You need to be at least {quest.minDistanceMeters}m from home.
                Verified = <span className="text-amber-400 font-bold">+{bonusXp} XP</span> instead of +{xp} XP.
              </p>
            </div>
          </div>
        )}

        {verifyResult && !verifyResult.verified && (
          <div className="flex items-start gap-2 rounded-lg bg-red-950/20 border border-red-500/20 p-3">
            <AlertTriangle className="h-4 w-4 text-red-400 mt-0.5 shrink-0" />
            <div className="text-xs">
              <p className="font-medium text-red-300">Not far enough from home</p>
              <p className="text-muted-foreground mt-0.5">
                You're {verifyResult.distance}m away. Need at least {quest.minDistanceMeters}m.
                Walk further and try again, or complete without GPS bonus.
              </p>
            </div>
          </div>
        )}

        {verifyError && (
          <p className="text-xs text-red-400">{verifyError}</p>
        )}

        <div className="flex gap-2">
          {!expired ? (
            <>
              <Button
                className="flex-1 h-11 bg-emerald-600 hover:bg-emerald-700"
                onClick={handleVerifyAndComplete}
                disabled={verifying}
              >
                {verifying ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : quest.requiresGps ? (
                  <>
                    <Shield className="h-4 w-4 mr-2" />
                    Verify & Complete
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Complete (+{xp} XP)
                  </>
                )}
              </Button>

              {quest.requiresGps && (
                <Button
                  variant="outline"
                  className="h-11"
                  onClick={handleCompleteWithout}
                >
                  Skip GPS (+{xp} XP)
                </Button>
              )}

              <Button variant="ghost" className="h-11 px-3" onClick={handleCancel}>
                <X className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <Button variant="outline" className="flex-1" onClick={handleCancel}>
              Quest expired — dismiss
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
