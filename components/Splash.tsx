"use client";

import { SunsetMark } from "@/components/SunsetMark";

import { useLocale } from "@/components/LocaleProvider";

export function Splash({ label, inline = false }: { label?: string; inline?: boolean }) {
  const { t } = useLocale();
  return (
    <div role="status" className={inline ? "sunset-loader" : "sunset-loader loading-screen"}>
      <SunsetMark animated />
      {!inline && <span className="loader-brand">{t.brand.name}</span>}
      <span className="loader-label">{label ?? t.loading}</span>
    </div>
  );
}
