import lights from "@/data/lights.json";
import { clamp, latitude, project, RAD, sunsetArc, wrap } from "@/lib/solar-map";
import { subsolarPoint } from "@/lib/solar-map";

export type View = { x: number; y: number; scale: number };
export type Pin = { lat: number; lng: number };
const points = lights.map(([lat, lng, rank]) => ({ ...project(lat!, lng!), rank: rank! }));
const colors = [
  [-1, 58, 86, 159],
  [-0.44, 74, 103, 183],
  [-0.22, 108, 117, 195],
  [-0.1, 203, 130, 173],
  [-0.0145, 255, 224, 153],
  [0.08, 255, 156, 132],
  [0.32, 248, 173, 181],
  [0.66, 245, 204, 220],
  [1, 255, 239, 213],
];
const palette = Array.from({ length: 2049 }, (_, i) => {
  const v = i / 1024 - 1;
  const idx = colors.findIndex((c) => c[0]! >= v);
  const a = colors[Math.max(0, idx - 1)]!,
    b = colors[idx]!;
  const t = (v - a[0]!) / (b[0]! - a[0]! || 1);
  return [1, 2, 3].map((k) => Math.round(a[k]! + (b[k]! - a[k]!) * t));
});

// Solar altitude is evaluated in geographic coordinates, never in screen space.
function shade(layer: HTMLCanvasElement, view: View, w: number, h: number, sun: Pin) {
  const sw = Math.min(640, Math.ceil(w / 2)),
    sh = Math.min(480, Math.ceil(h / 2));
  if (layer.width !== sw || layer.height !== sh) {
    layer.width = sw;
    layer.height = sh;
  }
  const ctx = layer.getContext("2d")!;
  const pixels = ctx.createImageData(sw, sh);
  const angle = Array.from(
    { length: sw },
    (_, i) => (view.x - 0.5 + (((i + 0.5) / sw - 0.5) * w) / view.scale) * 2 * Math.PI - sun.lng * RAD,
  );
  const cos = angle.map(Math.cos),
    dawnWeight = angle.map((v) => clamp(0.5 - Math.sin(v) * 3, 0, 1));
  for (let j = 0; j < sh; j++) {
    const lat = latitude(view.y + (((j + 0.5) / sh - 0.5) * h) / view.scale) * RAD;
    const a = Math.sin(lat) * Math.sin(sun.lat * RAD),
      b = Math.cos(lat) * Math.cos(sun.lat * RAD);
    for (let i = 0; i < sw; i++) {
      const v = a + b * cos[i]!;
      const rgb = palette[clamp(Math.round((1 + v) * 1024), 0, 2048)]!;
      const k = (j * sw + i) * 4;
      const dawn = dawnWeight[i]! * Math.max(0, 1 - Math.abs(v) * 3);
      pixels.data[k] = rgb[0]! * (1 - 0.34 * dawn);
      pixels.data[k + 1] = rgb[1]! * (1 - 0.16 * dawn);
      pixels.data[k + 2] = rgb[2]! + dawn * 38;
      pixels.data[k + 3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
}

const arcs = new WeakMap<HTMLCanvasElement, { lat: number; path: Path2D }>();

function eveningPath(canvas: HTMLCanvasElement, lat: number) {
  const cached = arcs.get(canvas);
  if (cached?.lat === lat) return cached.path;
  const path = new Path2D();
  for (const p of sunsetArc(lat)) path.lineTo(p.x, p.y);
  arcs.set(canvas, { lat, path });
  return path;
}

export function paintAtlas(
  canvas: HTMLCanvasElement,
  layer: HTMLCanvasElement,
  atlas: HTMLImageElement,
  view: View,
  date: Date,
  pin: Pin | null,
  activity: Pin[] | null,
) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h || !atlas.naturalWidth) return;
  const dpr = Math.min(devicePixelRatio, 2, 4096 / Math.max(w, h));
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const c = canvas.getContext("2d", { alpha: false })!;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const sun = subsolarPoint(date),
    size = view.scale;
  const screenX = (x: number) => w / 2 + (wrap(x - view.x + 0.5) - 0.5) * size;
  const screenY = (y: number) => h / 2 + (y - view.y) * size;
  const left = w / 2 - view.x * size,
    top = screenY(0);
  c.fillStyle = "#10162b";
  c.fillRect(0, 0, w, h);
  for (let x = left - size; x < w; x += size) {
    if (x + size > 0) c.drawImage(atlas, x, top, size, size);
  }
  shade(layer, view, w, h, sun);
  c.globalCompositeOperation = "multiply";
  c.drawImage(layer, 0, 0, w, h);
  c.globalCompositeOperation = "source-over";
  // Fine graticule in projected coordinates, continuous across the date line.
  c.beginPath();
  const step = size > 3500 ? 5 : 15;
  for (let lon = -180; lon < 180; lon += step) {
    const x = screenX(lon / 360 + 0.5);
    c.moveTo(x, 0);
    c.lineTo(x, h);
  }
  for (let lat = -75; lat <= 75; lat += step) {
    const y = screenY(project(lat, 0).y);
    c.moveTo(0, y);
    c.lineTo(w, y);
  }
  c.lineWidth = 0.65;
  c.strokeStyle = "#ffeddb18";
  c.stroke();
  const unit = clamp(w / 1440, 0.9, 2.4);
  const dot = (x: number, y: number, r: number, color: string) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, 2 * Math.PI);
    c.fill();
  };
  const glow = (x: number, y: number, r: number, color: string) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(255,151,68,0)");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  };
  if (!activity)
    for (const p of points) {
      const x = screenX(p.x),
        y = screenY(p.y);
      if (x < 0 || x > w || y < 0 || y > h) continue;
      const r = Math.max(0.45, p.rank / 14) * unit;
      if (p.rank >= 11) glow(x, y, 6 * r, "#ffaf5366");
      dot(x, y, r, "#ffe9aeb0");
    }
  // Apply the same translation and scale as the terrain, including world copies.
  const wave = new Path2D();
  const arc = eveningPath(canvas, sun.lat);
  const start = left + (sun.lng / 360 + 0.5) * size;
  for (let x = start - size; x < w + 64; x += size) {
    if (x + size / 2 < -64) continue;
    wave.addPath(arc, new DOMMatrix([size, 0, 0, size, x, top]));
  }
  c.save();
  c.lineJoin = "round";
  c.lineCap = "round";
  c.globalCompositeOperation = "screen";
  c.shadowColor = "#ffb34c";
  c.shadowBlur = 14 * unit * dpr;
  c.strokeStyle = "#ff794438";
  c.lineWidth = 24 * unit;
  c.stroke(wave);
  c.strokeStyle = "#ffb66188";
  c.lineWidth = 5 * unit;
  c.stroke(wave);
  c.strokeStyle = "#fff0b2";
  c.lineWidth = 1.45 * unit;
  c.stroke(wave);
  c.restore();
  const solar = project(sun.lat, sun.lng),
    sx = screenX(solar.x),
    sy = screenY(solar.y);
  glow(sx, sy, 92 * unit, "#ffb744e6");
  glow(sx, sy, 34 * unit, "#fff39c");
  dot(sx, sy, 10 * unit, "#fffad5");
  for (const radius of [16, 23]) {
    c.beginPath();
    c.arc(sx, sy, radius * unit, 0, Math.PI * 2);
    c.strokeStyle = "#ffefad80";
    c.lineWidth = 0.8;
    c.stroke();
  }
  for (const point of activity ?? []) {
    const p = project(point.lat, point.lng);
    const x = screenX(p.x),
      y = screenY(p.y);
    dot(x, y, 10 * unit, "#14213888");
    dot(x, y, 6 * unit, "#123f4b");
    dot(x, y, 4 * unit, "#8cffe2");
  }
  if (pin) {
    const p = project(pin.lat, pin.lng),
      x = screenX(p.x),
      y = screenY(p.y);
    dot(x, y, 10 * unit, "#25182c");
    dot(x, y, 7 * unit, "#fff2cd");
    dot(x, y, 4 * unit, "#c15132");
  }
  return { sx, sy, unit };
}
