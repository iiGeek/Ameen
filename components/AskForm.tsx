"use client";

import { BookOpen, Circle, CloudRain, Compass, HeartPulse, Loader2, MapPin, Moon, Users, Wheat, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { useLocale } from "@/components/LocaleProvider";
import { useSunsetCity } from "@/components/SunsetCity";
import { Sheet } from "@/components/Sheet";
import { CITIES, cityById, cityName, type City } from "@/lib/cities";
import { getGeo } from "@/lib/geo";
import { VerseBlock } from "@/components/VerseBlock";
import { CATEGORIES, countryName, fill, formatNumber, type Category } from "@/lib/i18n";
import { deviceToken } from "@/lib/identity";
import { hasContact, isBlocked } from "@/lib/moderation";
import { RpcError, rpc, type ErrorCode } from "@/lib/supabase";
import type { Geo } from "@/lib/types";

const MAX = 280;
const ICONS: Record<Category, LucideIcon> = {
  healing: HeartPulse,
  provision: Wheat,
  study: BookOpen,
  family: Users,
  relief: CloudRain,
  mercy: Moon,
  guidance: Compass,
  other: Circle,
};

export function AskForm() {
  const { t, locale } = useLocale();
  const router = useRouter();
  const { city: sunsetCity } = useSunsetCity();
  const [body, setBody] = useState("");
  const [category, setCategory] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [geo, setGeo] = useState<Geo | null>(null);
  const [picked, setPicked] = useState<City | null>(null);
  const [citiesOpen, setCitiesOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<ErrorCode | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    getGeo().then(setGeo);
  }, []);

  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const resize = () => {
      el.style.height = "auto";
      el.style.height = `${Math.max(140, el.scrollHeight + 2)}px`;
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [body]);

  const requestCity = picked ?? sunsetCity;
  const place = requestCity
    ? cityName(requestCity, locale)
    : geo
      ? (cityName(cityById(geo.cityId), locale) ?? countryName(geo.country, locale))
      : null;

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? CITIES.filter((c) => c.ar.includes(query.trim()) || c.en.toLowerCase().includes(q) || c.country.toLowerCase().includes(q))
      : CITIES;
    return list.slice(0, 12);
  }, [query]);

  const len = [...body.trim()].length;
  const ratio = Math.min(1, len / MAX);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const text = body.trim();
    if (!category) return;
    if ([...text].length < 6) return setError("too_short");
    if ([...text].length > MAX) return setError("too_long");
    if (hasContact(text) || hasContact(name)) return setError("contact");
    if (isBlocked(text) || isBlocked(name)) return setError("blocked");
    setError(null);
    setSending(true);
    const city = requestCity;
    try {
      const id = await rpc<string>("ask_dua", {
        p_token: deviceToken(),
        p_body: text,
        p_category: category,
        p_name: name.trim() || null,
        p_lang: /[\u0600-\u06FF]/.test(text) ? "ar" : "en",
        p_city: city?.id ?? geo?.cityId ?? null,
        p_country: city?.country ?? geo?.country ?? null,
        p_lat: city?.lat ?? geo?.lat ?? null,
        p_lng: city?.lng ?? geo?.lng ?? null,
      });
      router.push(`/d/${id}?new=1`);
    } catch (err) {
      setError(err instanceof RpcError ? err.code : "network");
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <fieldset>
        <legend className="mb-3 text-[0.95rem] text-[#f6e2b8]">{t.ask.category}</legend>
        <div className="category-grid">
          {CATEGORIES.map((c) => {
            const Icon = ICONS[c];
            const on = category === c;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={on}
                onClick={() => setCategory(c)}
                className="category-option"
              >
                <Icon size={18} strokeWidth={1.6} />
                {t.cat[c]}
              </button>
            );
          })}
        </div>
      </fieldset>
      {category && <VerseBlock key={category} category={category} night compact />}

      <div className="mt-6">
        <label htmlFor="dua" className="sr-only">{t.ask.title}</label>
        <textarea
          id="dua"
          ref={area}
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            if (error) setError(null);
          }}
          maxLength={MAX + 40}
          dir="auto"
          required
          placeholder={t.ask.placeholder}
          className="block min-h-28 w-full resize-none rounded-2xl border border-white/20 bg-black/30 px-4 py-4 text-[1.15rem] text-[#f7f1e8] placeholder:text-white/45 focus:border-gold"
        />
        <div className="mt-2 flex flex-wrap gap-2 items-center justify-between text-[0.8rem] text-[#f6e2b8]">
          <span>{t.ask.rules}</span>
          <span className="inline-flex items-center gap-2 tabular-nums">
            <svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden="true">
              <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
              <circle
                cx="10"
                cy="10"
                r="7"
                fill="none"
                stroke={ratio > 0.9 ? "#c85a3e" : "#8a4e12"}
                strokeWidth="2"
                strokeDasharray={`${ratio * 44} 44`}
                strokeLinecap="round"
                transform="rotate(-90 10 10)"
              />
            </svg>
            {fill(t.ask.count, { n: formatNumber(len, locale) })}
          </span>
        </div>
      </div>

      <div className="mt-6">
        <label htmlFor="name" className="mb-2 flex flex-wrap gap-2 text-[0.95rem] text-[#f6e2b8]">
          {t.ask.name} <span>· {t.ask.optional}</span>
        </label>
        <input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={24}
          autoComplete="given-name"
          dir="auto"
          placeholder={t.ask.namePlaceholder}
          className="h-12 w-full rounded-2xl border border-white/20 bg-black/30 px-4 text-[#f7f1e8] placeholder:text-white/45 focus:border-gold"
        />
      </div>

      <p className="mt-5 flex items-start gap-2 text-[0.9rem] leading-relaxed text-[#f7f1e8]/80">
        <MapPin size={16} className="mt-1 shrink-0" />
        <span>
          {geo === null && !picked ? <span className="skeleton inline-block h-4 w-48 max-w-full rounded" /> : place ? fill(t.ask.place, { place }) : t.ask.placeUnknown}
          <button type="button" onClick={() => setCitiesOpen(true)} className="ms-2 font-medium text-[#f6e2b8] underline underline-offset-4">{t.ask.change}</button>
        </span>
      </p>

      {error && (
        <p role="alert" className="mt-4 text-[0.92rem] text-[#ffbcae]">{t.errors[error]}</p>
      )}

      <button type="submit" disabled={sending || len === 0 || !category} className="cta mt-6 flex h-14 w-full items-center justify-center gap-2 disabled:opacity-45">
        {sending && <Loader2 size={18} className="animate-spin" />}
        {sending ? t.ask.sending : t.ask.submit}
      </button>

      <Sheet open={citiesOpen} onClose={() => setCitiesOpen(false)} title={t.ask.change}>
        <label htmlFor="city-q" className="sr-only">{t.ask.search}</label>
        <input
          id="city-q"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.ask.search}
          className="h-12 w-full rounded-2xl bg-paper-2 px-4 text-ink-paper placeholder:text-muted-paper focus:border-gold"
        />
        <ul className="mt-3 max-h-72 space-y-1 overflow-y-auto">
          {matches.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => {
                  setPicked(c);
                  setCitiesOpen(false);
                }}
                className="flex min-h-12 gap-2 w-full items-center justify-between rounded-xl px-3 text-start hover:bg-paper-2"
              >
                <span><bdi>{cityName(c, locale)}</bdi></span>
                <span className="text-[0.8rem] text-muted-paper"><bdi>{c.country}</bdi></span>
              </button>
            </li>
          ))}
        </ul>
      </Sheet>
    </form>
  );
}
