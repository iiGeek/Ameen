"use client";

import { LogoMark } from "@/components/Logo";
import { useLocale } from "@/components/LocaleProvider";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const { t } = useLocale();
  return (
    <div className="mx-auto grid min-h-[60vh] max-w-md place-items-center px-5 text-center">
      <div className="paper rounded-[28px] px-8 py-10">
        <LogoMark size={48} tone="dark" className="mx-auto" />
        <h1 className="display mt-4 text-[1.8rem] text-ink-paper">{t.error.title}</h1>
        <button type="button" onClick={reset} className="btn-sun mt-6 h-12 rounded-full px-6">{t.error.retry}</button>
      </div>
    </div>
  );
}
