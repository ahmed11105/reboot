"use client";

export interface GpsPosition {
  lat: number;
  lng: number;
  accuracy: number;
  timestamp: number;
}

export function isGpsAvailable(): boolean {
  return typeof window !== "undefined" && "geolocation" in navigator;
}

export function getCurrentPosition(): Promise<GpsPosition> {
  return new Promise((resolve, reject) => {
    if (!isGpsAvailable()) {
      reject(new Error("Geolocation not available"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          timestamp: pos.timestamp,
        });
      },
      (err) => {
        reject(new Error(`GPS error: ${err.message}`));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000,
      }
    );
  });
}

/**
 * Calculate distance between two points in meters using Haversine formula.
 */
export function distanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000; // Earth's radius in meters
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Verify that the user is at least `minDistance` meters from their home location.
 */
export async function verifyOutdoor(
  homeLat: number,
  homeLng: number,
  minDistance: number
): Promise<{ verified: boolean; distance: number; position: GpsPosition }> {
  const pos = await getCurrentPosition();
  const dist = distanceMeters(homeLat, homeLng, pos.lat, pos.lng);
  return {
    verified: dist >= minDistance,
    distance: Math.round(dist),
    position: pos,
  };
}
