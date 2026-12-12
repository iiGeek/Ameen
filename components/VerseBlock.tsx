"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useLocale } from "@/components/LocaleProvider";
import type { Category } from "@/lib/i18n";
import { verseAudio, verseFor } from "@/lib/quran";

export function VerseBlock({
  category,
  compact = false,
  night = false,
}: {
  category: Category;
  compact?: boolean;
  night?: boolean;
}) {
  const { t, locale } = useLocale();
  const v = verseFor(category);
  const audio = useRef<HTMLAudioElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setPlaying(false);
    setFailed(false);
    return () => {
      audio.current?.pause();
      audio.current = null;
    };
  }, [category]);

  const toggle = () => {
    setFailed(false);
    if (!audio.current) {
      audio.current = new Audio(verseAudio(v));
      audio.current.onended = () => setPlaying(false);
      audio.current.onerror = () => {
        setPlaying(false);
        setFailed(true);
      };
    }
    if (playing) {
      audio.current.pause();
      setPlaying(false);
    } else {
      void audio.current
        .play()
        .then(() => setPlaying(true))
        .catch(() => {
          setPlaying(false);
          setFailed(true);
        });
    }
  };

  const ref =
    locale === "ar"
      ? `${v.nameAr} · ${new Intl.NumberFormat("ar-EG").format(v.ayah)}`
      : `${v.nameEn} ${v.surah}:${v.ayah}`;
  return (
    <figure className={night ? "verse-night" : `rounded-2xl bg-paper-2 ${compact ? "p-4" : "p-5"}`}>
      <div className="flex items-center justify-between gap-3">
        <figcaption className="text-[0.78rem] text-muted-paper">
          <a
            className="verse-source"
            href={`https://quran.com/${v.surah}/${v.ayah}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.card.quran} · <bdi>{ref}</bdi> ↗
          </a>
        </figcaption>
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? t.card.pause : t.card.play}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-ink-paper text-paper"
        >
          {playing ? <Pause size={15} /> : <Play size={15} className="ms-0.5" />}
        </button>
      </div>
      <p
        lang="ar"
        dir="rtl"
        className={`quran mt-2 text-ink-paper ${compact ? "text-[1.35rem]" : "text-[1.7rem]"}`}
      >
        {v.text}
      </p>
      {locale === "en" && <p className="mt-2 text-[0.98rem] leading-relaxed text-muted-paper">{v.en}</p>}
      {failed && (
        <p role="status">
          {locale === "ar"
            ? "تعذّر تشغيل التلاوة. افتح رابط الآية للاستماع."
            : "Audio unavailable. Open the verse link to listen."}
        </p>
      )}
    </figure>
  );
}
