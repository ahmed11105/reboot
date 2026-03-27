"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { getProfile, getLevelInfo, getStats, updateProfile } from "@/lib/store";
import { getCurrentPosition } from "@/lib/gps";
import { Onboarding } from "@/components/onboarding";
import { Badge } from "@/components/ui/badge";
import { Zap, Coins, MapPin, Map } from "lucide-react";

const GameMap = dynamic(
  () => import("@/components/game-map").then((mod) => mod.GameMap),
  { ssr: false, loading: () => <div className="h-full w-full bg-background flex items-center justify-center"><p className="text-muted-foreground">Loading map...</p></div> }
);

export default function MapPage() {
  const [ready, setReady] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const [xp, setXp] = useState(0);
  const [coins, setCoins] = useState(0);
  const [level, setLevel] = useState(1);
  const [tiles, setTiles] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);
  const [lastClaim, setLastClaim] = useState<string | null>(null);

  const refresh = useCallback(() => {
    const profile = getProfile();
    setOnboarded(profile.onboardingComplete);
    setXp(profile.totalXp);
    setCoins(profile.coins);
    setLevel(profile.level);
    setIsAdmin(profile.adminMode);
    setTiles(getStats().tilesClaimed);
    setReady(true);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  function handleTileClaimed(result: { xpGained: number; coinsGained: number }) {
    setLastClaim(`+${result.xpGained} XP  +${result.coinsGained} coins`);
    refresh();
    setTimeout(() => setLastClaim(null), 2000);
  }

  if (!ready) {
    return <div className="flex items-center justify-center h-screen"><p className="text-muted-foreground">Loading...</p></div>;
  }

  if (!onboarded) {
    return (
      <div className="px-4 py-6 max-w-md mx-auto">
        <Onboarding onComplete={refresh} />
      </div>
    );
  }

  const { xpInLevel, xpForNext } = getLevelInfo(xp);

  return (
    <div className="flex flex-col h-[calc(100vh-60px)]">
      {/* HUD overlay */}
      <div className="absolute top-0 left-0 right-0 z-[1000] p-3 pointer-events-none">
        <div className="flex items-center justify-between pointer-events-auto">
          <div className="flex items-center gap-2">
            <Badge className="bg-emerald-600 text-white gap-1 px-2 py-1">
              <Zap className="h-3 w-3" /> Lv {level}
            </Badge>
            <Badge variant="outline" className="bg-background/80 gap-1 px-2 py-1">
              <Coins className="h-3 w-3 text-amber-400" /> {coins}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="bg-background/80 gap-1 px-2 py-1">
              <Map className="h-3 w-3 text-emerald-400" /> {tiles} tiles
            </Badge>
            {isAdmin && (
              <Badge className="bg-orange-600 text-white px-2 py-1">ADMIN</Badge>
            )}
          </div>
        </div>

        {/* XP bar */}
        <div className="mt-2 bg-background/80 rounded-full overflow-hidden h-1.5">
          <div
            className="h-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${(xpInLevel / xpForNext) * 100}%` }}
          />
        </div>

        {/* Claim notification */}
        {lastClaim && (
          <div className="mt-2 text-center">
            <Badge className="bg-emerald-600/90 text-white animate-bounce">
              {lastClaim}
            </Badge>
          </div>
        )}
      </div>

      {/* Map fills remaining space */}
      <div className="flex-1 relative">
        <GameMap onTileClaimed={handleTileClaimed} />
      </div>
    </div>
  );
}
