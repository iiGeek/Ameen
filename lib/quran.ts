import raw from "@/data/quran.json";
import type { Category } from "@/lib/i18n";

export type Verse = { surah: number; ayah: number; nameAr: string; nameEn: string; text: string; en: string };

const VERSES = raw as Record<Category, Verse>;

export function verseFor(category: Category): Verse {
  return VERSES[category] ?? VERSES.other;
}

/** Mishary Alafasy, one file per ayah, served by Quran.com. */
export function verseAudio(v: Verse): string {
  const pad = (n: number) => String(n).padStart(3, "0");
  return `https://verses.quran.com/Alafasy/mp3/${pad(v.surah)}${pad(v.ayah)}.mp3`;
}
