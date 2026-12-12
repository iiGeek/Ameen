"use client";

import { createContext, useContext } from "react";

import { DICTS, dirOf, type Dict, type Locale } from "@/lib/i18n";

type Ctx = { locale: Locale; t: Dict; dir: "rtl" | "ltr" };
const LocaleContext = createContext<Ctx>({ locale: "en", t: DICTS.en, dir: "ltr" });

export function LocaleProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <LocaleContext.Provider value={{ locale, t: DICTS[locale], dir: dirOf(locale) }}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  return useContext(LocaleContext);
}
