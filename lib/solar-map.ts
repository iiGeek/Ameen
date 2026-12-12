export const RAD = Math.PI / 180;
export const HORIZON = Math.sin(-0.833 * RAD);
export const wrap = (n: number) => n - Math.floor(n);
export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

export function project(lat: number, lng: number) {
  return {
    x: wrap(lng / 360 + 0.5),
    y: 0.5 - Math.asinh(Math.tan(clamp(lat, -85.05112878, 85.05112878) * RAD)) / (2 * Math.PI),
  };
}

export function latitude(y: number) {
  return Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) / RAD;
}

// The positive hour angle is the evening branch. No crossing in polar day/night.
export function sunsetLongitude(lat: number, sun: { lat: number; lng: number }) {
  const phi = lat * RAD,
    dec = sun.lat * RAD;
  const cosH = (HORIZON - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec));
  return Math.abs(cosH) > 1 ? null : sun.lng + Math.acos(cosH) / RAD;
}

// Trace the evening half of the solar horizon from north to south. Sampling
// by angle keeps both turning points fixed even when the map moves by a pixel.
// x is east of the subsolar meridian, unwrapped. Leave polar y outside the
// viewport so the canvas clips the arc instead of flattening it along the edge.
export function sunsetArc(declination: number, steps = 1024) {
  const sin = Math.sin(declination * RAD), cos = Math.cos(declination * RAD);
  const radius = Math.sqrt(1 - HORIZON ** 2);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const angle = Math.PI * i / steps;
    const north = radius * Math.cos(angle);
    const east = radius * Math.sin(angle);
    const z = HORIZON * sin + north * cos;
    return {
      x: Math.atan2(east, HORIZON * cos - north * sin) / (2 * Math.PI),
      y: 0.5 - Math.atanh(clamp(z, -0.999999, 0.999999)) / (2 * Math.PI),
    };
  });
}

/** Latitude and longitude (degrees) of the point where the sun is directly overhead. */
export function subsolarPoint(date: Date): { lat: number; lng: number } {
  const d = (date.getTime() - Date.UTC(2000, 0, 1, 12)) / 86400000;
  const g = (357.529 + 0.98560028 * d) * RAD;
  const q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
  const e = (23.439 - 0.00000036 * d) * RAD;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / RAD;
  const dec = Math.asin(Math.sin(e) * Math.sin(L)) / RAD;
  const gmst = (18.697374558 + 24.06570982441908 * d) % 24;
  let lng = ra - gmst * 15;
  lng = ((((lng + 180) % 360) + 360) % 360) - 180;
  return { lat: dec, lng };
}
