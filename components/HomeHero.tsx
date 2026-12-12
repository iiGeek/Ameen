"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { CountUp } from "@/components/CountUp";
import { useLocale } from "@/components/LocaleProvider";
import { Sheet } from "@/components/Sheet";
import { MaghribSky } from "@/components/sky/MaghribSky";
import { cityName } from "@/lib/cities";
import { getGeo } from "@/lib/geo";
import { fill, formatDuration } from "@/lib/i18n";
import { maghribNowCities, maghribPhase } from "@/lib/sun";
import { rpc } from "@/lib/supabase";
import type { Geo, Pulse } from "@/lib/types";

export function HomeHero({ ramadan }: { ramadan: boolean }) {
  const { t, locale } = useLocale();
  const [pulse, setPulse] = useState<Pulse | null>(null);
  const [failed, setFailed] = useState(false);
  const [step, setStep] = useState(0);
  const [base] = useState(() => Date.now());
  const [geo, setGeo] = useState<Geo | null>(null);
  const [onboard, setOnboard] = useState(false);

  useEffect(() => {
    let alive = true;
    const load = () =>
      rpc<Pulse>("get_pulse", {})
        .then((p) => alive && setPulse(p))
        .catch(() => alive && setFailed(true));
    load();
    const id = setInterval(load, 60000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  useEffect(() => {
    getGeo().then(setGeo);
    const id = window.setTimeout(() => {
      try {
        if (!localStorage.getItem("ameen.onboarded")) setOnboard(true);
      } catch {
        /* storage blocked */
      }
    }, 1400);
    return () => window.clearTimeout(id);
  }, []);

  const when = step === 0 ? null : base + step * 15 * 60 * 1000;
  const title = (ramadan ? t.home.titleRamadan : t.home.title).split("\n");
  const sub = ramadan ? t.home.subRamadan : t.home.sub;
  const phase = geo?.lat != null && geo.lng != null ? maghribPhase(geo.lat, geo.lng) : null;
  const phaseText = !phase
    ? null
    : phase.phase === "now"
      ? t.home.phaseNow
      : phase.phase === "after"
        ? t.home.phaseAfter
        : fill(phase.phase === "soon" ? t.home.phaseSoon : t.home.phaseBefore, { time: formatDuration(phase.until, locale) });

  const scrubDate = when ? new Date(when) : null;
  const scrubNames = scrubDate ? maghribNowCities(scrubDate, 3).map((c) => cityName(c, locale)).filter(Boolean) : [];
  const clock = scrubDate
    ? new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-US", { hour: "numeric", minute: "2-digit" }).format(scrubDate)
    : t.home.scrubNow;

  const closeOnboard = () => {
    try {
      localStorage.setItem("ameen.onboarded", "1");
    } catch {
      /* ignore */
    }
    setOnboard(false);
  };

  return (
    <section className="relative h-[calc(100svh-4.5rem)] md:h-[calc(100svh-5rem)]">
      <MaghribSky when={when} ariaLabel={t.sky.aria} className="absolute inset-0 h-full w-full" />
      <div className="relative z-10 flex h-full flex-col px-5 pt-6 pb-24 md:px-14 md:pt-14 md:pb-8">
        <div className="max-w-xl">
          {phaseText && <p className="mt-3 max-w-md text-[0.98rem] text-ink">{phaseText}</p>}
          <h1 className="display mt-3 text-[2.35rem] text-ink md:text-[3.5rem]">
            <span className="block">{title[0]}</span>
            <span className="block">{title[1]}</span>
          </h1>
          <p className="mt-4 max-w-md text-[1.05rem] leading-relaxed text-ink-2 md:text-[1.15rem]">{sub}</p>
        </div>

        <div className="mt-auto max-w-xl">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/pray" className="btn-sun inline-flex h-14 items-center justify-center rounded-full px-7 text-[1.02rem]">{t.home.pray}</Link>
            <Link href="/ask" className="btn-ghost inline-flex h-14 items-center justify-center rounded-full px-7 text-[1.02rem]">{t.home.ask}</Link>
          </div>
          <dl className="mt-6 flex gap-8" aria-live="polite">
            {[
              { v: pulse?.prayers_today, l: t.home.statPrayers },
              { v: pulse?.countries_today, l: t.home.statCountries },
              { v: pulse ? Math.max(pulse.waiting, 0) : undefined, l: t.home.statWaiting },
            ].map((s) => (
              <div key={s.l} className="min-w-0">
                <dt className="sr-only">{s.l}</dt>
                <dd className="display text-[1.7rem] leading-none text-ink">
                  {s.v !== undefined ? <CountUp value={s.v} locale={locale} /> : failed ? "—" : <span className="skeleton-night inline-block h-7 w-8 rounded align-middle" />}
                </dd>
                <p aria-hidden="true" className="mt-1 max-w-[8rem] text-[0.75rem] leading-snug text-ink-2">{s.l}</p>
              </div>
            ))}
          </dl>
          <div className="mt-6 max-w-md">
            <div className="flex items-center justify-between gap-3 text-[0.8rem] text-ink-2">
              <label htmlFor="wave">{t.home.scrub}</label>
              {step > 0 && (
                <button type="button" onClick={() => setStep(0)} className="text-gold">{t.home.scrubNow}</button>
              )}
            </div>
            <input
              id="wave"
              className="scrubber"
              type="range"
              min={0}
              max={96}
              step={1}
              value={step}
              aria-valuemin={0}
              aria-valuemax={96}
              aria-valuenow={step}
              aria-valuetext={clock}
              onChange={(e) => setStep(Number(e.target.value))}
            />
            <p className="truncate text-[0.8rem] text-ink-2">
              <bdi>{clock}</bdi>
              {scrubNames.length > 0 && <span> · <bdi>{scrubNames.join(locale === "ar" ? "، " : ", ")}</bdi></span>}
            </p>
          </div>
        </div>
      </div>

      <Sheet open={onboard} onClose={closeOnboard} title={t.home.onboardTitle}>
        <p className={locale === "ar" ? "font-arabic text-[1.35rem] leading-[1.9] text-[#8a4e12]" : "text-[1.02rem] leading-relaxed text-muted-paper"}>{t.home.onboardBody}</p>
        <Link href="/pray" onClick={closeOnboard} className="btn-sun mt-6 flex h-14 items-center justify-center rounded-full text-[1.02rem]">{t.home.onboardCta}</Link>
      </Sheet>
    </section>
  );
}
