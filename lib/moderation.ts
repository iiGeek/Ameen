// Mirrors the database check so people get instant feedback. The database decides.
const BLOCKED = new Set([
  "كس","كسك","كسمك","كسختك","زب","زبي","زبك","نيك","نيكه","منيوك","متناك","شرموط","شرموطه",
  "قحبه","قحاب","عاهره","خول","طيز","طيزك","لوطي","سكس","بورن",
  "fuck","fucking","fucker","shit","bitch","cunt","dick","pussy","porn","sex","sexy","nude","nudes",
  "whore","slut","asshole","bastard","nigger","nigga","faggot","rape",
]);

export function normalize(text: string): string {
  return text
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .toLowerCase();
}

export function isBlocked(text: string): boolean {
  for (const t of normalize(text).split(/[^\p{L}]+/u)) {
    if (!t) continue;
    if (BLOCKED.has(t)) return true;
    if (t.startsWith("وال") && BLOCKED.has(t.slice(3))) return true;
    if (t.startsWith("ال") && BLOCKED.has(t.slice(2))) return true;
    if (t.startsWith("و") && BLOCKED.has(t.slice(1))) return true;
  }
  return false;
}

export function hasContact(text: string): boolean {
  const latin = text.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
  return (
    /(https?:\/\/|www\.|\.(com|net|org|io|me|ly|app)\b|@[a-z0-9_]{3,}|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})/i.test(text) ||
    /\+?[0-9][0-9 \-]{6,}[0-9]/.test(latin)
  );
}
