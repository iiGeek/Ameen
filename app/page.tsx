import { ArrowUpRight, ArrowRight, ChevronDown } from "lucide-react";
import Link from "next/link";

import { Bay } from "@/components/Bay";
import { VerseBlock } from "@/components/VerseBlock";
import { PhaseLine } from "@/components/PhaseLine";
import { SunsetMap } from "@/components/SunsetMap";
import { getDict } from "@/lib/locale-server";
import { isRamadan } from "@/lib/sun";

export default async function Home({ searchParams }: { searchParams: Promise<{ ramadan?: string }> }) {
  const { t, locale } = await getDict();
  const { ramadan } = await searchParams;
  const ramadanOn = isRamadan(new Date(), ramadan === "1");
  const title = ramadanOn ? t.home.titleRamadan : t.home.title;
  return (
    <>
      <link rel="preload" as="image" href="/art/bay-dusk.webp" />
      <section className="scene bay-home">
        <Bay />
        <div className="scene-copy">
          <h1 className="scene-title home-title" aria-label={title.replace("\n", " ")}>
            {title.split("\n").map((line, row) => (
              <span className="title-line" key={line}>
                {line.split(" ").map((word, index, words) => (
                  <span key={index}>
                    {index > 0 && " "}
                    <span
                      className={row === 1 && index === words.length - 1 ? "title-word title-light" : "title-word"}
                      style={{ animationDelay: (120 + row * 260 + index * 65) + "ms" }}
                    >{word}</span>
                  </span>
                ))}
                {row === 0 && " "}
              </span>
            ))}
          </h1>
          <PhaseLine />
          <div className="home-actions">
            <Link href="/pray" className="home-pray">
              {t.home.pray}
              <ArrowRight aria-hidden="true" />
            </Link>
            <Link href="/ask" className="home-ask">{t.home.ask}</Link>
          </div>
        </div>
        <a className="bay-down" href="#sunset-map" aria-label={locale === "ar" ? "انتقل إلى خريطة الغروب" : "Go to the sunset map"}>
          <ChevronDown aria-hidden="true" />
        </a>
      </section>
      <section className="map-home" id="sunset-map">
        <SunsetMap />
      </section>
      <section className="home-verse">
        <VerseBlock category="other" night />
        <div className="mx-auto mt-6 text-center">
          <Link href="/demo" className="btn-ghost">{locale === "ar" ? "جرّب رحلة دعاء" : "Try the dua journey"}</Link>
        </div>
      </section>
      <figure className="hadith">
        <p>{t.home.hadithIntro}</p>
        <blockquote lang={locale}>{t.home.hadith}</blockquote>
        <figcaption>
          <a
            href={`https://hadeethenc.com/${locale}/browse/hadith/3219`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.home.hadithRef}
            <ArrowUpRight aria-hidden="true" />
          </a>
        </figcaption>
      </figure>
    </>
  );
}
