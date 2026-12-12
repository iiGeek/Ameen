"use client";

import dynamic from "next/dynamic";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useState } from "react";

import { useLocale } from "@/components/LocaleProvider";
import { useReducedMotion } from "@/components/useReducedMotion";
import { cityById, cityName } from "@/lib/cities";
import { horizonSlots, horizonX } from "@/lib/sun";

const SkyCanvas = dynamic(() => import("./SkyCanvas").then((m) => m.SkyCanvas), { ssr: false });

export type SkyHandle = { sendLantern: (cityId: string | null) => void };

type Flight = { id: number; x: number };

export const MaghribSky = forwardRef<SkyHandle, {
  when?: number | null;
  focusId?: string | null;
  marks?: { city_id?: string | null }[];
  variant?: "hero" | "band";
  ariaLabel: string;
  className?: string;
}>(function MaghribSky({ when = null, focusId = null, marks = [], variant = "hero", ariaLabel, className }, ref) {
  const { locale } = useLocale();
  const reduced = useReducedMotion();
  const sunX = 0.5;
  const horizon = variant === "band" ? 0.42 : 0.58;
  const [tick, setTick] = useState(() => when ?? Date.now());
  const [flights, setFlights] = useState<Flight[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (when != null) {
      setTick(when);
      return;
    }
    const id = window.setInterval(() => setTick(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, [when]);

  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), 40);
    return () => window.clearTimeout(id);
  }, []);

  const slots = useMemo(() => horizonSlots(new Date(tick), sunX), [tick, sunX]);

  useImperativeHandle(ref, () => ({
    sendLantern(cityId) {
      const city = cityById(cityId);
      const x = city ? horizonX(city, new Date(tick), sunX) : sunX;
      setFlights((list) => [...list.slice(-4), { id: Date.now() + Math.random(), x }]);
    },
  }), [sunX, tick]);

  const labelTop = variant === "band" ? "18%" : "40%";

  return (
    <div className={`sky-scene absolute inset-0 overflow-hidden ${className ?? ""}`}>
      <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
        <SkyCanvas sunX={sunX} horizon={horizon} reduced={reduced} />
      </div>
      <ul aria-label={ariaLabel} className="pointer-events-none absolute inset-x-0" style={{ top: labelTop }}>
        {slots.map((slot) => {
          const focused = slot.city.id === focusId;
          return (
            <li
              key={slot.city.id}
              className="absolute -translate-x-1/2 text-center"
              style={{ left: `${slot.x * 100}%` }}
            >
              <span className={`mx-auto block rounded-full ${slot.lit || focused ? "h-2 w-2 bg-gold shadow-[0_0_16px_#e7c27a]" : "h-1.5 w-1.5 bg-white/50"}`} />
              <span className={`mt-1.5 block w-24 text-center text-[0.78rem] leading-tight text-shadow ${slot.lit || focused ? "text-gold" : "text-ink"}`}>
                <bdi>{cityName(slot.city, locale)}</bdi>
              </span>
            </li>
          );
        })}
        {marks.slice(0, 8).map((mark, i) => {
          const city = cityById(mark.city_id);
          const x = city ? horizonX(city, new Date(tick), sunX) : Math.min(0.86, Math.max(0.14, sunX + ((i - 3) * 0.04)));
          return (
            <li key={`${mark.city_id ?? "m"}-${i}`} className="absolute -translate-x-1/2" style={{ left: `${x * 100}%`, top: `${8 + (i % 3) * 10}px` }} aria-hidden="true">
              <span className="block h-1.5 w-1.5 rounded-full bg-gold/80 shadow-[0_0_10px_#e7c27a]" />
            </li>
          );
        })}
      </ul>
      {flights.map((flight) => (
        <span
          key={flight.id}
          className="lantern-flight"
          style={{ left: `${flight.x * 100}%` }}
          onAnimationEnd={() => setFlights((list) => list.filter((item) => item.id !== flight.id))}
        />
      ))}
    </div>
  );
});
