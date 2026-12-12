"use client";

import { Flag, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { placeOf } from "@/components/DuaCard";
import { HoldButton } from "@/components/HoldButton";
import { SunsetCitySelect, useSunsetCity } from "@/components/SunsetCity";
import { Scene } from "@/components/Scene";
import { Splash } from "@/components/Splash";
import { useLocale } from "@/components/LocaleProvider";
import { Sheet } from "@/components/Sheet";
import { useReducedMotion } from "@/components/useReducedMotion";
import { shareCardPng, shareOrSave } from "@/components/shareCard";
import { getGeo } from "@/lib/geo";
import { fill, formatNumber, plural } from "@/lib/i18n";
import { deviceToken } from "@/lib/identity";
import { VerseBlock } from "@/components/VerseBlock";
import { isMaghribNow } from "@/lib/sun";
import { RpcError, rpc, type ErrorCode } from "@/lib/supabase";
import type { Geo, QueueDua } from "@/lib/types";

type Phase = "loading" | "error" | "ready" | "done";
const REASONS = ["inappropriate", "spam", "personal_info", "other"] as const;

export function PrayFlow() {
  const { t, locale } = useLocale();
  const { city, ready, select } = useSunsetCity();
  const [featured, setFeatured] = useState<string | null>(null);
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("loading");
  const [queue, setQueue] = useState<QueueDua[]>([]);
  const [i, setI] = useState(0);
  const [prayedNow, setPrayedNow] = useState(false);
  const [count, setCount] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const geo = useRef<Geo>({ lat: null, lng: null, country: null, cityId: null });
  const lock = useRef(false);

  const load = useCallback(async (signal?: AbortSignal) => {
    setPhase("loading");
    void getGeo().then((g) => { geo.current = g; });
    const token = deviceToken();
    const [regular, sunset] = await Promise.allSettled([
      rpc<QueueDua[]>("get_queue", { p_token: token, p_limit: 8 }),
      city ? rpc<QueueDua | null>("get_sunset_request", { p_token: token, p_city: city.id }) : null,
    ]);
    if (signal?.aborted) return;
    const first = sunset.status === "fulfilled" ? sunset.value : null;
    if (regular.status === "rejected" && !first) return setPhase("error");
    const rows = regular.status === "fulfilled" ? regular.value ?? [] : [];
    const list = first ? [first, ...rows.filter((row) => row.id !== first.id)] : rows;
    setFeatured(first?.id ?? null);
    setQueue(list);
    setI(0);
    setPhase(list.length ? "ready" : "done");
  }, [city]);
  useEffect(() => {
    if (!ready) return;
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load, ready]);

  const dua = queue[i];

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const next = useCallback(() => {
    setPrayedNow(false);
    lock.current = false;
    if (i + 1 >= queue.length) setPhase("done");
    else setI(i + 1);
  }, [i, queue.length]);

  const onPray = useCallback(async () => {
    if (!dua || lock.current) return;
    lock.current = true;
    setBusy(true);
    setPrayedNow(true);
    const g = city ? { ...city, cityId: city.id } : geo.current;
    try {
      const res = await rpc<{ prayer_count: number; country_count: number }>("pray_for", {
        p_token: deviceToken(),
        p_dua: dua.id,
        p_city: g.cityId,
        p_country: g.country,
        p_lat: g.lat,
        p_lng: g.lng,
        p_at_maghrib: g.lat != null && g.lng != null ? isMaghribNow(g.lat, g.lng) : false,
      });
      setQueue((q) => q.map((d, k) => (k === i ? { ...d, prayer_count: res.prayer_count, country_count: res.country_count } : d)));
      setCount((c) => c + 1);
    } catch (e) {
      const code: ErrorCode = e instanceof RpcError ? e.code : "network";
      if (code !== "already_prayed") {
        setPrayedNow(false);
        lock.current = false;
        flash(t.errors[code] ?? t.errors.network);
        setBusy(false);
        return;
      }
    }
    setTimeout(() => {
      setBusy(false);
      next();
    }, reduced ? 400 : 1500);
  }, [city, dua, i, next, reduced, t.errors]);

  const onReport = async (reason: (typeof REASONS)[number]) => {
    if (!dua) return;
    setReportOpen(false);
    try {
      await rpc("report_dua", { p_token: deviceToken(), p_dua: dua.id, p_reason: reason });
      flash(t.pray.reportSent);
    } catch (e) {
      flash(t.errors[e instanceof RpcError ? e.code : "network"]);
    }
    next();
  };

  const saveCard = async () => {
    try {
      const blob = await shareCardPng({
        locale,
        count,
        line: plural(t.pray.doneTitle, count, locale),
        blessing: t.pray.ameenSub,
        brand: t.brand.name,
        url: location.origin,
      });
      await shareOrSave(blob, t.pray.doneSub, location.origin);
    } catch {
      /* cancelled or unsupported */
    }
  };

  const body = dua ? (dua.is_general && locale === "en" && dua.body_alt ? dua.body_alt : dua.body) : "";
  const bodyLang = dua && dua.is_general && locale === "en" && dua.body_alt ? "en" : dua?.lang;

  return (
    <Scene name="pray">
      <div className="mb-4 flex items-center justify-between">
        <Link href="/" aria-label={t.pray.home} className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 text-[#f7f1e8]">
          <X size={18} />
        </Link>
        <SunsetCitySelect city={city} onChange={select} disabled={busy || phase === "loading"} />
        {phase === "ready" && <p className="scene-kicker">{fill(t.pray.progress, { i: i + 1, n: queue.length }, locale)}</p>}
      </div>

      {phase === "loading" && <Splash inline label={t.pray.loading} />}

      {phase === "error" && (
        <div>
          <p className="scene-title text-[2rem]">{t.pray.error}</p>
          <button type="button" onClick={() => void load()} className="cta mt-6 w-full max-w-xs">{t.pray.retry}</button>
        </div>
      )}

      {phase === "ready" && dua && (
        <AnimatePresence mode="wait">
          <motion.div
            key={dua.id}
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
          >
            {dua.id === featured && (
              <p className="mb-3 text-sm text-[#ffca99]">{locale === "ar" ? "دعاء عند غروب مدينتك" : "A dua for your sunset"}</p>
            )}
            <p className="scene-kicker">{t.cat[dua.category]}{placeOf(dua, locale) ? ` · ${placeOf(dua, locale)}` : ""}</p>
            <p lang={bodyLang} dir="auto" className={`scene-dua ${bodyLang === "ar" ? "font-arabic" : ""}`}>{body}</p>
            <VerseBlock category={dua.category} night compact />
            <div className="relative mt-6">
              <HoldButton
                label={t.pray.hold}
                holdingLabel={t.pray.holding}
                doneLabel={t.pray.ameen}
                doneSub={t.pray.ameenSub}
                done={prayedNow}
                disabled={busy && !prayedNow}
                duration={reduced ? 900 : 1800}
                onComplete={onPray}
              />
              {prayedNow && (
                <p role="status" className="mt-3 font-arabic text-[1.6rem] text-[#f6e2b8]">{t.pray.ameenSub}</p>
              )}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between">
              <button type="button" onClick={() => setReportOpen(true)} disabled={busy} className="inline-flex h-11 items-center gap-2 text-[0.88rem] text-[#f7f1e8] disabled:opacity-40">
                <Flag size={14} /> {t.pray.report}
              </button>
              <button type="button" onClick={next} disabled={busy} className="h-11 text-[0.88rem] text-[#f7f1e8] disabled:opacity-40">{t.pray.skip}</button>
            </div>
            <button type="button" onClick={onPray} disabled={busy} className="mt-1 min-h-11 text-[0.85rem] text-[#f6e2b8] disabled:opacity-40">{t.pray.tap}</button>
          </motion.div>
        </AnimatePresence>
      )}

      {phase === "done" && (
        <div>
          {count > 0 && <p className="scene-title">{formatNumber(count, locale)}</p>}
          <h1 className="scene-title text-[2rem]">{count > 0 ? plural(t.pray.doneTitle, count, locale) : t.pray.emptyTitle}</h1>
          <p className="scene-sub">{count > 0 ? t.pray.doneSub : t.pray.emptySub}</p>
          <div className="mt-6 flex flex-col items-center gap-2">
            {count > 0 && <button type="button" onClick={saveCard} className="cta w-full max-w-xs">{t.dua.saveCard}</button>}
            <Link href="/ask" className={count > 0 ? "btn-ghost w-full max-w-xs" : "cta w-full max-w-xs"}>{t.pray.askToo}</Link>
            <button type="button" onClick={() => void load()} className="quiet-link">{t.home.pray}</button>
          </div>
        </div>
      )}

      <Sheet open={reportOpen} onClose={() => setReportOpen(false)} title={t.pray.reportTitle}>
        <div className="grid gap-2">
          {REASONS.map((r) => (
            <button key={r} type="button" onClick={() => onReport(r)} className="rounded-2xl border border-ink-paper/10 px-4 py-3.5 text-start text-ink-paper hover:bg-paper-2">
              {t.pray.reportReasons[r]}
            </button>
          ))}
          <button type="button" onClick={() => setReportOpen(false)} className="mt-1 h-12 text-muted-paper">{t.pray.cancel}</button>
        </div>
      </Sheet>

      {toast && (
        <div role="status" className="paper fixed inset-x-0 bottom-8 z-50 mx-auto w-fit max-w-[90vw] rounded-full px-5 py-3 text-[0.9rem] text-ink-paper">{toast}</div>
      )}
    </Scene>
  );
}
