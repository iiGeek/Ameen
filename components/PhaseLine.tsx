"use client";

import { useEffect, useState } from "react";
import { Sunset } from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";
import { SunsetCitySelect, useSunsetCity } from "@/components/SunsetCity";
import { formatDuration } from "@/lib/i18n";
import { sunsetAt } from "@/lib/sun";

const minute = 60_000;

export function PhaseLine() {
  const { locale } = useLocale();
  const { city, select, locate, retrying } = useSunsetCity();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const timer = window.setInterval(update, 15_000);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  const sunsets = city && now !== null
    ? [-1, 0, 1].map((day) => sunsetAt(city, new Date(now + day * 1440 * minute)))
    : [];
  const upcoming = sunsets.find((sunset) => sunset && now !== null && +sunset > now);
  const remaining = upcoming && now !== null ? +upcoming - now : null;
  const duringSunset = sunsets.some((sunset) => sunset && now !== null && now >= +sunset && now - +sunset <= 40 * minute);
  const approaching = remaining !== null && remaining <= 45 * minute;
  const timing = duringSunset
    ? (locale === "ar" ? "غربت الشمس في مدينتك" : "The sun has set in your city")
    : remaining !== null
      ? (locale === "ar" ? "بقي على الغروب " : "Sunset in ") + formatDuration(remaining, locale)
      : city && now !== null
        ? (locale === "ar" ? "لا يوجد وقت غروب قريب لهذه المدينة" : "No upcoming sunset for this city")
        : null;

  return (
    <div className="home-sunset" data-warm={duringSunset || approaching ? "true" : undefined}>
      <SunsetCitySelect city={city} onChange={select} onLocate={locate} locating={retrying} />
      {timing && <p className="home-sunset-time"><Sunset size={16} aria-hidden="true" />{timing}</p>}
    </div>
  );
}
