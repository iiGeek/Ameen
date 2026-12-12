"use client";

import { HandHeart, House, PenLine, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useLocale } from "@/components/LocaleProvider";

export function BottomNav() {
  const { t } = useLocale();
  const path = usePathname();
  if (path.startsWith("/pray") || path.startsWith("/d/")) return null;
  const items = [
    { href: "/", label: t.nav.home, Icon: House },
    { href: "/pray", label: t.nav.pray, Icon: HandHeart },
    { href: "/ask", label: t.nav.ask, Icon: PenLine },
    { href: "/me", label: t.nav.mine, Icon: Sparkles },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 px-3 md:hidden" style={{ paddingBottom: "calc(var(--safe-b) + 10px)" }} aria-label={t.brand.name}>
      <div className="mx-auto grid w-full max-w-md grid-cols-4 rounded-[24px] bg-paper p-1.5 text-ink-paper shadow-[0_18px_50px_-24px_rgb(0_0_0/0.8)]">
        {items.map(({ href, label, Icon }) => {
          const active = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-[18px] py-1.5 text-[0.72rem] ${active ? "bg-ink-paper text-paper" : "text-muted-paper"}`}
            >
              <Icon size={20} strokeWidth={1.6} />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
