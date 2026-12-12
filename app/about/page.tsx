import type { Metadata } from "next";
import Link from "next/link";

import { Scene } from "@/components/Scene";
import { getDict } from "@/lib/locale-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDict();
  return { title: t.about.title };
}

export default async function AboutPage() {
  const { t } = await getDict();
  return (
    <>
      <Scene name="hero">
      <article className="about-copy text-start">
        <h1 className="scene-title section-title text-start">{t.about.title}</h1>
        <p className="scene-sub text-start">{t.about.lead}</p>

        <div className="mt-8 space-y-8 text-start">
          {t.about.sections.map((s) => (
            <section key={s.t}>
              <h2 className="font-[family-name:var(--font-display)] text-[1.6rem] text-[#f6e2b8]">{s.t}</h2>
              <p className="mt-2 text-[1.02rem] leading-relaxed text-[#f7f1e8]/90">{s.d}</p>
            </section>
          ))}
          <section>
            <h2 className="text-[0.85rem] text-[#f6e2b8]">{t.about.sources}</h2>
            <p className="mt-2 text-[0.98rem] leading-relaxed">{t.about.sourcesBody}</p>
            <p className="mt-4 text-[0.9rem] text-[#f7f1e8]/75">
              {t.about.builtFor} {t.about.open}
            </p>
          </section>
        </div>

        <div className="mt-12 flex flex-wrap gap-3">
          <Link href="/pray" className="cta">{t.home.pray}</Link>
        </div>
      </article>
      </Scene>
    </>
  );
}
