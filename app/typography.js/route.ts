import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

export const dynamic = "force-static";

// Package the original faces together. Never publish standalone font URLs.
export async function GET() {
  const faces = [["Regular", 400], ["Bold", 700], ["Black", 900], ["Light", 300]] as const;
  const dir = join(process.cwd(), "private", "thmanyah");
  const headers = { "Content-Type": "text/javascript; charset=utf-8" };
  const files = await Promise.all(faces.map(([name]) =>
    readFile(join(dir, `thmanyah_serif_display_${name}.otf`)).catch((error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") return null;
      throw error;
    })
  ));
  if (files.some(file => !file)) return new Response("// Using fallback typography.", { headers });

  const originals = files.filter(file => file !== null);
  const index = originals.map((file, i) => [faces[i]![1], file.length]);
  const bundle = gzipSync(Buffer.concat(originals), { level: 9 }).toString("base64");
  return new Response(`(async () => {
    if (!("DecompressionStream" in window) || !document.fonts) return;
    const data = Uint8Array.from(atob("${bundle}"), c => c.charCodeAt(0));
    const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream("gzip"));
    const bytes = await new Response(stream).arrayBuffer();
    let offset = 0;
    for (const [weight, length] of ${JSON.stringify(index)}) {
      const face = new FontFace("Thmanyah Serif Display", bytes.slice(offset, offset + length), {
        weight: String(weight), display: "swap"
      });
      document.fonts.add(face);
      offset += length;
    }
  })().catch(() => console.warn("Using fallback typography."));`, { headers });
}
