import raw from "@/data/cities.json";
import type { Locale } from "@/lib/i18n";

export type City = { id: string; ar: string; en: string; country: string; lat: number; lng: number };

export const CITIES: City[] = (raw as [string, string, string, string, number, number][]).map(
  ([id, ar, en, country, lat, lng]) => ({ id, ar, en, country, lat, lng }),
);

const byId = new Map(CITIES.map((c) => [c.id, c]));

export function cityById(id: string | null | undefined): City | null {
  return id ? (byId.get(id) ?? null) : null;
}

export function cityName(city: City | null, locale: Locale): string | null {
  if (!city) return null;
  return locale === "ar" ? city.ar : city.en;
}

const R = 6371;
export function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const toRad = Math.PI / 180;
  const dLat = (bLat - aLat) * toRad;
  const dLng = (bLng - aLng) * toRad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(aLat * toRad) * Math.cos(bLat * toRad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Nearest known city within maxKm, used to show a localized place name. */
export function nearestCity(lat: number, lng: number, maxKm = 250): City | null {
  let best: City | null = null;
  let bestD = Infinity;
  for (const c of CITIES) {
    const d = distanceKm(lat, lng, c.lat, c.lng);
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return bestD <= maxKm ? best : null;
}
