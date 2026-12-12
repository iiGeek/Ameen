"use client";

import { useEffect, useState } from "react";

import { useLocale } from "@/components/LocaleProvider";
import { cityName } from "@/lib/cities";
import { formatDuration } from "@/lib/i18n";
import { upcomingSunsets } from "@/lib/sun";

export function SunsetRail() {
  const { t, locale } = useLocale();
  const [rows, setRows] = useState<ReturnType<typeof upcomingSunsets>>([]);

  useEffect(() => {
    const tick = () => setRows(upcomingSunsets(new Date(), 7));
    tick();
    const id = setInterval(tick, 60000);
    return () => clearInterval(id);
  }, []);

  if (!rows.length) return null;
  return (
    <section className="mx-auto mt-16 w-full min-w-0 max-w-6xl overflow-x-clip px-5 md:mt-24 md:px-8">
      <h2 className="text-[0.95rem] text-gold">{t.home.pathTitle}</h2>
      <ol className="no-scrollbar mt-4 flex w-full min-w-0 gap-3 overflow-x-auto pb-2">
        {rows.map((row, i) => (
          <li key={row.city.id} className="paper min-w-[9.5rem] shrink-0 rounded-2xl px-4 py-3">
            <p className="text-[0.72rem] text-[#8a4e12] tabular-nums">{formatDuration(row.at.getTime() - Date.now(), locale)}</p>
            <p className="mt-1 text-[1.02rem] text-ink-paper"><bdi>{cityName(row.city, locale)}</bdi></p>
            <span className="sr-only">{i + 1}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
