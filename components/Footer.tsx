import Link from "next/link";

import { LogoMark } from "@/components/Logo";
import type { Dict } from "@/lib/i18n";

export function Footer({ t }: { t: Dict }) {
  return (
    <footer className="mx-auto mt-20 max-w-6xl px-5 pb-8 md:px-8">
      <div className="flex flex-col items-start justify-between gap-5 border-t border-line pt-8 text-[0.9rem] text-ink-2 md:flex-row md:items-center">
        <div className="flex items-center gap-3">
          <LogoMark size={42} />
          <span>{t.home.footer}</span>
        </div>
        <div className="flex gap-5">
          <Link href="/about" className="hover:text-ink">{t.nav.about}</Link>
          <Link href="/pray" className="hover:text-ink">{t.nav.pray}</Link>
          <Link href="/me" className="hover:text-ink">{t.nav.mine}</Link>
        </div>
      </div>
    </footer>
  );
}
