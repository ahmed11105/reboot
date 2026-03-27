import { TileCoord, TILE_SIZE_DEGREES, CLAIM_RADIUS_TILES, ADMIN_CLAIM_RADIUS } from "@/types";

/**
 * Convert a lat/lng to the tile coordinate it falls in.
 */
export function latLngToTile(lat: number, lng: number): TileCoord {
  return {
    x: Math.floor(lng / TILE_SIZE_DEGREES),
    y: Math.floor(lat / TILE_SIZE_DEGREES),
  };
}

/**
 * Get the center lat/lng of a tile.
 */
export function tileCenterLatLng(tile: TileCoord): { lat: number; lng: number } {
  return {
    lat: (tile.y + 0.5) * TILE_SIZE_DEGREES,
    lng: (tile.x + 0.5) * TILE_SIZE_DEGREES,
  };
}

/**
 * Get the bounds of a tile as [southWest, northEast] for Leaflet.
 */
export function tileBounds(tile: TileCoord): [[number, number], [number, number]] {
  const south = tile.y * TILE_SIZE_DEGREES;
  const west = tile.x * TILE_SIZE_DEGREES;
  const north = (tile.y + 1) * TILE_SIZE_DEGREES;
  const east = (tile.x + 1) * TILE_SIZE_DEGREES;
  return [[south, west], [north, east]];
}

/**
 * Check if a tile is within claiming range of a position.
 */
export function canClaimTile(
  playerLat: number,
  playerLng: number,
  tile: TileCoord,
  isAdmin: boolean
): boolean {
  const playerTile = latLngToTile(playerLat, playerLng);
  const dx = Math.abs(playerTile.x - tile.x);
  const dy = Math.abs(playerTile.y - tile.y);
  const radius = isAdmin ? ADMIN_CLAIM_RADIUS : CLAIM_RADIUS_TILES;
  return dx <= radius && dy <= radius;
}

/**
 * Get all tile coordinates visible in a map bounds.
 */
export function getVisibleTiles(
  southWest: { lat: number; lng: number },
  northEast: { lat: number; lng: number }
): TileCoord[] {
  const minX = Math.floor(southWest.lng / TILE_SIZE_DEGREES);
  const maxX = Math.floor(northEast.lng / TILE_SIZE_DEGREES);
  const minY = Math.floor(southWest.lat / TILE_SIZE_DEGREES);
  const maxY = Math.floor(northEast.lat / TILE_SIZE_DEGREES);

  const tiles: TileCoord[] = [];
  // Limit to 2000 tiles to prevent performance issues
  const totalTiles = (maxX - minX + 1) * (maxY - minY + 1);
  if (totalTiles > 2000) return tiles;

  for (let x = minX; x <= maxX; x++) {
    for (let y = minY; y <= maxY; y++) {
      tiles.push({ x, y });
    }
  }
  return tiles;
}

/**
 * Create a unique key for a tile (for lookups).
 */
export function tileKey(tile: TileCoord): string {
  return `${tile.x},${tile.y}`;
}

/**
 * Get neighboring tiles (for territory expansion).
 */
export function getNeighbors(tile: TileCoord): TileCoord[] {
  return [
    { x: tile.x - 1, y: tile.y },
    { x: tile.x + 1, y: tile.y },
    { x: tile.x, y: tile.y - 1 },
    { x: tile.x, y: tile.y + 1 },
  ];
}
