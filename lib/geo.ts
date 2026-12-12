import { cityById, nearestCity, type City } from "@/lib/cities";
import type { Geo } from "@/lib/types";

const KEY = "ameen.geo";
let pending: Promise<Geo> | null = null;

/** Rough location from the request's IP (via our own /api/geo). Used when approximate location is sufficient. */
export function getGeo(): Promise<Geo> {
  if (pending) return pending;
  pending = (async () => {
    try {
      const cached = sessionStorage.getItem(KEY);
      if (cached) return JSON.parse(cached) as Geo;
    } catch {
      /* ignore */
    }
    try {
      const res = await fetch("/api/geo", { cache: "no-store", signal: AbortSignal.timeout(2500) });
      if (!res.ok) throw new Error("Location unavailable");
      const geo = (await res.json()) as Geo;
      try {
        sessionStorage.setItem(KEY, JSON.stringify(geo));
      } catch {
        /* ignore */
      }
      return geo;
    } catch {
      return { lat: null, lng: null, country: null, cityId: null };
    }
  })();
  return pending;
}

let cityDetection: Promise<City | null> | null = null;

/** Device coordinates are only used here, to pick a supported city on the client. */
function cityFromDevice(): Promise<City | null> {
  if (!window.isSecureContext || !navigator.geolocation) return Promise.resolve(null);
  return new Promise((resolve) => {
    const finish = (city: City | null) => {
      clearTimeout(deadline);
      resolve(city);
    };
    // A permission prompt can outlast the browser's position timeout.
    const deadline = window.setTimeout(() => finish(null), 8000);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => finish(nearestCity(coords.latitude, coords.longitude)),
      () => finish(null),
      { enableHighAccuracy: false, maximumAge: 300_000, timeout: 5000 },
    );
  });
}

export function detectSunsetCity(): Promise<City | null> {
  cityDetection ??= getGeo()
    .then(async (geo) => {
      return cityById(geo.cityId) ??
        (geo.lat !== null && geo.lng !== null ? nearestCity(geo.lat, geo.lng) : null) ??
        await cityFromDevice();
    })
    .catch(() => null);
  return cityDetection;
}

export async function retrySunsetCity(): Promise<City | null> {
  const city = await cityFromDevice().catch(() => null);
  if (city) cityDetection = Promise.resolve(city);
  return city;
}
