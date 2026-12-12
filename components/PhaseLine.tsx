"use client";

import { useEffect, useState } from "react";

import { useLocale } from "@/components/LocaleProvider";
import { getGeo } from "@/lib/geo";
import { fill, formatDuration } from "@/lib/i18n";
import { maghribPhase } from "@/lib/sun";

export function PhaseLine() {
  const { t, locale } = useLocale();
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    const update = () =>
      getGeo().then((geo) => {
        if (!active) return;
        if (geo.lat == null || geo.lng == null) return;
        const phase = maghribPhase(geo.lat, geo.lng);
        if (phase.phase === "now") setText(t.home.phaseNow);
        else if (phase.phase === "after") setText(t.home.phaseAfter);
        else
          setText(
            fill(phase.phase === "soon" ? t.home.phaseSoon : t.home.phaseBefore, {
              time: formatDuration(phase.until, locale),
            }),
          );
      });
    void update();
    const timer = window.setInterval(update, 60000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [locale, t]);
  if (!text) return null;
  return <p className="phase-line">{text}</p>;
}
