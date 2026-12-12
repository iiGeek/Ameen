import "server-only";

import { cookies, headers } from "next/headers";

import { DICTS, fromAcceptLanguage, isLocale, type Locale } from "@/lib/i18n";

export async function getLocale(): Promise<Locale> {
  const c = (await cookies()).get("lang")?.value;
  if (isLocale(c)) return c;
  return fromAcceptLanguage((await headers()).get("accept-language"));
}

export async function getDict() {
  const locale = await getLocale();
  return { locale, t: DICTS[locale] };
}
