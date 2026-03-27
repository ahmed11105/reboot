// ===== TILE SYSTEM =====
// The world is divided into ~50m x 50m tiles
// Each tile is identified by its grid coordinates

export interface TileCoord {
  x: number;
  y: number;
}

export interface ClaimedTile {
  x: number;
  y: number;
  claimedAt: string;
  structure?: Structure;
}

// ===== STRUCTURES =====
export type StructureType =
  | "shelter"    // basic creature housing
  | "garden"     // produces food over time
  | "fountain"   // water source, boosts creature happiness
  | "playground" // creatures gain XP here
  | "beacon"     // increases claim radius (future)
  | "fence";     // decorative boundary

export interface Structure {
  type: StructureType;
  level: number;
  placedAt: string;
}

export const STRUCTURE_INFO: Record<StructureType, { name: string; emoji: string; description: string; cost: number }> = {
  shelter: { name: "Shelter", emoji: "🏠", description: "Houses for your creatures", cost: 50 },
  garden: { name: "Garden", emoji: "🌱", description: "Grows food over time", cost: 30 },
  fountain: { name: "Fountain", emoji: "⛲", description: "Boosts creature happiness", cost: 40 },
  playground: { name: "Playground", emoji: "🎪", description: "Creatures gain XP here", cost: 60 },
  beacon: { name: "Beacon", emoji: "🗼", description: "Increases your claim radius", cost: 100 },
  fence: { name: "Fence", emoji: "🏗️", description: "Mark your territory boundary", cost: 10 },
};

// ===== CREATURES (placeholder) =====
export interface Creature {
  id: string;
  name: string;
  emoji: string; // placeholder visual
  level: number;
  xp: number;
  happiness: number; // 0-100
  hunger: number; // 0-100 (100 = full)
  createdAt: string;
}

export const STARTER_CREATURES = [
  { name: "Sprout", emoji: "🌿", description: "A tiny plant creature. Loves gardens." },
  { name: "Ember", emoji: "🔥", description: "A small fire spirit. Energetic and fast." },
  { name: "Droplet", emoji: "💧", description: "A water blob. Calm and resilient." },
  { name: "Pebble", emoji: "🪨", description: "A rock critter. Tough and steady." },
];

// ===== PLAYER =====
export interface PlayerProfile {
  id: string;
  displayName: string;
  homeLocation: { lat: number; lng: number } | null;
  currentLocation: { lat: number; lng: number } | null; // for admin teleport
  adminMode: boolean;
  level: number;
  totalXp: number;
  coins: number;
  onboardingComplete: boolean;
  starterCreature: string | null; // emoji of chosen starter
  createdAt: string;
}

// ===== GAME STATE =====
export interface GameState {
  tiles: ClaimedTile[];
  creatures: Creature[];
  totalTilesClaimed: number;
}

// ===== CONSTANTS =====
export const TILE_SIZE_DEGREES = 0.0005; // ~50m at UK latitudes
export const CLAIM_RADIUS_TILES = 1; // can claim tiles within 1 tile of current position
export const ADMIN_CLAIM_RADIUS = 50; // admin can claim from far away
export const XP_PER_TILE = 25;
export const XP_PER_LEVEL = 500;
export const COINS_PER_TILE = 15;
export const CREATURE_XP_PER_LEVEL = 100;
