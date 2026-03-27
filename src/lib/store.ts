"use client";

import {
  PlayerProfile, GameState, ClaimedTile, Creature, Structure, StructureType,
  TileCoord, XP_PER_TILE, XP_PER_LEVEL, COINS_PER_TILE, CREATURE_XP_PER_LEVEL,
  STRUCTURE_INFO,
} from "@/types";
import { tileKey } from "./tiles";

// ===== Helpers =====
function getItem<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// ===== PROFILE =====
export function getProfile(): PlayerProfile {
  return getItem<PlayerProfile>("reboot_profile", {
    id: "local",
    displayName: "",
    homeLocation: null,
    currentLocation: null,
    adminMode: false,
    level: 1,
    totalXp: 0,
    coins: 100, // starter coins
    onboardingComplete: false,
    starterCreature: null,
    createdAt: new Date().toISOString(),
  });
}

export function updateProfile(updates: Partial<PlayerProfile>): PlayerProfile {
  const profile = { ...getProfile(), ...updates };
  setItem("reboot_profile", profile);
  return profile;
}

// ===== GAME STATE =====
export function getGameState(): GameState {
  return getItem<GameState>("reboot_game", {
    tiles: [],
    creatures: [],
    totalTilesClaimed: 0,
  });
}

function saveGameState(state: GameState): void {
  setItem("reboot_game", state);
}

// ===== TILES =====
export function getClaimedTilesMap(): Map<string, ClaimedTile> {
  const state = getGameState();
  const map = new Map<string, ClaimedTile>();
  state.tiles.forEach((t) => map.set(tileKey(t), t));
  return map;
}

export function isTileClaimed(tile: TileCoord): boolean {
  const map = getClaimedTilesMap();
  return map.has(tileKey(tile));
}

export function claimTile(tile: TileCoord): { success: boolean; xpGained: number; coinsGained: number } {
  const state = getGameState();
  const key = tileKey(tile);

  // Already claimed?
  if (state.tiles.some((t) => tileKey(t) === key)) {
    return { success: false, xpGained: 0, coinsGained: 0 };
  }

  const claimed: ClaimedTile = {
    x: tile.x,
    y: tile.y,
    claimedAt: new Date().toISOString(),
  };

  state.tiles.push(claimed);
  state.totalTilesClaimed++;
  saveGameState(state);

  // Award XP and coins
  const profile = getProfile();
  const newXp = profile.totalXp + XP_PER_TILE;
  const newCoins = profile.coins + COINS_PER_TILE;
  const newLevel = Math.floor(newXp / XP_PER_LEVEL) + 1;
  updateProfile({ totalXp: newXp, coins: newCoins, level: newLevel });

  return { success: true, xpGained: XP_PER_TILE, coinsGained: COINS_PER_TILE };
}

export function claimMultipleTiles(tiles: TileCoord[]): { claimed: number; xp: number; coins: number } {
  let claimed = 0;
  let xp = 0;
  let coins = 0;
  for (const tile of tiles) {
    const result = claimTile(tile);
    if (result.success) {
      claimed++;
      xp += result.xpGained;
      coins += result.coinsGained;
    }
  }
  return { claimed, xp, coins };
}

// ===== STRUCTURES =====
export function placeStructure(tile: TileCoord, type: StructureType): boolean {
  const state = getGameState();
  const key = tileKey(tile);
  const idx = state.tiles.findIndex((t) => tileKey(t) === key);
  if (idx === -1) return false; // tile not claimed

  const cost = STRUCTURE_INFO[type].cost;
  const profile = getProfile();
  if (profile.coins < cost) return false;

  state.tiles[idx].structure = {
    type,
    level: 1,
    placedAt: new Date().toISOString(),
  };
  saveGameState(state);
  updateProfile({ coins: profile.coins - cost });
  return true;
}

export function removeStructure(tile: TileCoord): boolean {
  const state = getGameState();
  const key = tileKey(tile);
  const idx = state.tiles.findIndex((t) => tileKey(t) === key);
  if (idx === -1 || !state.tiles[idx].structure) return false;

  // Refund half the cost
  const type = state.tiles[idx].structure!.type;
  const refund = Math.floor(STRUCTURE_INFO[type].cost / 2);
  state.tiles[idx].structure = undefined;
  saveGameState(state);
  updateProfile({ coins: getProfile().coins + refund });
  return true;
}

// ===== CREATURES =====
export function getCreatures(): Creature[] {
  return getGameState().creatures;
}

export function addCreature(name: string, emoji: string): Creature {
  const state = getGameState();
  const creature: Creature = {
    id: generateId(),
    name,
    emoji,
    level: 1,
    xp: 0,
    happiness: 80,
    hunger: 70,
    createdAt: new Date().toISOString(),
  };
  state.creatures.push(creature);
  saveGameState(state);
  return creature;
}

export function feedCreature(id: string): boolean {
  const state = getGameState();
  const idx = state.creatures.findIndex((c) => c.id === id);
  if (idx === -1) return false;
  state.creatures[idx].hunger = Math.min(100, state.creatures[idx].hunger + 30);
  state.creatures[idx].happiness = Math.min(100, state.creatures[idx].happiness + 10);
  state.creatures[idx].xp += 10;
  // Level up check
  const c = state.creatures[idx];
  if (c.xp >= c.level * CREATURE_XP_PER_LEVEL) {
    state.creatures[idx].level++;
    state.creatures[idx].xp = 0;
  }
  saveGameState(state);
  return true;
}

// ===== ADMIN =====
export function toggleAdmin(): boolean {
  const profile = getProfile();
  updateProfile({ adminMode: !profile.adminMode });
  return !profile.adminMode;
}

export function adminTeleport(lat: number, lng: number): void {
  updateProfile({ currentLocation: { lat, lng } });
}

export function adminGiveXp(amount: number): void {
  const profile = getProfile();
  const newXp = profile.totalXp + amount;
  updateProfile({ totalXp: newXp, level: Math.floor(newXp / XP_PER_LEVEL) + 1 });
}

export function adminGiveCoins(amount: number): void {
  const profile = getProfile();
  updateProfile({ coins: profile.coins + amount });
}

export function adminSpawnCreature(name: string, emoji: string): Creature {
  return addCreature(name, emoji);
}

// ===== STATS =====
export function getLevelInfo(totalXp: number) {
  const level = Math.floor(totalXp / XP_PER_LEVEL) + 1;
  const xpInLevel = totalXp % XP_PER_LEVEL;
  return { level, xpInLevel, xpForNext: XP_PER_LEVEL };
}

export function getLevelTitle(level: number): string {
  if (level <= 2) return "Wanderer";
  if (level <= 5) return "Explorer";
  if (level <= 10) return "Settler";
  if (level <= 20) return "Landowner";
  if (level <= 35) return "Baron";
  if (level <= 50) return "Lord";
  return "Emperor";
}

export function getStats() {
  const state = getGameState();
  const profile = getProfile();
  return {
    tilesClaimed: state.tiles.length,
    structures: state.tiles.filter((t) => t.structure).length,
    creatures: state.creatures.length,
    totalXp: profile.totalXp,
    coins: profile.coins,
    level: profile.level,
  };
}

// ===== RESET =====
export function resetAllData(): void {
  if (typeof window === "undefined") return;
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith("reboot_")) keys.push(key);
  }
  keys.forEach((k) => localStorage.removeItem(k));
}
