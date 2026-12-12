import type { Metadata } from "next";

import { DuaView } from "@/components/DuaView";
import { getDict } from "@/lib/locale-server";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const VIEWER = "0".repeat(64);

async function peek(id: string): Promise<{ body: string; body_alt: string | null; is_general: boolean } | null> {
  if (!UUID.test(id)) return null;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_dua`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, "content-type": "application/json" },
      body: JSON.stringify({ p_token: VIEWER, p_dua: id }),
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const { t, locale } = await getDict();
  const d = await peek(id);
  if (!d?.body) return { title: t.dua.prayFor };
  const text = d.is_general && locale === "en" && d.body_alt ? d.body_alt : d.body;
  const short = [...text].length > 90 ? [...text].slice(0, 88).join("") + "…" : text;
  return { title: `${t.dua.prayFor}`, description: short, openGraph: { title: t.dua.prayFor, description: short } };
}

export default async function DuaPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ new?: string }> }) {
  const { id } = await params;
  const { new: isNew } = await searchParams;
  return <DuaView id={id} isNew={isNew === "1"} />;
}
