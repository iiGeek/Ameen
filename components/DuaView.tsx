"use client";

import { Check, Share2, Sunset, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { CountUp } from "@/components/CountUp";
import { DuaCard, placeOf } from "@/components/DuaCard";
import { useSunsetCity } from "@/components/SunsetCity";
import { Scene } from "@/components/Scene";
import { GratitudeNote } from "@/components/GratitudeNote";
import { HoldButton } from "@/components/HoldButton";
import { LogoMark } from "@/components/Logo";
import { Splash } from "@/components/Splash";
import { useLocale } from "@/components/LocaleProvider";
import { Sheet } from "@/components/Sheet";
import { shareCardPng, shareOrSave } from "@/components/shareCard";
import { useReducedMotion } from "@/components/useReducedMotion";
import { VerseBlock } from "@/components/VerseBlock";
import { cityName } from "@/lib/cities";
import { getGeo } from "@/lib/geo";
import { fill, formatDuration, formatNumber, plural } from "@/lib/i18n";
import { deviceToken } from "@/lib/identity";
import { isMaghribNow, maghribNowCities, nextSunset } from "@/lib/sun";
import { RpcError, rpc, type ErrorCode } from "@/lib/supabase";
import type { FullDua } from "@/lib/types";

export function DuaView({ id, isNew }: { id: string; isNew: boolean }) {
  const { t, locale } = useLocale();
  const { city } = useSunsetCity();
  const reduced = useReducedMotion();
  const router = useRouter();
  const [dua, setDua] = useState<FullDua | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [confirm, setConfirm] = useState<"answer" | "delete" | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [justPrayed, setJustPrayed] = useState(false);
  const [praying, setPraying] = useState(false);
  const prayLock = useRef(false);

  const isOwner = dua?.is_owner === true;
  const load = useCallback(async (background = false, signal?: AbortSignal) => {
    try {
      const d = await rpc<FullDua | null>("get_dua", { p_token: deviceToken(), p_dua: id });
      if (signal?.aborted) return;
      if (!d) return setState("missing");
      setDua(d);
      setState("ready");
    } catch (e) {
      if (signal?.aborted) return;
      if (e instanceof RpcError && e.code === "not_found") setState("missing");
      else if (!background) setState("error");
    }
  }, [id]);

  useEffect(() => {
    if (!/^[0-9a-f-]{36}$/i.test(id)) {
      setState("missing");
      return;
    }
    const controller = new AbortController();
    void load(false, controller.signal);
    return () => controller.abort();
  }, [id, load]);

  useEffect(() => {
    if (!isOwner || state !== "ready") return;
    const controller = new AbortController();
    let pending = false;
    const refresh = async () => {
      if (pending || document.visibilityState !== "visible") return;
      pending = true;
      try { await load(true, controller.signal); }
      finally { pending = false; }
    };
    const interval = window.setInterval(refresh, 4500);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [isOwner, load, state]);

  const flash = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 2400);
  };

  const places = useMemo(() => {
    if (!dua) return [];
    const seen = new Map<string, string>();
    for (const l of dua.lanterns) {
      const name = placeOf({ city_id: l.city_id ?? null, country: l.country ?? null }, locale);
      if (name && !seen.has(name)) seen.set(name, name);
    }
    return [...seen.values()].slice(0, 18);
  }, [dua, locale]);

  const share = async () => {
    const url = `${location.origin}/d/${id}`;
    try {
      if (navigator.share) await navigator.share({ title: t.brand.name, text: t.dua.shareText, url });
      else {
        await navigator.clipboard.writeText(`${t.dua.shareText}\n${url}`);
        flash(t.dua.copied);
      }
    } catch {
      /* cancelled */
    }
  };

  const saveCard = async () => {
    if (!dua) return;
    try {
      const blob = await shareCardPng({
        locale,
        count: dua.prayer_count,
        line: plural(t.dua.countries, dua.country_count, locale),
        blessing: t.pray.ameenSub,
        brand: t.brand.name,
        url: `${location.origin}/d/${id}`,
      });
      const result = await shareOrSave(blob, t.dua.shareText, `${location.origin}/d/${id}`);
      if (result === "saved") flash(t.dua.copied);
    } catch {
      /* cancelled */
    }
  };

  const pray = async () => {
    if (!dua || prayLock.current) return;
    prayLock.current = true;
    setPraying(true);
    const g = city ? { ...city, cityId: city.id } : await getGeo();
    try {
      await rpc("pray_for", {
        p_token: deviceToken(),
        p_dua: dua.id,
        p_city: g.cityId,
        p_country: g.country,
        p_lat: g.lat,
        p_lng: g.lng,
        p_at_maghrib: g.lat != null && g.lng != null ? isMaghribNow(g.lat, g.lng) : false,
      });
      setJustPrayed(true);
      void load(true);
    } catch (e) {
      const code: ErrorCode = e instanceof RpcError ? e.code : "network";
      if (code === "already_prayed") {
        setJustPrayed(true);
        void load(true);
      } else {
        prayLock.current = false;
        flash(t.errors[code]);
      }
    } finally {
      setPraying(false);
    }
  };

  const act = async () => {
    if (!dua || !confirm) return;
    const which = confirm;
    setConfirm(null);
    try {
      await rpc(which === "answer" ? "mark_answered" : "delete_dua", { p_token: deviceToken(), p_dua: dua.id });
      if (which === "delete") router.push("/me");
      else load();
    } catch (e) {
      flash(t.errors[e instanceof RpcError ? e.code : "network"]);
    }
  };

  if (state === "loading") return <Splash />;
  if (state === "missing" || state === "error" || !dua) {
    return (
      <div className="mx-auto grid min-h-[60vh] max-w-md place-items-center px-5 text-center">
        <div className="paper rounded-[28px] px-8 py-10">
          <LogoMark size={48} tone="dark" className="mx-auto" />
          <p className="mt-4 text-ink-paper">{state === "error" ? t.errors.network : t.dua.notFound}</p>
          <Link href="/" className="btn-sun mt-6 inline-flex h-12 items-center rounded-full px-6">{t.notFound.home}</Link>
        </div>
      </div>
    );
  }

  const answered = dua.status === "answered";
  const now = new Date();
  const liveNow = maghribNowCities(now, 1)[0];
  const upcoming = nextSunset(now);

  return (
    <Scene name="pray">
        <div className="compact-card rounded-[28px] bg-black/55 p-5 text-start text-[#f7f1e8] backdrop-blur-sm md:p-7">
          {dua.is_owner ? (
            <div>
              {isNew && !answered && (
                <div className="mb-6">
                  <h1 className="display text-[2.1rem] md:text-[2.6rem]">{t.dua.sentTitle}</h1>
                  <p className="mt-3 text-ink-2">
                    {liveNow
                      ? fill(t.dua.sentSubNow, { city: cityName(liveNow, locale) ?? "" })
                      : upcoming
                        ? fill(t.dua.sentSub, { city: cityName(upcoming.city, locale) ?? "", time: formatDuration(upcoming.at.getTime() - now.getTime(), locale) })
                        : null}
                  </p>
                </div>
              )}
              {answered && (
                <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#e5f2ec] px-4 py-2 text-[#1f6b56]">
                  <Check size={16} /> {t.dua.answered}
                </p>
              )}
              {dua.status === "hidden" && <p className="mb-5 rounded-2xl bg-[#f6e4d8] px-4 py-3 text-[0.92rem] text-[#6e2e24]">{t.dua.hidden}</p>}

              <div className="flex flex-wrap items-end gap-4">
                <span className="accent text-[4.6rem] leading-[0.85] text-gold md:text-[5.5rem]">
                  <CountUp value={dua.prayer_count} locale={locale} />
                </span>
                <div className="pb-2">
                  <p>{t.dua.prayersLabel}</p>
                  <p className="text-[0.88rem] text-ink-2">{plural(t.dua.countries, dua.country_count, locale)}</p>
                </div>
              </div>
              <div aria-live="polite" aria-atomic="true">
                {dua.maghrib_count > 0 && (
                  <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#ffbc8155] bg-[#3c2442] p-4 text-[#ffe5c3]">
                    <Sunset aria-hidden="true" className="mt-0.5 shrink-0 text-[#ffbe87]" size={20} />
                    <div>
                      <p>{locale === "ar" ? "دعا لك شخصٌ قرب غروب مدينته." : "Someone prayed for you around sunset in their city."}</p>
                      {dua.maghrib_count > 1 && <p className="mt-1 text-sm">{fill(t.dua.atMaghrib, { n: formatNumber(dua.maghrib_count, locale) }, locale)}</p>}
                    </div>
                  </div>
                )}
              </div>

              <blockquote lang={dua.lang} dir="auto" className="dua-text mt-6 border-s-2 border-saffron ps-4">{dua.body}</blockquote>

              <div className="mt-6">
                {places.length ? (
                  <>
                    <p className="mb-3 text-[0.85rem] text-ink-2">{t.dua.wave}</p>
                    <div className="flex flex-wrap gap-2">
                      {places.map((p) => (
                        <span key={p} className="rounded-full bg-paper-2 text-ink-paper px-3 py-1 text-[0.82rem]"><bdi>{p}</bdi></span>
                      ))}
                    </div>
                  </>
                ) : upcoming && !dua.prayer_count ? (
                  <p className="text-[0.95rem] text-ink-2">{fill(t.dua.waveEmpty, { city: cityName(upcoming.city, locale) ?? "", time: formatDuration(upcoming.at.getTime() - now.getTime(), locale) })}</p>
                ) : null}
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <button type="button" onClick={share} className="btn-sun inline-flex h-12 items-center gap-2 rounded-full px-5">
                  <Share2 size={16} /> {t.dua.share}
                </button>
                <button type="button" onClick={saveCard} className="btn-ghost inline-flex h-12 items-center rounded-full px-5">{t.dua.saveCard}</button>
                {!answered && (
                  <button type="button" onClick={() => setConfirm("answer")} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-mint/50 px-5 text-mint">
                    <Check size={16} /> {t.dua.answer}
                  </button>
                )}
                <button type="button" onClick={() => setConfirm("delete")} aria-label={t.dua.delete} className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/30 text-ink-2">
                  <Trash2 size={16} />
                </button>
              </div>
              {dua.prayer_count > 0 && !dua.is_general && dua.status !== "hidden" && <GratitudeNote key={id} id={id} owner prayed={false} />}
              <p className="mt-5 text-[0.82rem] text-ink-2">{t.dua.deviceNote}</p>
            </div>
          ) : (
            <div className="space-y-5">
              {answered && (
                <p className="inline-flex items-center gap-2 rounded-full bg-[#e5f2ec] px-4 py-2 text-[#1f6b56]">
                  <Check size={16} /> {t.dua.answered}
                </p>
              )}
              <p className="text-[0.95rem] text-ink-2">
                {formatNumber(dua.prayer_count, locale)} · {plural(t.dua.countries, dua.country_count, locale)}
              </p>
              <DuaCard dua={dua} showVerse={false} />
              <VerseBlock category={dua.category} />
              {(dua.prayed || justPrayed) && <GratitudeNote key={id} id={id} owner={false} prayed />}
              <div className="flex flex-col items-stretch gap-3">
                {answered ? (
                  <p className="text-center font-arabic text-[1.6rem] text-[#1f6b56]">{t.dua.alhamdulillah}</p>
                ) : dua.prayed && !justPrayed ? (
                  <p className="rounded-full bg-[#f8e7c8] px-5 py-3 text-center text-[0.95rem] text-gold">{t.dua.prayed}</p>
                ) : (
                  <HoldButton
                    label={t.dua.prayFor}
                    holdingLabel={t.pray.holding}
                    doneLabel={t.pray.ameen}
                    doneSub={t.pray.ameenSub}
                    done={justPrayed}
                    disabled={praying}
                    duration={reduced ? 900 : 1800}
                    onComplete={pray}
                  />
                )}
                {!answered && !dua.prayed && (
                  <button type="button" onClick={pray} disabled={justPrayed || praying} className="min-h-11 text-[0.88rem] text-gold disabled:opacity-40">{t.pray.tap}</button>
                )}
                <Link href="/ask" className="text-center text-[0.9rem] text-ink-2">{t.pray.askToo}</Link>
              </div>
            </div>
          )}
        </div>

      <Sheet open={confirm !== null} onClose={() => setConfirm(null)} title={confirm === "delete" ? t.dua.delete : t.dua.answer}>
        <p className="text-muted-paper">{confirm === "delete" ? t.dua.deleteConfirm : t.dua.answerConfirm}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={act} className={`min-h-12 basis-24 grow rounded-full font-medium ${confirm === "delete" ? "bg-[#6e2e24] text-paper" : "btn-sun"}`}>{t.dua.confirm}</button>
          <button type="button" onClick={() => setConfirm(null)} className="btn-ghost min-h-12 basis-24 grow rounded-full">{t.dua.cancel}</button>
        </div>
      </Sheet>

      {toast && (
        <div role="status" className="paper fixed inset-x-0 bottom-8 z-50 mx-auto w-fit rounded-full px-5 py-3 text-[0.9rem]">{toast}</div>
      )}
    </Scene>
  );
}
