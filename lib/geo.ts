import type { Geo } from "@/lib/types";

const KEY = "ameen.geo";
let pending: Promise<Geo> | null = null;

/** Rough location from the request's IP (via our own /api/geo). Never GPS. */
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
      const res = await fetch("/api/geo", { cache: "no-store" });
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
