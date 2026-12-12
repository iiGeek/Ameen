"use client";

import { useState } from "react";

import { useLocale } from "@/components/LocaleProvider";
import { VerseBlock } from "@/components/VerseBlock";
import { cityById, cityName } from "@/lib/cities";
import { countryName, plural } from "@/lib/i18n";
import type { QueueDua } from "@/lib/types";

export function placeOf(d: Pick<QueueDua, "city_id" | "country">, locale: "ar" | "en"): string | null {
  return cityName(cityById(d.city_id), locale) ?? countryName(d.country, locale);
}

export function DuaCard({ dua, showVerse = true }: { dua: QueueDua; showVerse?: boolean }) {
  const { t, locale } = useLocale();
  const place = placeOf(dua, locale);
  const name = dua.is_general ? t.card.general : dua.display_name || t.card.stranger;
  const body = dua.is_general && locale === "en" && dua.body_alt ? dua.body_alt : dua.body;
  const bodyLang = dua.is_general && locale === "en" && dua.body_alt ? "en" : dua.lang;
  const [open, setOpen] = useState(false);
  const first = dua.prayer_count === 0 && !dua.is_general;

  return (
    <article className="paper relative overflow-hidden rounded-[28px] p-6 md:p-8">
      <div className="absolute inset-x-0 top-0 h-1 bg-saffron" aria-hidden="true" />
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[0.85rem]">
        <span className="font-medium text-ink-paper"><bdi>{name}</bdi></span>
        {place && <span className="muted">{t.card.from} <bdi>{place}</bdi></span>}
        <span className="ms-auto rounded-full bg-paper-2 px-3 py-1 text-[0.78rem] text-muted-paper">{t.cat[dua.category]}</span>
      </header>
      <p lang={bodyLang} dir="auto" className="dua-text mt-5 text-ink-paper">{body}</p>
      <p className={`mt-4 text-[0.85rem] ${first ? "font-medium text-[#8a4e12]" : "muted"}`}>
        {plural(t.card.prayers, dua.prayer_count, locale)}
      </p>
      {showVerse && (
        <div className="mt-5">
          <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="text-[0.88rem] font-medium text-[#8a4e12]">
            {t.card.quran}
          </button>
          {open && (
            <div className="mt-3">
              <VerseBlock category={dua.category} compact />
            </div>
          )}
        </div>
      )}
    </article>
  );
}
