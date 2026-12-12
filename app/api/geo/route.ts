import { nearestCity } from "@/lib/cities";

export const dynamic = "force-dynamic";

/** Rough location from Vercel's IP headers, rounded to half a degree. Never stored here. */
export async function GET(req: Request) {
  const h = req.headers;
  const lat = Number(h.get("x-vercel-ip-latitude"));
  const lng = Number(h.get("x-vercel-ip-longitude"));
  const country = h.get("x-vercel-ip-country");
  const ok = Number.isFinite(lat) && Number.isFinite(lng) && h.has("x-vercel-ip-latitude");
  const round = (v: number) => Math.round(v * 2) / 2;
  const city = ok ? nearestCity(lat, lng) : null;
  return Response.json(
    {
      lat: ok ? round(lat) : null,
      lng: ok ? round(lng) : null,
      country: country && /^[A-Z]{2}$/.test(country) ? country : null,
      cityId: city?.id ?? null,
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}
