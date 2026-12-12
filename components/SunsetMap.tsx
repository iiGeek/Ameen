"use client";

import { HandHeart, Map as MapIcon, Minus, Plus, RotateCcw, Sun, Sunset, X } from "lucide-react";
import { createPortal } from "react-dom";
import { useEffect, useMemo, useRef, useState } from "react";

import { CITIES, cityById } from "@/lib/cities";
import { useLocale } from "@/components/LocaleProvider";
import { paintAtlas, type Pin, type View } from "@/components/paintAtlas";
import { clamp, latitude, project, sunsetLongitude, wrap } from "@/lib/solar-map";
import { subsolarPoint, sunsetAt } from "@/lib/sun";
import { rpc } from "@/lib/supabase";
import type { Pulse } from "@/lib/types";
import { Splash } from "@/components/Splash";

type Pick = Pin & { name?: string };
const HOUR = 3600000;
const copy = {
  ar: {
    activity: "الدعوات",
    activityHelp: "الأخضر يبيّن مواقع تقريبية لدعوات سُجّلت خلال آخر ٤٨ ساعة.",
    noActivity: "لا توجد دعوات بموقع متاح خلال آخر ٤٨ ساعة.",
    activityFailed: "تعذّر عرض الدعوات. حاول مجددًا.",
    city: "اختر مدينة",
    preview: "معاينة",
    explore: "استكشف الخريطة",
    close: "إغلاق الخريطة",
    now: "الآن",
    reset: "العودة إلى الآن",
    sun: "تعامد الشمس",
    sunset: "خطّ الغروب",
    zoomIn: "تكبير",
    zoomOut: "تصغير",
    dial: "معاينة الوقت",
    next: "الغروب التالي بتوقيت جهازك",
    none: "لا غروب خلال ٢٤ ساعة",
    help: "اسحب الخريطة واختر موقعًا لمعرفة غروبه",
    failed: "تعذّر تحميل الخريطة",
    retry: "إعادة المحاولة",
  },
  en: {
    activity: "Prayers",
    activityHelp: "Green dots mark approximate prayer locations from the last 48 hours.",
    noActivity: "No prayers with locations in the last 48 hours.",
    activityFailed: "Could not load prayers. Try again.",
    city: "Choose a city",
    preview: "Preview",
    explore: "Explore map",
    close: "Close map",
    now: "Live",
    reset: "Back to now",
    sun: "Sun overhead",
    sunset: "Sunset line",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    dial: "Preview time",
    next: "Next sunset in your time zone",
    none: "No sunset in the next 24 hours",
    help: "Drag the map and pick a location to see its sunset",
    failed: "Map unavailable",
    retry: "Try again",
  },
};

function nextAt(pin: Pin, date: Date) {
  for (const offset of [0, 24]) {
    const at = sunsetAt(pin, new Date(+date + offset * HOUR));
    if (at && +at >= +date && +at <= +date + 24 * HOUR) return at;
  }
  return null;
}

export function SunsetMap() {
  const { locale } = useLocale();
  const t = copy[locale];
  const cities = useMemo(() => [...CITIES].sort((a, b) => a[locale].localeCompare(b[locale], locale)), [locale]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => setSlot(document.getElementById("map-action")), []);
  const [expanded, setExpanded] = useState(false);
  const [now, setNow] = useState<number | null>(null);
  const [offset, setOffset] = useState(0);
  const [pin, setPin] = useState<Pick | null>(null);
  const [load, setLoad] = useState<"pending" | "slow" | "ready" | "failed">("pending");
  const [activity, setActivity] = useState<Pin[] | null>(null);
  const [pulseState, setPulseState] = useState<"idle" | "loading" | "error">("idle");
  const pulseRequest = useRef(0);
  async function toggleActivity() {
    const request = ++pulseRequest.current;
    if (activity) {
      setActivity(null);
      return;
    }
    setOffset(0);
    setNow(Date.now());
    setPulseState("loading");
    try {
      const { lanterns } = await rpc<Pulse>("get_pulse", {});
      if (request !== pulseRequest.current) return;
      setActivity(lanterns.filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng)));
      setPulseState("idle");
    } catch {
      if (request === pulseRequest.current) setPulseState("error");
    }
  }
  const [attempt, setAttempt] = useState(0);
  const controller = useRef<{
    locate: (pos: Pin) => void;
    zoom: (by: number) => void;
    center: (mode: "sun" | "sunset" | "initial") => void;
    draw: () => void;
  } | null>(null);
  const state = useRef({ time: 0, expanded, pin, activity });
  const time = (now ?? 0) + offset * 60000;
  useEffect(() => {
    const refresh = () => setNow(Date.now());
    refresh();
    const id = window.setInterval(refresh, 15000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  useEffect(() => {
    state.current = { time, expanded, pin, activity };
    controller.current?.draw();
  }, [time, expanded, pin, activity]);

  useEffect(() => {
    const el = canvas.current!;
    const halo = root.current!.querySelector<HTMLElement>(".solar-halo")!;
    const layer = document.createElement("canvas");
    const atlas = new Image();
    let frame = 0,
      disposed = false,
      custom = false;

    const view: View = { x: 0.5, y: 0.5, scale: 1 };
    const minimum = () => Math.max(el.clientWidth, el.clientHeight);
    const constrain = () => {
      view.scale = clamp(view.scale, minimum(), minimum() * 12);
      const edge = el.clientHeight / (2 * view.scale);
      view.y = clamp(view.y, edge, 1 - edge);
      view.x = wrap(view.x);
    };
    function draw() {
      if (disposed || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const s = state.current;
        if (!s.time || !atlas.naturalWidth) return;
        constrain();
        const pos = paintAtlas(el, layer, atlas, view, new Date(s.time), s.pin, s.expanded ? s.activity : null);
        if (pos) halo.style.transform = `translate3d(${pos.sx}px,${pos.sy}px,0) scale(${pos.unit})`;
      });
    }
    let animation = 0;
    function fly(target: View) {
      cancelAnimationFrame(animation);
      const start = performance.now(),
        from = { ...view };
      const dx = wrap(target.x - from.x + 0.5) - 0.5;
      const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 560;
      function step(now: number) {
        const fraction = duration ? clamp((now - start) / duration, 0, 1) : 1;
        const t = fraction * fraction * (3 - 2 * fraction);
        view.x = from.x + dx * t;
        view.y = from.y + (target.y - from.y) * t;
        view.scale = from.scale * Math.pow(target.scale / from.scale, t);
        constrain();
        draw();
        if (fraction < 1) animation = requestAnimationFrame(step);
      }
      step(start);
    }
    function center(mode: "sun" | "sunset" | "initial") {
      const sun = subsolarPoint(new Date(state.current.time || Date.now()));
      const w = el.clientWidth,
        h = el.clientHeight;
      custom = mode !== "initial";
      if (!custom) view.scale = Math.max(w * 1.04, Math.min(h * 1.32, Math.max(h, w * 2.86)));
      const focus = mode === "initial" ? sun.lng + 46 : mode === "sun" ? sun.lng : sunsetLongitude(0, sun)!;
      const p = project(mode === "sun" ? sun.lat : 0, focus);
      if (custom) return fly({ ...p, scale: view.scale });
      cancelAnimationFrame(animation);
      // On a narrow phone the middle of the Pacific can otherwise fill the entire view.
      const longitude = p.x * 360 - 180;
      view.x = w < h && longitude > -177 && longitude < -124 ? project(0, longitude < -150 ? -177 : -124).x : p.x;
      view.y = p.y - (state.current.expanded ? 0 : (0.055 * h) / view.scale);
      constrain();
      draw();
    }
    const resize = new ResizeObserver(() => {
      if (!custom) center("initial");
      else draw();
    });
    resize.observe(el);
    const slow = window.setTimeout(() => setLoad("slow"), 400);
    const timeout = window.setTimeout(() => {
      setLoad("failed");
      setExpanded(false);
    }, 10000);
    atlas.onload = () => {
      clearTimeout(slow);
      clearTimeout(timeout);
      setLoad("ready");
      center("initial");
    };
    atlas.onerror = () => {
      clearTimeout(slow);
      clearTimeout(timeout);
      setExpanded(false);
      setLoad("failed");
    };
    atlas.src = "/art/relief.webp";
    const zoomAt = (factor: number, x = el.clientWidth / 2, y = el.clientHeight / 2) => {
      cancelAnimationFrame(animation);
      const old = view.scale;
      view.scale = clamp(old * factor, minimum(), minimum() * 12);
      view.x += (x - el.clientWidth / 2) * (1 / old - 1 / view.scale);
      view.y += (y - el.clientHeight / 2) * (1 / old - 1 / view.scale);
      custom = true;
      constrain();
      draw();
    };
    function locate(pos: Pin) {
      const p = project(pos.lat, pos.lng);
      custom = true;
      const scale = Math.max(view.scale, minimum() * 2.4);
      fly({ x: p.x, y: p.y + (0.08 * el.clientHeight) / scale, scale });
    }
    controller.current = { zoom: zoomAt, center, draw, locate };
    const pointers = new Map<number, { x: number; y: number }>();
    let moved = false,
      origin = { x: 0, y: 0 };
    function gesture() {
      const [a, b] = [...pointers.values()];
      if (!a) return { x: 0, y: 0, d: 0 };
      return b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) } : { ...a, d: 0 };
    }
    function down(e: PointerEvent) {
      if (e.button !== 0 || !atlas.naturalWidth) return;
      cancelAnimationFrame(animation);
      el.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
      moved = pointers.size > 1;
      origin = gesture();
    }
    function move(e: PointerEvent) {
      if (!pointers.has(e.pointerId)) return;
      const before = gesture();
      pointers.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
      const after = gesture();
      if (!moved && Math.hypot(after.x - origin.x, after.y - origin.y) < 4) return;
      moved = custom = true;
      view.x -= (after.x - before.x) / view.scale;
      view.y -= (after.y - before.y) / view.scale;
      if (before.d && after.d) zoomAt(after.d / before.d, after.x, after.y);
      constrain();
      draw();
    }
    function up(e: PointerEvent) {
      if (!pointers.delete(e.pointerId) || moved || e.type !== "pointerup") return;
      const x = e.offsetX,
        y = e.offsetY;
      const pos = {
        lat: latitude(view.y + (y - el.clientHeight / 2) / view.scale),
        lng: wrap(view.x + (x - el.clientWidth / 2) / view.scale) * 360 - 180,
      };
      setPin(pos);
      setExpanded(true);
    }
    function wheel(e: WheelEvent) {
      if (!state.current.expanded && !e.ctrlKey) return;
      e.preventDefault();
      zoomAt(Math.exp(-clamp(e.deltaY, -120, 120) * 0.003), e.offsetX, e.offsetY);
    }
    function keys(e: KeyboardEvent) {
      const dx = Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft");
      const dy = Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp");
      cancelAnimationFrame(animation);
      if (dx || dy) {
        custom = true;
        view.x += (dx * 68) / view.scale;
        view.y += (dy * 68) / view.scale;
        draw();
      } else if (e.key === "+" || e.key === "=") zoomAt(1.5);
      else if (e.key === "-") zoomAt(1 / 1.5);
      else if (e.key === "Enter") {
        setExpanded(true);
        setPin({ lat: latitude(view.y), lng: view.x * 360 - 180 });
      } else return;
      e.preventDefault();
    }
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("keydown", keys);
    return () => {
      disposed = true;
      cancelAnimationFrame(animation);
      cancelAnimationFrame(frame);
      clearTimeout(slow);
      clearTimeout(timeout);
      resize.disconnect();
      atlas.onload = atlas.onerror = null;
      controller.current = null;
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("keydown", keys);
    };
  }, [attempt]);

  function exit() {
    ++pulseRequest.current;
    setActivity(null);
    setPulseState("idle");
    setExpanded(false);
    setOffset(0);
    setPin(null);
    setNow(Date.now());
    requestAnimationFrame(() => {
      controller.current?.center("initial");
      (window.scrollY > window.innerHeight / 2 ? canvas.current : trigger.current)?.focus({ preventScroll: true });
    });
  }
  useEffect(() => {
    if (!expanded) return;
    close.current?.focus({ preventScroll: true });
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") exit();
      if (e.key !== "Tab") return;
      const nodes = root.current!.querySelectorAll<HTMLElement>("canvas,button,input,select");
      const first = nodes[0],
        last = nodes[nodes.length - 1];
      if (document.activeElement === (e.shiftKey ? first : last)) {
        e.preventDefault();
        (e.shiftKey ? last : first)?.focus();
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [expanded]);
  const clock = (value: number) =>
    new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-US", {
      weekday: new Date(value).toDateString() !== new Date(now ?? value).toDateString() ? "short" : undefined,
      hour: "numeric",
      minute: "2-digit",
    }).format(value);
  const at = pin && now ? nextAt(pin, new Date(time)) : null;
  return (
    <div
      ref={root}
      className="atlas"
      data-expanded={expanded}
      data-load={load}
      role={expanded ? "dialog" : "region"}
      aria-modal={expanded || undefined}
      aria-label={t.explore}
    >
      <canvas ref={canvas} tabIndex={0} aria-label={t.help} />
      <span aria-hidden="true" className="solar-halo" />
      {load === "slow" && <Splash />}
      {load === "failed" ? (
        <button
          className="atlas-retry"
          onClick={() => {
            setLoad("pending");
            setAttempt((a) => a + 1);
          }}
        >
          {t.failed} · {t.retry}
        </button>
      ) : !expanded ? (
        slot &&
        createPortal(
          <button
            className="map-trigger"
            title={t.explore}
            aria-label={t.explore}
            aria-haspopup="dialog"
            disabled={load !== "ready"}
            ref={trigger}
            onClick={() => setExpanded(true)}
          >
            <MapIcon aria-hidden="true" />
          </button>,
          slot,
        )
      ) : (
        <>
          <select
            className="atlas-city"
            aria-label={t.city}
            value={cities.find((c) => c[locale] === pin?.name)?.id ?? ""}
            onChange={(e) => {
              const city = cityById(e.target.value);
              if (!city) {
                setPin(null);
                return;
              }
              setPin({ ...city, name: city[locale] });
              controller.current?.locate(city);
            }}
          >
            <option value="">{t.city}</option>
            {cities.map((city) => (
              <option key={city.id} value={city.id}>
                {city[locale]}
              </option>
            ))}
          </select>
          <div className="atlas-tools">
            <button ref={close} aria-label={t.close} onClick={exit}>
              <X />
            </button>
            <button aria-label={t.zoomIn} onClick={() => controller.current?.zoom(1.6)}>
              <Plus />
            </button>
            <button aria-label={t.zoomOut} onClick={() => controller.current?.zoom(1 / 1.6)}>
              <Minus />
            </button>
          </div>
          <div className="atlas-panel">
            <div className="atlas-legend">
              <button
                onClick={() => {
                  setPin(null);
                  controller.current?.center("sun");
                }}
              >
                <Sun />
                {t.sun}
              </button>
              <button
                onClick={() => {
                  setPin(null);
                  controller.current?.center("sunset");
                }}
              >
                <Sunset />
                {t.sunset}
              </button>
              <button
                onClick={toggleActivity}
                aria-pressed={!!activity}
                disabled={pulseState === "loading"}
                aria-busy={pulseState === "loading"}
              >
                <HandHeart /> {t.activity}
              </button>
            </div>
            <p role="status">
              {pulseState === "error" && <span className="block">{t.activityFailed}</span>}
              {activity && (
                <span className="block text-[#8cffe2]">{activity.length ? t.activityHelp : t.noActivity}</span>
              )}
              {pin ? (
                <>
                  <bdi>{pin.name ?? [pin.lat.toFixed(2) + "°", pin.lng.toFixed(2) + "°"].join(", ")}</bdi> ·{" "}
                  {at ? (
                    <>
                      {t.next} <bdi>{clock(+at)}</bdi>
                    </>
                  ) : (
                    t.none
                  )}
                </>
              ) : (
                !activity && t.help
              )}
            </p>
            <div className="atlas-clock">
              <output htmlFor="time-wave">
                {offset !== 0 && <small>{t.preview} </small>}
                {now ? clock(time) : ""}
              </output>
              <input
                id="time-wave"
                dir="ltr"
                type="range"
                min="-720"
                max="720"
                step="5"
                value={offset}
                aria-label={t.dial}
                aria-valuetext={clock(time)}
                onChange={(e) => {
                  ++pulseRequest.current;
                  setPulseState("idle");
                  setActivity(null);
                  setOffset(+e.target.value);
                }}
              />
              <button
                aria-label={t.reset}
                onClick={() => {
                  ++pulseRequest.current;
                  setActivity(null);
                  setPulseState("idle");
                  setNow(Date.now());
                  setOffset(0);
                  setPin(null);
                  requestAnimationFrame(() => controller.current?.center("initial"));
                }}
              >
                <RotateCcw />
                {t.now}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
