import type { Metadata, Viewport } from "next";

import "./globals.css";

import { Header } from "@/components/Header";
import { LocaleProvider } from "@/components/LocaleProvider";
import { dirOf } from "@/lib/i18n";
import { getDict } from "@/lib/locale-server";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale } = await getDict();
  return {
    metadataBase: new URL(SITE),
    title: { default: t.meta.title, template: `%s · ${t.brand.name}` },
    description: t.meta.description,
    applicationName: t.brand.name,
    openGraph: {
      title: t.meta.title,
      description: t.meta.description,
      type: "website",
      locale: locale === "ar" ? "ar_AR" : "en_US",
      images: [{ url: locale === "ar" ? "/og-ar.png" : "/og-en.png", width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", title: t.meta.title, description: t.meta.description, images: [locale === "ar" ? "/og-ar.png" : "/og-en.png"] },
    appleWebApp: { capable: true, title: t.brand.name, statusBarStyle: "black-translucent" },
  };
}

export const viewport: Viewport = {
  themeColor: "#120c09",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale, t } = await getDict();
  return (
    <html lang={locale} dir={dirOf(locale)} suppressHydrationWarning>
      <head>
        {locale === "ar" ? (
          <script async src="/typography.js" />
        ) : (
          <>
            <link rel="preload" href="/fonts/readex-lat.woff2" as="font" type="font/woff2" crossOrigin="" />
            <link rel="preload" href="/fonts/playfair-400.woff2" as="font" type="font/woff2" crossOrigin="" />
            <script defer src="/typography.js" />
          </>
        )}
      </head>
      <body>
        <LocaleProvider locale={locale}>
          <a href="#content" className="skip-link">{t.nav.skip}</a>
          <Header />
          <main id="content">{children}</main>
        </LocaleProvider>
      </body>
    </html>
  );
}
