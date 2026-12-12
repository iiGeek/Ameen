"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";
import { gratitude, type Gratitude } from "@/lib/gratitude";
import { deviceToken } from "@/lib/identity";
import { rpc } from "@/lib/supabase";

export function GratitudeNote({ id, owner, prayed }: {
  id: string;
  owner: boolean;
  prayed: boolean;
}) {
  const { locale } = useLocale();
  const [message, setMessage] = useState<Gratitude | null>(null);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!owner && !prayed) return;
    let active = true;
    rpc<Gratitude | null>("get_dua_gratitude", { p_token: deviceToken(), p_dua: id })
      .then((data) => {
        if (!active) return;
        setMessage(data);
        setReady(true);
      })
      .catch(() => { /* older deployments have no gratitude function */ });
    return () => { active = false; };
  }, [id, owner, prayed]);

  async function send(note: Gratitude) {
    setSaving(true);
    setFailed(false);
    try {
      setMessage(await rpc<Gratitude>("set_dua_gratitude", { p_token: deviceToken(), p_dua: id, p_message: note }));
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  if (!ready || (!owner && !message)) return null;

  return (
    <section className="mt-5 rounded-xl border border-[#ffbf9b55] bg-[#33233d] p-4 text-[#ffe8d8]">
      <p className="mb-2 flex items-center gap-2 text-sm">
        <Heart size={16} aria-hidden="true" />
        {owner
          ? (locale === "ar" ? "كلمة لمن دعا لك" : "A note for those who prayed for you")
          : (locale === "ar" ? "كلمة امتنان من صاحب الطلب" : "A thank-you from the person you prayed for")}
      </p>
      {message ? (
        <p role="status">{gratitude[message][locale]}</p>
      ) : (
        <>
          <p className="mb-3 text-sm text-[#ebcfdb]">{locale === "ar" ? "اختر عبارة تظهر فقط لمن دعا لك." : "Choose a note only people who prayed for you can see."}</p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(gratitude) as Gratitude[]).map((note) => (
              <button className="btn-ghost" key={note} type="button" onClick={() => void send(note)} disabled={saving}>
                {gratitude[note][locale]}
              </button>
            ))}
          </div>
          {failed && <p role="alert" className="mt-2">{locale === "ar" ? "تعذّر الحفظ. حاول مجددًا." : "Could not save your note. Try again."}</p>}
        </>
      )}
    </section>
  );
}
