import type { Metadata } from "next";
import { SunsetDemo } from "@/components/SunsetDemo";
import { getDict } from "@/lib/locale-server";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getDict();
  return { title: locale === "ar" ? "جولة آمين" : "Try the Ameen demo" };
}

export default function DemoPage() {
  return <SunsetDemo />;
}
