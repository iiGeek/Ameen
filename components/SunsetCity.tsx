"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { LocateFixed } from "lucide-react";
import { detectSunsetCity, retrySunsetCity } from "@/lib/geo";
import { CITIES, cityById, type City } from "@/lib/cities";

const storageKey = "ameen.sunset-city";
const changeEvent = "ameen:sunset-city";

let manualCity: City | null = null;

function readCity() {
  try { return cityById(localStorage.getItem(storageKey)); }
  catch { return manualCity; }
}

export function useSunsetCity() {
  const [chosen, setChosen] = useState<City | null>(null);
  const [detected, setDetected] = useState<City | null>(null);
  const [finished, setFinished] = useState(false);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    let active = true;
    const sync = () => {
      const saved = readCity();
      setChosen(saved);
      if (!saved) void detectSunsetCity().then((city) => {
        if (!active) return;
        setDetected(city);
        setFinished(true);
      });
    };
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(changeEvent, sync);
    return () => {
      active = false;
      window.removeEventListener("storage", sync);
      window.removeEventListener(changeEvent, sync);
    };
  }, []);

  function select(id: string) {
    const city = cityById(id);
    manualCity = city;
    setChosen(city);
    try {
      if (city) localStorage.setItem(storageKey, city.id);
      else localStorage.removeItem(storageKey);
    } catch { /* storage unavailable */ }
    window.dispatchEvent(new Event(changeEvent));
  }

  async function locate() {
    setRetrying(true);
    const city = await retrySunsetCity();
    if (city) select(city.id);
    setRetrying(false);
    return Boolean(city);
  }

  return { city: chosen ?? detected, ready: Boolean(chosen) || finished, select, locate, retrying };
}

export function SunsetCitySelect({ city, onChange, disabled, onLocate, locating }: {
  city: City | null;
  onChange: (id: string) => void;
  disabled?: boolean;
  onLocate?: () => Promise<boolean>;
  locating?: boolean;
}) {
  const { locale } = useLocale();
  const options = [...CITIES].sort((a, b) => a[locale].localeCompare(b[locale], locale));
  const [unavailable, setUnavailable] = useState(false);
  const locateLabel = locale === "ar" ? "استخدم موقعي" : "Use my location";
  const label = locale === "ar" ? "اختر مدينتك" : "Choose your city";
  return (
    <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-2">
    <select
      aria-label={label}
      className="min-h-11 max-w-full rounded-lg border border-white/30 bg-[#201a38] px-3 text-sm text-white"
      value={city?.id ?? ""}
      onChange={(event) => { setUnavailable(false); onChange(event.target.value); }}
      disabled={disabled}
    >
      <option value="">{city ? (locale === "ar" ? "تحديد تلقائي" : "Detect automatically") : label}</option>
      {options.map((option) => <option key={option.id} value={option.id}>{option[locale]}</option>)}
    </select>
    {!city && onLocate && (
      <button type="button" className="inline-grid size-11 place-items-center rounded-lg border border-white/30 bg-[#201a38]"
        aria-label={locateLabel} title={locateLabel} disabled={locating || disabled}
        onClick={() => { setUnavailable(false); void onLocate().then((ok) => setUnavailable(!ok)); }}>
        <LocateFixed size={16} aria-hidden="true" />
      </button>
    )}
    {unavailable && !city && <p role="status" className="basis-full text-sm">{locale === "ar" ? "تعذّر تحديد المدينة. اخترها من القائمة." : "Could not detect your city. Choose it from the list."}</p>}
    </div>
  );
}
