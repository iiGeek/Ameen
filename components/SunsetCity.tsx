"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { CITIES, cityById, type City } from "@/lib/cities";

const storageKey = "ameen.sunset-city";
const changeEvent = "ameen:sunset-city";

export function useSunsetCity() {
  const [city, setCity] = useState<City | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => {
      try { setCity(cityById(localStorage.getItem(storageKey))); } catch { /* storage unavailable */ }
      setReady(true);
    };
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(changeEvent, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(changeEvent, sync);
    };
  }, []);

  function select(id: string) {
    setCity(cityById(id));
    try {
      if (id) localStorage.setItem(storageKey, id);
      else localStorage.removeItem(storageKey);
      window.dispatchEvent(new Event(changeEvent));
    } catch { /* retain the selection for this visit */ }
  }

  return { city, ready, select };
}

export function SunsetCitySelect({ city, onChange, disabled }: {
  city: City | null;
  onChange: (id: string) => void;
  disabled?: boolean;
}) {
  const { locale } = useLocale();
  const options = [...CITIES].sort((a, b) => a[locale].localeCompare(b[locale], locale));
  const label = locale === "ar" ? "اختر مدينتك" : "Choose your city";
  return (
    <select
      aria-label={label}
      className="min-h-11 max-w-full rounded-lg border border-white/30 bg-[#201a38] px-3 text-sm text-white"
      value={city?.id ?? ""}
      onChange={(event) => onChange(event.target.value)}
      disabled={disabled}
    >
      <option value="">{label}</option>
      {options.map((option) => <option key={option.id} value={option.id}>{option[locale]}</option>)}
    </select>
  );
}
