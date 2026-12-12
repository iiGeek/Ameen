import * as SunCalc from "suncalc";

import { CITIES, type City } from "@/lib/cities";

export { subsolarPoint } from "@/lib/solar-map";

export function sunsetAt(city: { lat: number; lng: number }, date: Date): Date | null {
  const t = SunCalc.getTimes(date, city.lat, city.lng).sunset;
  return t && !Number.isNaN(t.getTime()) ? t : null;
}

/** True from five minutes before sunset until forty minutes after it. */
export function isMaghribNow(lat: number, lng: number, now = new Date()): boolean {
  for (const offset of [-1, 0, 1]) {
    const day = new Date(now.getTime() + offset * 86400000);
    const s = sunsetAt({ lat, lng }, day);
    if (!s) continue;
    const diff = now.getTime() - s.getTime();
    if (diff >= -5 * 60000 && diff <= 40 * 60000) return true;
  }
  return false;
}

export function maghribNowCities(now = new Date(), limit = 8): City[] {
  return CITIES.filter((c) => isMaghribNow(c.lat, c.lng, now)).slice(0, limit);
}

/** The city whose sunset comes next, and when. */
export function nextSunset(now = new Date()): { city: City; at: Date } | null {
  return upcomingSunsets(now, 1)[0] ?? null;
}

/** Cities in the order the sunset will reach them. */
export function upcomingSunsets(now = new Date(), limit = 6): { city: City; at: Date }[] {
  const out: { city: City; at: Date }[] = [];
  for (const c of CITIES) {
    for (const offset of [0, 1]) {
      const s = sunsetAt(c, new Date(now.getTime() + offset * 86400000));
      if (s && s.getTime() > now.getTime() + 30000) {
        out.push({ city: c, at: s });
        break;
      }
    }
  }
  out.sort((a, b) => a.at.getTime() - b.at.getTime());
  return out.slice(0, limit);
}

export type MaghribPhase = "before" | "soon" | "now" | "after";

/** Where the user sits relative to their own sunset. */
export function maghribPhase(lat: number, lng: number, now = new Date()): { phase: MaghribPhase; until: number } {
  let best: { at: number; diff: number } | null = null;
  for (const offset of [-1, 0, 1]) {
    const s = sunsetAt({ lat, lng }, new Date(now.getTime() + offset * 86400000));
    if (!s) continue;
    const diff = s.getTime() - now.getTime();
    if (!best || Math.abs(diff) < Math.abs(best.diff)) best = { at: s.getTime(), diff };
  }
  if (!best) return { phase: "after", until: 0 };
  const { diff, at } = best;
  if (diff >= -40 * 60000 && diff <= 5 * 60000) return { phase: "now", until: at + 40 * 60000 - now.getTime() };
  if (diff > 0 && diff <= 60 * 60000) return { phase: "soon", until: diff };
  if (diff > 0) return { phase: "before", until: diff };
  return { phase: "after", until: 0 };
}

export type HorizonSlot = { city: City; x: number; lit: boolean };

/** A few cities spread along the horizon, nearest sunsets closest to the sun. */
export function horizonSlots(now: Date, sunX = 0.62, spanMs = 4 * 3600000): HorizonSlot[] {
  const scored: { city: City; dist: number; lit: boolean }[] = [];
  for (const city of CITIES) {
    let best: number | null = null;
    for (const offset of [-1, 0, 1]) {
      const s = sunsetAt(city, new Date(now.getTime() + offset * 86400000));
      if (!s) continue;
      const t = s.getTime();
      if (best == null || Math.abs(t - now.getTime()) < Math.abs(best - now.getTime())) best = t;
    }
    if (best == null) continue;
    const dist = best - now.getTime();
    if (Math.abs(dist) > spanMs) continue;
    scored.push({ city, dist, lit: dist >= -5 * 60000 && dist <= 40 * 60000 });
  }
  scored.sort((a, b) => Math.abs(a.dist) - Math.abs(b.dist));
  const chosen = scored.slice(0, 4).sort((a, b) => a.dist - b.dist);
  const n = chosen.length;
  return chosen.map((s, i) => ({
    city: s.city,
    lit: s.lit,
    x: n === 1 ? sunX : 0.18 + (i / (n - 1)) * 0.64,
  }));
}

/** Where a city sits on the horizon for a lantern to fly to. */
export function horizonX(city: { lat: number; lng: number }, now: Date, sunX = 0.62, spanMs = 4 * 3600000): number {
  let best: number | null = null;
  for (const offset of [-1, 0, 1]) {
    const s = sunsetAt(city, new Date(now.getTime() + offset * 86400000));
    if (!s) continue;
    const t = s.getTime();
    if (best == null || Math.abs(t - now.getTime()) < Math.abs(best - now.getTime())) best = t;
  }
  if (best == null) return sunX;
  return Math.min(0.88, Math.max(0.12, sunX + ((best - now.getTime()) / spanMs) * 0.32));
}

/** Umm al-Qura month 9. `force` is the judge preview `?ramadan=1`. */
export function isRamadan(date = new Date(), force = false): boolean {
  if (force) return true;
  try {
    const month = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { month: "numeric" }).format(date);
    return parseInt(month, 10) === 9;
  } catch {
    return false;
  }
}
