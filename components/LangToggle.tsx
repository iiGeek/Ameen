"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { useLocale } from "@/components/LocaleProvider";

export function LangToggle({ className = "" }: { className?: string }) {
  const { locale, t } = useLocale();
  const router = useRouter();
  const [pending, start] = useTransition();
  const next = locale === "ar" ? "en" : "ar";
  return (
    <button
      type="button"
      lang={next}
      aria-label={t.nav.lang}
      title={t.nav.lang}
      data-target={pending ? locale : next}
      aria-busy={pending}
      disabled={pending}
      onClick={() => {
        document.cookie = `lang=${next}; path=/; max-age=31536000; samesite=lax`;
        start(() => router.refresh());
      }}
      className={`lang-toggle ${className}`}
    >
      <svg viewBox="0 0 36 32" aria-hidden="true">
        <g className="translate-arrows" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 5h6a7 7 0 0 1 7 7m-4-3 4 3 3-4M19 27h-6a7 7 0 0 1-7-7m4 3-4-3-3 4" />
        </g>
        <text x="3" y="15" fill="currentColor" fontFamily="Arial" fontSize="16" fontWeight="600">A</text>
        <text x="25" y="25" textAnchor="middle" fill="currentColor" fontFamily="Readex" fontSize="17">ع</text>
      </svg>
    </button>
  );
}
