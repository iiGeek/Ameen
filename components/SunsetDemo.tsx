"use client";

import { ArrowRight, Check, RotateCcw, Sunset } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { HoldButton } from "@/components/HoldButton";
import { Scene } from "@/components/Scene";
import { useLocale } from "@/components/LocaleProvider";
import { useReducedMotion } from "@/components/useReducedMotion";
import { VerseBlock } from "@/components/VerseBlock";
import { cityById } from "@/lib/cities";
import { gratitude } from "@/lib/gratitude";
import { isMaghribNow, sunsetAt } from "@/lib/sun";

const london = cityById("london")!;
const sunset = sunsetAt(london, new Date("2026-12-12T12:00:00Z"))!;

const copy = {
  ar: {
    title: "جرّب رحلة دعاء في دقيقتين",
    notice: "معاينة ببيانات تجريبية. يمكنك تقديم الوقت لترى ما يحدث عند الغروب.",
    request: "صاحب الطلب في الرياض",
    reader: "الداعي في لندن",
    sample: "اللهم اشفِ والدتي وأعد إليها عافيتها.",
    send: "إرسال الطلب التجريبي",
    advance: "قدّم الوقت إلى غروب لندن",
    early: "الطلب ينتظر أول دعاء. قدّم الوقت إلى غروب لندن.",
    matched: "حان غروب لندن. ظهر لك الطلب الذي ما زال ينتظر أول دعاء.",
    received: "دعا لك شخصٌ قرب غروب مدينته.",
    reply: "أرسل كلمة شكر",
    note: "وصلتك كلمة امتنان من صاحب الطلب",
    restart: "أعد الجولة",
    live: "افتح التطبيق",
  },
  en: {
    title: "Follow one dua in two minutes",
    notice: "A demo with sample data. Move the clock forward to see what happens at sunset.",
    request: "Requester in Riyadh",
    reader: "Person praying in London",
    sample: "Please pray for my mother’s recovery.",
    send: "Send the sample request",
    advance: "Skip to sunset in London",
    early: "The request is waiting for its first prayer. Move the clock to sunset in London.",
    matched: "It’s sunset in London. You’ve received a request still waiting for its first prayer.",
    received: "Someone prayed for you around sunset in their city.",
    reply: "Send a thank-you",
    note: "A thank-you from the person you prayed for",
    restart: "Restart demo",
    live: "Open the live app",
  },
};

export function SunsetDemo() {
  const { locale, t } = useLocale();
  const reduced = useReducedMotion();
  const labels = copy[locale];
  const [requestSent, setRequestSent] = useState(false);
  const [minuteOffset, setMinuteOffset] = useState(-90);
  const [prayed, setPrayed] = useState(false);
  const [thanked, setThanked] = useState(false);
  const instant = new Date(+sunset + minuteOffset * 60_000);
  const clock = new Intl.DateTimeFormat(locale === "ar" ? "ar-SA" : "en-GB", {
    timeZone: "Europe/London", hour: "numeric", minute: "2-digit",
  });
  const matched = requestSent && isMaghribNow(london.lat, london.lng, instant);

  function restart() {
    setRequestSent(false);
    setMinuteOffset(-90);
    setPrayed(false);
    setThanked(false);
  }

  return (
    <Scene name="pray" wide>
      <h1 className="scene-title">{labels.title}</h1>
      <p className="mx-auto mt-3 max-w-lg text-ink-2">{labels.notice}</p>
      <div className="mt-7 grid gap-4 text-start md:grid-cols-2">
        <section className="prayer-panel" aria-labelledby="demo-request">
          <h2 id="demo-request" className="mb-3 text-lg text-[#ffcea7]">{labels.request}</h2>
          <blockquote className="dua-text mb-5">{labels.sample}</blockquote>
          {!requestSent && <button type="button" className="btn-sun" onClick={() => setRequestSent(true)}>{labels.send}</button>}
          <div aria-live="polite">
            {requestSent && !prayed && <p className="text-ink-2">{labels.early}</p>}
            {prayed && <p className="flex gap-2 text-[#ffcea7]"><Check size={19} aria-hidden="true" />{labels.received}</p>}
          </div>
          {prayed && (
            <button type="button" className="btn-ghost mt-4" disabled={thanked} onClick={() => setThanked(true)}>
              {thanked ? gratitude.reward[locale] : labels.reply}
            </button>
          )}
        </section>

        <section className="prayer-panel" aria-labelledby="demo-reader">
          <h2 id="demo-reader" className="mb-3 flex items-center gap-2 text-lg text-[#ffcea7]"><Sunset size={20} aria-hidden="true" />{labels.reader}</h2>
          <div className="flex items-center gap-3">
            <input aria-label={locale === "ar" ? "معاينة توقيت لندن" : "Preview time in London"} className="min-h-11 min-w-0 flex-1 accent-[#ffbb8a]"
              type="range" min="-90" max="90" value={minuteOffset} disabled={prayed}
              aria-valuetext={clock.format(instant)} onChange={(event) => setMinuteOffset(Number(event.target.value))} />
            <output className="tabular-nums"><bdi>{clock.format(instant)}</bdi></output>
          </div>
          {!prayed && <button type="button" className="btn-ghost mt-2" disabled={!requestSent} onClick={() => setMinuteOffset(0)}>{labels.advance}</button>}
          {(matched || prayed) && (
            <div className="mt-5">
              {!prayed && <p className="mb-4 text-sm text-ink-2">{labels.matched}</p>}
              <VerseBlock category="healing" night compact />
              <div className="mt-3">
                <HoldButton label={t.pray.hold} holdingLabel={t.pray.holding}
                  doneLabel={t.pray.ameen} doneSub={t.pray.ameenSub}
                  duration={reduced ? 900 : 1800} done={prayed} onComplete={() => setPrayed(true)} />
              </div>
              {!prayed && <button type="button" className="quiet-link min-h-11" onClick={() => setPrayed(true)}>{t.pray.tap}</button>}
              {thanked && <p role="status" className="mt-4 text-[#ffcea7]">{labels.note} «{gratitude.reward[locale]}»</p>}
            </div>
          )}
        </section>
      </div>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <button type="button" className="btn-ghost" onClick={restart}><RotateCcw size={16} aria-hidden="true" />{labels.restart}</button>
        <Link href="/" className="btn-sun">{labels.live}<ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
    </Scene>
  );
}
