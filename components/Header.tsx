"use client";

import { BookOpen, Info } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { LangToggle } from "@/components/LangToggle";
import { useLocale } from "@/components/LocaleProvider";
import { Wordmark } from "@/components/Logo";
import { SunsetMark } from "@/components/SunsetMark";

export function Header() {
  const { t, locale } = useLocale();
  const path = usePathname();
  const links = [
    { href: "/about", label: t.nav.about, Icon: Info },
    { href: "/me", label: t.nav.mine, Icon: BookOpen },
  ];
  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-30" style={{ paddingTop: "max(0.6rem, var(--safe-t))" }}>
      <div className="site-bar pointer-events-auto mx-auto flex max-w-6xl items-center justify-between text-[#f7f1e8]">
        <Link href="/" className="brand-link" aria-label={t.brand.name} aria-current={path === "/" ? "page" : undefined}>
          <SunsetMark />
          <Wordmark locale={locale} />
        </Link>
        <nav aria-label={t.brand.name}>
          {links.map(({ href, label, Icon }) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined} aria-label={label}>
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </Link>
          ))}
          {path === "/" && <span id="map-action" />}
          <LangToggle />
        </nav>
      </div>
    </header>
  );
}
