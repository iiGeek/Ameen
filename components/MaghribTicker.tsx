"use client";

import { useEffect, useState } from "react";

import { useLocale } from "@/components/LocaleProvider";
import { cityName, type City } from "@/lib/cities";
import { formatDuration } from "@/lib/i18n";
import { maghribNowCities, nextSunset } from "@/lib/sun";

type State = { now: City[]; next: { city: City; at: Date } | null; at: number };

export function useMaghrib(at?: number): State | null {
  const [state, setState] = useState<State | null>(null);
  useEffect(() => {
    const tick = () => {
      const d = new Date(at ?? Date.now());
      setState({ now: maghribNowCities(d, 40), next: nextSunset(d), at: d.getTime() });
    };
    tick();
    const id = setInterval(tick, at == null ? 30000 : 1000000);
    return () => clearInterval(id);
  }, [at]);
  return state;
}

export function MaghribTicker({ state, onPaper = false }: { state: State | null; onPaper?: boolean }) {
  const { t, locale } = useLocale();
  if (!state) return <div className={`h-6 w-48 rounded-full ${onPaper ? "skeleton" : "skeleton-night"}`} />;
  const names = state.now.slice(0, 3).map((c) => cityName(c, locale)).filter(Boolean) as string[];
  const sep = locale === "ar" ? "، " : ", ";
  const tone = onPaper ? "text-muted-paper" : "text-ink-2";
  const strong = onPaper ? "text-ink-paper" : "text-ink";
  return (
    <p className={`flex items-center gap-2 text-[0.88rem] ${tone}`}>
      <span className="h-2 w-2 shrink-0 rounded-full bg-saffron" aria-hidden="true" />
      {names.length ? (
        <span className="truncate">
          {t.home.maghribNow} <span className={strong}><bdi>{names.join(sep)}</bdi></span>
        </span>
      ) : state.next ? (
        <span className="truncate">
          {t.home.maghribSoon} <span className={strong}><bdi>{cityName(state.next.city, locale)}</bdi></span>
          <span> · {formatDuration(state.next.at.getTime() - state.at, locale)}</span>
        </span>
      ) : null}
    </p>
  );
}
