import type { Metadata } from "next";

import { PrayFlow } from "@/components/PrayFlow";
import { getDict } from "@/lib/locale-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDict();
  return { title: t.pray.title };
}

export default function PrayPage() {
  return <PrayFlow />;
}
