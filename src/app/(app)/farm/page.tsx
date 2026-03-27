"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  getGameState, getProfile, getCreatures, feedCreature, placeStructure,
  removeStructure, getClaimedTilesMap, getLevelInfo,
} from "@/lib/store";
import { tileKey } from "@/lib/tiles";
import { ClaimedTile, Creature, StructureType, STRUCTURE_INFO } from "@/types";
import { Coins, Heart, Utensils, Sparkles, MapPin } from "lucide-react";

export default function FarmPage() {
  const [tiles, setTiles] = useState<ClaimedTile[]>([]);
  const [creatures, setCreatures] = useState<Creature[]>([]);
  const [coins, setCoins] = useState(0);
  const [selectedTile, setSelectedTile] = useState<ClaimedTile | null>(null);
  const [showBuild, setShowBuild] = useState(false);

  function refresh() {
    const state = getGameState();
    setTiles(state.tiles);
    setCreatures(state.creatures);
    setCoins(getProfile().coins);
  }

  useEffect(() => {
    refresh();
  }, []);

  function handleFeed(id: string) {
    feedCreature(id);
    refresh();
  }

  function handleBuild(tile: ClaimedTile, type: StructureType) {
    const success = placeStructure(tile, type);
    if (success) {
      setShowBuild(false);
      setSelectedTile(null);
      refresh();
    }
  }

  function handleRemoveStructure(tile: ClaimedTile) {
    removeStructure(tile);
    setSelectedTile(null);
    refresh();
  }

  const structuredTiles = tiles.filter((t) => t.structure);
  const emptyTiles = tiles.filter((t) => !t.structure);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Your Farm</h1>
        <Badge variant="outline" className="gap-1">
          <Coins className="h-3 w-3 text-amber-400" /> {coins}
        </Badge>
      </div>

      {/* Creatures */}
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Creatures ({creatures.length})
        </p>
        {creatures.length === 0 ? (
          <Card>
            <CardContent className="p-4 text-center text-muted-foreground text-sm">
              No creatures yet. Complete onboarding to get your starter.
            </CardContent>
          </Card>
        ) : (
          creatures.map((c) => (
            <Card key={c.id} className="border-purple-500/20 bg-purple-950/10">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <span className="text-4xl">{c.emoji}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-bold">{c.name}</p>
                      <Badge variant="outline" className="text-xs">Lv {c.level}</Badge>
                    </div>
                    <div className="mt-2 space-y-1">
                      <div className="flex items-center gap-2 text-xs">
                        <Heart className="h-3 w-3 text-pink-400" />
                        <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                          <div className="h-full bg-pink-500 rounded-full" style={{ width: `${c.happiness}%` }} />
                        </div>
                        <span className="text-muted-foreground w-8 text-right">{c.happiness}%</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <Utensils className="h-3 w-3 text-amber-400" />
                        <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                          <div className="h-full bg-amber-500 rounded-full" style={{ width: `${c.hunger}%` }} />
                        </div>
                        <span className="text-muted-foreground w-8 text-right">{c.hunger}%</span>
                      </div>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => handleFeed(c.id)}>
                    Feed
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Structures */}
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Structures ({structuredTiles.length})
        </p>
        {structuredTiles.length === 0 ? (
          <Card>
            <CardContent className="p-4 text-center text-muted-foreground text-sm">
              No structures yet. Claim land on the map, then build here.
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {structuredTiles.map((t) => (
              <Card
                key={tileKey(t)}
                className="cursor-pointer hover:border-amber-500/30 transition-colors"
                onClick={() => { setSelectedTile(t); setShowBuild(false); }}
              >
                <CardContent className="p-3 text-center">
                  <span className="text-2xl">{STRUCTURE_INFO[t.structure!.type].emoji}</span>
                  <p className="text-xs font-medium mt-1">{STRUCTURE_INFO[t.structure!.type].name}</p>
                  <p className="text-[10px] text-muted-foreground">Lv {t.structure!.level}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Selected tile detail */}
      {selectedTile && selectedTile.structure && (
        <Card className="border-amber-500/20 bg-amber-950/10">
          <CardContent className="p-4 space-y-2">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{STRUCTURE_INFO[selectedTile.structure.type].emoji}</span>
              <div>
                <p className="font-bold">{STRUCTURE_INFO[selectedTile.structure.type].name}</p>
                <p className="text-xs text-muted-foreground">{STRUCTURE_INFO[selectedTile.structure.type].description}</p>
              </div>
            </div>
            <Button variant="destructive" size="sm" onClick={() => handleRemoveStructure(selectedTile)}>
              Remove (refund {Math.floor(STRUCTURE_INFO[selectedTile.structure.type].cost / 2)} coins)
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Build on empty tiles */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Empty Tiles ({emptyTiles.length})
          </p>
        </div>
        {emptyTiles.length === 0 ? (
          <Card>
            <CardContent className="p-4 text-center text-muted-foreground text-sm">
              Claim more land on the map to build on.
            </CardContent>
          </Card>
        ) : (
          <>
            <p className="text-xs text-muted-foreground">Tap an empty tile to build on it.</p>
            <div className="grid grid-cols-4 gap-2">
              {emptyTiles.slice(0, 12).map((t) => (
                <Card
                  key={tileKey(t)}
                  className={`cursor-pointer transition-colors ${showBuild && selectedTile && tileKey(selectedTile) === tileKey(t) ? "border-emerald-500/40 bg-emerald-950/20" : "hover:border-emerald-500/20"}`}
                  onClick={() => { setSelectedTile(t); setShowBuild(true); }}
                >
                  <CardContent className="p-2 text-center">
                    <MapPin className="h-4 w-4 text-emerald-400 mx-auto" />
                    <p className="text-[8px] text-muted-foreground mt-0.5">Empty</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            {emptyTiles.length > 12 && (
              <p className="text-xs text-muted-foreground">+{emptyTiles.length - 12} more tiles</p>
            )}
          </>
        )}
      </div>

      {/* Build menu */}
      {showBuild && selectedTile && !selectedTile.structure && (
        <Card className="border-emerald-500/20 bg-emerald-950/10">
          <CardContent className="p-4 space-y-2">
            <p className="text-sm font-medium">Build a structure</p>
            <div className="grid grid-cols-2 gap-2">
              {(Object.entries(STRUCTURE_INFO) as [StructureType, typeof STRUCTURE_INFO[StructureType]][]).map(
                ([type, info]) => (
                  <Button
                    key={type}
                    variant="outline"
                    className="h-auto flex-col py-3 gap-1"
                    disabled={coins < info.cost}
                    onClick={() => handleBuild(selectedTile, type)}
                  >
                    <span className="text-xl">{info.emoji}</span>
                    <span className="text-xs font-medium">{info.name}</span>
                    <span className="text-[10px] text-amber-400">{info.cost} coins</span>
                  </Button>
                )
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
