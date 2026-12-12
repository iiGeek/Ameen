"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { placeOf } from "@/components/DuaCard";
import { LogoMark } from "@/components/Logo";
import { Splash } from "@/components/Splash";
import { useLocale } from "@/components/LocaleProvider";
import { formatNumber, plural, relativeTime, type Category } from "@/lib/i18n";
import { gratitude, type Gratitude } from "@/lib/gratitude";
import { deviceToken } from "@/lib/identity";
import { rpc } from "@/lib/supabase";

type Asked = { id: string; category: Category; body: string; prayer_count: number; country_count: number; status: string; created_at: string };
type Prayed = { id: string; category: Category; body: string; display_name: string | null; city_id: string | null; country: string | null; status: string; is_general: boolean; gratitude?: Gratitude | null; prayed_at: string };
type Mine = { asked: Asked[]; prayed: Prayed[]; prayed_today: number; countries_today: number };

export function MineView() {
  const { t, locale } = useLocale();
  const [data, setData] = useState<Mine | null>(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState<"asked" | "prayed">("asked");

  useEffect(() => {
    rpc<Mine>("get_mine", { p_token: deviceToken() }).then(setData).catch(() => setFailed(true));
  }, []);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="scene-title section-title text-start">{t.mine.title}</h1>
        {data && data.prayed_today > 0 && (
          <div className="pb-1 text-end">
            <p className="accent text-[2.2rem] leading-none text-gold">{formatNumber(data.prayed_today, locale)}</p>
            <p className="text-[0.78rem] text-ink-2">{t.mine.todayPrayed}</p>
          </div>
        )}
      </div>
      <p className="mt-2 text-[0.9rem] text-[#f7f1e8]/75">{t.mine.note}</p>

      <div role="tablist" className="mine-tabs mt-6 inline-flex rounded-full border border-white/20 bg-black/30 p-1">
        {(["asked", "prayed"] as const).map((k) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            type="button"
            onClick={() => setTab(k)}
            className={`min-h-11 rounded-full px-4 text-[0.92rem] ${tab === k ? "bg-[#f1d5a3] text-[#2a1208]" : "text-[#f7f1e8]"}`}
          >
            {k === "asked" ? t.mine.asked : t.mine.prayed}
            {data && <span className="ms-2 tabular-nums">{formatNumber(data[k].length, locale)}</span>}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-3">
        {!data && !failed && <Splash inline />}
        {failed && <p className="text-ink-2">{t.errors.network}</p>}
        {data && tab === "asked" && (data.asked.length === 0 ? (
          <Empty text={t.mine.emptyAsked} href="/ask" cta={t.home.ask} />
        ) : (
          data.asked.map((d) => (
            <Link key={d.id} href={`/d/${d.id}`} className="block rounded-[24px] border border-white/15 bg-black/30 p-5 text-[#f7f1e8]">
              <p dir="auto" className="line-clamp-2 text-[1.05rem]">{d.body}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.82rem] text-ink-2">
                <span className="text-gold">{plural(t.card.prayers, d.prayer_count, locale)}</span>
                <span>{plural(t.dua.countries, d.country_count, locale)}</span>
                <span><bdi>{relativeTime(d.created_at, locale)}</bdi></span>
                {d.status === "answered" && <span className="inline-flex items-center gap-1 text-mint"><Check size={13} />{t.dua.alhamdulillah}</span>}
              </div>
            </Link>
          ))
        ))}
        {data && tab === "prayed" && (data.prayed.length === 0 ? (
          <Empty text={t.mine.emptyPrayed} href="/pray" cta={t.home.pray} />
        ) : (
          data.prayed.map((d) => {
            const place = placeOf(d, locale);
            return (
              <Link key={d.id + d.prayed_at} href={`/d/${d.id}`} className="block rounded-[24px] border border-white/15 bg-black/30 p-5 text-[#f7f1e8]">
                <p dir="auto" className="line-clamp-2 text-[1.02rem]">{d.body}</p>
                {d.gratitude && <p className="mt-2 text-sm text-[#ffd1a6]">{gratitude[d.gratitude][locale]}</p>}
                <div className="mt-3 flex flex-wrap items-center gap-x-3 text-[0.82rem] text-ink-2">
                  <span><bdi>{d.is_general ? t.card.general : d.display_name || t.card.stranger}{place ? ` · ${place}` : ""}</bdi></span>
                  <span><bdi>{relativeTime(d.prayed_at, locale)}</bdi></span>
                  {d.status === "answered" && <span className="inline-flex items-center gap-1 text-[#1f6b56]"><Check size={13} />{t.dua.alhamdulillah}</span>}
                </div>
              </Link>
            );
          })
        ))}
      </div>
    </div>
  );
}

function Empty({ text, href, cta }: { text: string; href: string; cta: string }) {
  return (
    <div className="compact-card rounded-[28px] border border-white/15 bg-black/30 px-6 py-12 text-center text-[#f7f1e8]">
      <LogoMark size={76} className="mx-auto" />
      <p className="mt-4 text-ink-2">{text}</p>
      <Link href={href} className="cta mt-5">{cta}</Link>
    </div>
  );
}
