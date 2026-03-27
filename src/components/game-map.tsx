"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { MapContainer, TileLayer, Rectangle, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { TileCoord, ClaimedTile, STRUCTURE_INFO } from "@/types";
import {
  getProfile, getClaimedTilesMap, claimTile, isTileClaimed, getGameState,
} from "@/lib/store";
import { latLngToTile, tileBounds, getVisibleTiles, tileKey, canClaimTile } from "@/lib/tiles";
import { getCurrentPosition } from "@/lib/gps";
import "leaflet/dist/leaflet.css";

// Fix leaflet default icon issue
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

interface GameMapProps {
  onTileClaimed?: (result: { xpGained: number; coinsGained: number }) => void;
}

function MapController({ onTileClaimed }: GameMapProps) {
  const map = useMap();
  const [claimed, setClaimed] = useState<Map<string, ClaimedTile>>(new Map());
  const [visibleTiles, setVisibleTiles] = useState<TileCoord[]>([]);
  const [playerPos, setPlayerPos] = useState<{ lat: number; lng: number } | null>(null);
  const [playerTile, setPlayerTile] = useState<TileCoord | null>(null);

  const refreshClaimed = useCallback(() => {
    setClaimed(getClaimedTilesMap());
  }, []);

  // Update visible tiles when map moves
  const updateVisibleTiles = useCallback(() => {
    const bounds = map.getBounds();
    const sw = { lat: bounds.getSouth(), lng: bounds.getWest() };
    const ne = { lat: bounds.getNorth(), lng: bounds.getEast() };
    const zoom = map.getZoom();
    // Only show grid at zoom >= 16
    if (zoom >= 16) {
      setVisibleTiles(getVisibleTiles(sw, ne));
    } else {
      setVisibleTiles([]);
    }
  }, [map]);

  useMapEvents({
    moveend: updateVisibleTiles,
    zoomend: updateVisibleTiles,
  });

  // Get player position
  useEffect(() => {
    refreshClaimed();

    const profile = getProfile();

    // Admin teleport override
    if (profile.adminMode && profile.currentLocation) {
      setPlayerPos(profile.currentLocation);
      setPlayerTile(latLngToTile(profile.currentLocation.lat, profile.currentLocation.lng));
      map.setView([profile.currentLocation.lat, profile.currentLocation.lng], 17);
      setTimeout(updateVisibleTiles, 100);
      return;
    }

    // Real GPS
    getCurrentPosition()
      .then((pos) => {
        setPlayerPos({ lat: pos.lat, lng: pos.lng });
        setPlayerTile(latLngToTile(pos.lat, pos.lng));
        map.setView([pos.lat, pos.lng], 17);
        setTimeout(updateVisibleTiles, 100);
      })
      .catch(() => {
        // Default to London if GPS fails
        const fallback = { lat: 51.505, lng: -0.09 };
        setPlayerPos(fallback);
        setPlayerTile(latLngToTile(fallback.lat, fallback.lng));
        map.setView([fallback.lat, fallback.lng], 17);
        setTimeout(updateVisibleTiles, 100);
      });
  }, [map, updateVisibleTiles, refreshClaimed]);

  // Refresh claimed tiles periodically
  useEffect(() => {
    const interval = setInterval(refreshClaimed, 2000);
    return () => clearInterval(interval);
  }, [refreshClaimed]);

  function handleTileClick(tile: TileCoord) {
    if (!playerPos) return;
    const profile = getProfile();

    if (isTileClaimed(tile)) return;

    if (!canClaimTile(playerPos.lat, playerPos.lng, tile, profile.adminMode)) return;

    const result = claimTile(tile);
    if (result.success) {
      refreshClaimed();
      onTileClaimed?.(result);
    }
  }

  const profile = getProfile();

  return (
    <>
      {/* Claimed tiles */}
      {Array.from(claimed.values()).map((tile) => {
        const bounds = tileBounds(tile);
        const hasStructure = !!tile.structure;
        return (
          <Rectangle
            key={tileKey(tile)}
            bounds={bounds}
            pathOptions={{
              color: hasStructure ? "#f59e0b" : "#10b981",
              fillColor: hasStructure ? "#f59e0b" : "#10b981",
              fillOpacity: hasStructure ? 0.4 : 0.25,
              weight: 1,
            }}
          >
            {hasStructure && (
              <Popup>
                <div className="text-center">
                  <span className="text-xl">{STRUCTURE_INFO[tile.structure!.type].emoji}</span>
                  <p className="text-xs font-bold mt-1">{STRUCTURE_INFO[tile.structure!.type].name}</p>
                  <p className="text-xs text-gray-500">Level {tile.structure!.level}</p>
                </div>
              </Popup>
            )}
          </Rectangle>
        );
      })}

      {/* Unclaimed visible tiles (grid overlay) */}
      {visibleTiles
        .filter((t) => !claimed.has(tileKey(t)))
        .map((tile) => {
          const bounds = tileBounds(tile);
          const inRange = playerPos
            ? canClaimTile(playerPos.lat, playerPos.lng, tile, profile.adminMode)
            : false;
          return (
            <Rectangle
              key={`grid-${tileKey(tile)}`}
              bounds={bounds}
              pathOptions={{
                color: inRange ? "#6366f1" : "#374151",
                fillColor: inRange ? "#6366f1" : "transparent",
                fillOpacity: inRange ? 0.1 : 0,
                weight: inRange ? 1.5 : 0.5,
                dashArray: inRange ? undefined : "3",
              }}
              eventHandlers={{
                click: () => inRange && handleTileClick(tile),
              }}
            />
          );
        })}

      {/* Player marker */}
      {playerPos && (
        <Marker position={[playerPos.lat, playerPos.lng]}>
          <Popup>
            <p className="text-xs font-bold">You are here</p>
            {profile.adminMode && <p className="text-xs text-orange-500">Admin mode</p>}
          </Popup>
        </Marker>
      )}

      {/* Creature markers on structures */}
      {getGameState().creatures.map((creature, i) => {
        // Place creatures on random claimed tiles
        const tiles = getGameState().tiles;
        if (tiles.length === 0) return null;
        const tile = tiles[i % tiles.length];
        const center = {
          lat: (tile.y + 0.5) * 0.0005,
          lng: (tile.x + 0.5) * 0.0005,
        };
        const icon = L.divIcon({
          html: `<div style="font-size:20px;text-align:center;line-height:1">${creature.emoji}</div>`,
          className: "creature-marker",
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });
        return (
          <Marker key={creature.id} position={[center.lat, center.lng]} icon={icon}>
            <Popup>
              <div className="text-center">
                <span className="text-2xl">{creature.emoji}</span>
                <p className="text-xs font-bold">{creature.name}</p>
                <p className="text-xs text-gray-500">Lv {creature.level}</p>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </>
  );
}

export function GameMap({ onTileClaimed }: GameMapProps) {
  return (
    <MapContainer
      center={[51.505, -0.09]}
      zoom={17}
      className="h-full w-full"
      zoomControl={false}
      attributionControl={false}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      />
      <MapController onTileClaimed={onTileClaimed} />
    </MapContainer>
  );
}
