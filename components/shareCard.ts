import { formatNumber, type Locale } from "@/lib/i18n";

type Card = {
  locale: Locale;
  count: number;
  line: string;
  blessing: string;
  brand: string;
  url: string;
};

/** A 4:5 card drawn in canvas so Arabic shaping stays in the browser, with no extra library. */
export async function shareCardPng(card: Card): Promise<Blob> {
  await document.fonts.ready;
  const arabic = card.locale === "ar";
  const family = arabic ? '"Thmanyah Serif Display", Readex, Amiri, serif' : "Readex, sans-serif";
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");

  const sky = ctx.createLinearGradient(0, 0, 0, 1350);
  sky.addColorStop(0, "#070d18");
  sky.addColorStop(0.62, "#121c30");
  sky.addColorStop(1, "#c46a32");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1080, 1350);

  const mark = new Image();
  mark.src = "/icon.svg";
  await mark.decode();
  ctx.drawImage(mark, 430, 80, 220, 220);

  ctx.direction = card.locale === "ar" ? "rtl" : "ltr";
  ctx.textAlign = "center";
  ctx.fillStyle = "#f3ebdd";
  ctx.font = `${arabic ? 900 : 600} 220px ${family}`;
  ctx.fillText(formatNumber(card.count, card.locale), 540, 560);

  ctx.font = `400 46px ${family}`;
  wrap(ctx, card.line, 540, 660, 860, 62);

  ctx.fillStyle = "#e7c27a";
  ctx.font = arabic ? `700 64px ${family}` : "400 64px Amiri, serif";
  ctx.fillText(card.blessing, 540, 980);

  ctx.fillStyle = "#f3ebdd";
  ctx.font = `${arabic ? 900 : 500} 36px ${family}`;
  ctx.fillText(card.brand, 540, 1188);
  ctx.font = "400 28px Readex, sans-serif";
  ctx.fillStyle = "rgba(243,235,221,0.8)";
  ctx.fillText(card.url.replace(/^https?:\/\//, ""), 540, 1240);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("png");
  return blob;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lineHeight: number) {
  const words = text.split(" ");
  let line = "";
  let yy = y;
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > max && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else line = next;
  }
  if (line) ctx.fillText(line, x, yy);
}

export async function shareOrSave(blob: Blob, text: string, url: string): Promise<"shared" | "saved"> {
  const file = new File([blob], "ameen.png", { type: "image/png" });
  if (typeof navigator.share === "function" && navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], text, url });
    return "shared";
  }
  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download = "ameen.png";
  a.click();
  URL.revokeObjectURL(href);
  return "saved";
}
