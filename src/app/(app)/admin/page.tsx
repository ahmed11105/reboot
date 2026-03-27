"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  getProfile, toggleAdmin, adminTeleport, adminGiveXp, adminGiveCoins,
  adminSpawnCreature, getStats, resetAllData, claimMultipleTiles,
} from "@/lib/store";
import { latLngToTile } from "@/lib/tiles";
import { TileCoord } from "@/types";
import { Shield, MapPin, Zap, Coins, Plus, RotateCcw, Map } from "lucide-react";

export default function AdminPage() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [stats, setStats] = useState({ tilesClaimed: 0, structures: 0, creatures: 0, totalXp: 0, coins: 0, level: 0 });
  const [teleportLat, setTeleportLat] = useState("");
  const [teleportLng, setTeleportLng] = useState("");
  const [claimRadius, setClaimRadius] = useState("3");
  const [creatureName, setCreatureName] = useState("");
  const [creatureEmoji, setCreatureEmoji] = useState("🐉");
  const [message, setMessage] = useState("");

  function refresh() {
    const profile = getProfile();
    setIsAdmin(profile.adminMode);
    setStats(getStats());
    if (profile.currentLocation) {
      setTeleportLat(String(profile.currentLocation.lat));
      setTeleportLng(String(profile.currentLocation.lng));
    }
  }

  useEffect(() => { refresh(); }, []);

  function flash(msg: string) {
    setMessage(msg);
    setTimeout(() => setMessage(""), 2000);
  }

  function handleToggleAdmin() {
    const newState = toggleAdmin();
    setIsAdmin(newState);
    flash(newState ? "Admin mode ON" : "Admin mode OFF");
  }

  function handleTeleport() {
    const lat = parseFloat(teleportLat);
    const lng = parseFloat(teleportLng);
    if (isNaN(lat) || isNaN(lng)) return;
    adminTeleport(lat, lng);
    flash(`Teleported to ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
  }

  function handleClaimArea() {
    const lat = parseFloat(teleportLat);
    const lng = parseFloat(teleportLng);
    const radius = parseInt(claimRadius);
    if (isNaN(lat) || isNaN(lng) || isNaN(radius)) return;

    const center = latLngToTile(lat, lng);
    const tiles: TileCoord[] = [];
    for (let dx = -radius; dx <= radius; dx++) {
      for (let dy = -radius; dy <= radius; dy++) {
        tiles.push({ x: center.x + dx, y: center.y + dy });
      }
    }
    const result = claimMultipleTiles(tiles);
    refresh();
    flash(`Claimed ${result.claimed} tiles (+${result.xp} XP, +${result.coins} coins)`);
  }

  function handleGiveXp() {
    adminGiveXp(1000);
    refresh();
    flash("+1000 XP");
  }

  function handleGiveCoins() {
    adminGiveCoins(500);
    refresh();
    flash("+500 Coins");
  }

  function handleSpawnCreature() {
    if (!creatureName.trim()) return;
    adminSpawnCreature(creatureName.trim(), creatureEmoji);
    setCreatureName("");
    refresh();
    flash(`Spawned ${creatureEmoji} ${creatureName}`);
  }

  function handleReset() {
    resetAllData();
    window.location.reload();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Shield className="h-5 w-5 text-orange-400" />
          Admin Panel
        </h1>
        <Button
          variant={isAdmin ? "default" : "outline"}
          size="sm"
          onClick={handleToggleAdmin}
          className={isAdmin ? "bg-orange-600 hover:bg-orange-700" : ""}
        >
          {isAdmin ? "Admin ON" : "Admin OFF"}
        </Button>
      </div>

      {message && (
        <Badge className="w-full justify-center bg-emerald-600 text-white py-1">{message}</Badge>
      )}

      {/* Stats */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Current Stats</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-2 text-center">
          <div>
            <p className="text-lg font-bold font-mono">{stats.tilesClaimed}</p>
            <p className="text-[10px] text-muted-foreground">Tiles</p>
          </div>
          <div>
            <p className="text-lg font-bold font-mono">{stats.structures}</p>
            <p className="text-[10px] text-muted-foreground">Structures</p>
          </div>
          <div>
            <p className="text-lg font-bold font-mono">{stats.creatures}</p>
            <p className="text-[10px] text-muted-foreground">Creatures</p>
          </div>
          <div>
            <p className="text-lg font-bold font-mono">{stats.level}</p>
            <p className="text-[10px] text-muted-foreground">Level</p>
          </div>
          <div>
            <p className="text-lg font-bold font-mono">{stats.totalXp}</p>
            <p className="text-[10px] text-muted-foreground">Total XP</p>
          </div>
          <div>
            <p className="text-lg font-bold font-mono">{stats.coins}</p>
            <p className="text-[10px] text-muted-foreground">Coins</p>
          </div>
        </CardContent>
      </Card>

      {/* Teleport */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <MapPin className="h-4 w-4" /> Teleport
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex gap-2">
            <Input placeholder="Latitude" value={teleportLat} onChange={(e) => setTeleportLat(e.target.value)} className="flex-1" />
            <Input placeholder="Longitude" value={teleportLng} onChange={(e) => setTeleportLng(e.target.value)} className="flex-1" />
          </div>
          <Button className="w-full" onClick={handleTeleport} disabled={!isAdmin}>
            <MapPin className="h-4 w-4 mr-2" /> Teleport
          </Button>
        </CardContent>
      </Card>

      {/* Claim Area */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Map className="h-4 w-4" /> Claim Area
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex gap-2 items-center">
            <p className="text-xs text-muted-foreground shrink-0">Radius:</p>
            <Input value={claimRadius} onChange={(e) => setClaimRadius(e.target.value)} className="w-20" />
            <p className="text-xs text-muted-foreground">tiles around current position</p>
          </div>
          <Button className="w-full" onClick={handleClaimArea} disabled={!isAdmin}>
            <Map className="h-4 w-4 mr-2" /> Claim {(parseInt(claimRadius || "0") * 2 + 1) ** 2} tiles
          </Button>
        </CardContent>
      </Card>

      {/* Give resources */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Give Resources</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-2">
          <Button className="flex-1" variant="outline" onClick={handleGiveXp} disabled={!isAdmin}>
            <Zap className="h-4 w-4 mr-1" /> +1000 XP
          </Button>
          <Button className="flex-1" variant="outline" onClick={handleGiveCoins} disabled={!isAdmin}>
            <Coins className="h-4 w-4 mr-1" /> +500 Coins
          </Button>
        </CardContent>
      </Card>

      {/* Spawn Creature */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Spawn Creature</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex gap-2">
            <Input placeholder="Emoji" value={creatureEmoji} onChange={(e) => setCreatureEmoji(e.target.value)} className="w-16 text-center text-lg" />
            <Input placeholder="Name" value={creatureName} onChange={(e) => setCreatureName(e.target.value)} className="flex-1" />
          </div>
          <Button className="w-full" onClick={handleSpawnCreature} disabled={!isAdmin || !creatureName.trim()}>
            <Plus className="h-4 w-4 mr-2" /> Spawn
          </Button>
        </CardContent>
      </Card>

      {/* Reset */}
      <Card className="border-red-500/20">
        <CardContent className="p-4">
          <Button variant="destructive" className="w-full" onClick={handleReset}>
            <RotateCcw className="h-4 w-4 mr-2" /> Reset ALL data
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
