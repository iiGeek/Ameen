import Link from "next/link";

import { LogoMark } from "@/components/Logo";
import { getDict } from "@/lib/locale-server";

export default async function NotFound() {
  const { t } = await getDict();
  return (
    <div className="mx-auto grid min-h-[70vh] max-w-md place-items-center px-5 text-center">
      <div>
        <LogoMark size={72} className="mx-auto" />
        <h1 className="display mt-6 text-[2.3rem]">{t.notFound.title}</h1>
        <p className="mt-2 text-ink-2">{t.notFound.sub}</p>
        <Link href="/" className="btn-sun mt-8 inline-flex h-12 items-center rounded-full px-6">{t.notFound.home}</Link>
      </div>
    </div>
  );
}
