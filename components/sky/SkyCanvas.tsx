"use client";

import { useEffect, useRef } from "react";

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uSunX;
uniform float uHorizon;
uniform float uReduced;
float hash(vec2 p){
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p){
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float y = uv.y;
  float h = uHorizon;

  vec3 zenith = vec3(0.027, 0.043, 0.09);
  vec3 dusk = vec3(0.16, 0.12, 0.28);
  vec3 ember = vec3(0.93, 0.42, 0.18);
  vec3 gold = vec3(1.0, 0.72, 0.38);
  vec3 ground = vec3(0.045, 0.032, 0.03);

  float up = smoothstep(h - 0.01, h + 0.55, y);
  vec3 sky = mix(ember, dusk, smoothstep(h, h + 0.18, y));
  sky = mix(sky, zenith, smoothstep(h + 0.08, 0.98, y));
  vec3 col = mix(ground, sky, smoothstep(h - 0.03, h + 0.015, y));

  float drift = uReduced > 0.5 ? 0.0 : uTime * 0.008;
  float n = noise(vec2(uv.x * 3.2 + drift, (y - h) * 7.0));
  float n2 = noise(vec2(uv.x * 6.0 - drift * 1.4, (y - h) * 12.0 + 2.0));
  float cloud = smoothstep(0.45, 0.75, n * 0.65 + n2 * 0.35);
  float cloudBand = exp(-pow((y - (h + 0.045)) / 0.07, 2.0));
  col += gold * cloud * cloudBand * 0.22;

  vec2 sun = vec2(uSunX * uRes.x, h * uRes.y);
  float d = length(gl_FragCoord.xy - sun) / uRes.y;
  float wide = exp(-d * d / 0.18);
  float halo = exp(-d * d / 0.028);
  float disc = smoothstep(0.085, 0.062, d);
  float limb = smoothstep(0.095, 0.07, d) * (1.0 - disc);
  col += vec3(0.85, 0.28, 0.12) * wide * 0.7;
  col += gold * halo * 1.05;
  col = mix(col, vec3(1.0, 0.86, 0.62), limb);
  col = mix(col, vec3(1.0, 0.96, 0.88), disc);

  float beam = exp(-pow((uv.x - uSunX) / 0.015, 2.0)) * exp(-pow((y - h) / 0.12, 2.0));
  col += gold * beam * 0.28;

  float band = exp(-pow((y - h) / 0.012, 2.0));
  col += vec3(1.0, 0.78, 0.5) * band * 0.45;

  if (y > h + 0.16) {
    vec2 gv = floor(gl_FragCoord.xy / 2.0);
    float star = step(0.9972, hash(gv));
    float tw = uReduced > 0.5 ? 0.7 : 0.55 + 0.45 * sin(uTime * 1.3 + hash(gv) * 20.0);
    float fade = smoothstep(h + 0.16, h + 0.4, y);
    col += vec3(0.9, 0.93, 1.0) * star * tw * fade * 0.85;
  }

  float vig = smoothstep(1.15, 0.35, length((uv - vec2(0.5, h)) * vec2(1.1, 1.4)));
  col *= mix(0.72, 1.0, vig);
  gl_FragColor = vec4(col, 1.0);
}
`;

export function SkyCanvas({ sunX, horizon, reduced }: { sunX: number; horizon: number; reduced: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const props = useRef({ sunX, horizon, reduced });
  props.current = { sunX, horizon, reduced };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power", preserveDrawingBuffer: false });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) throw new Error("shader");
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? "shader");
      return sh;
    };
    let prog: WebGLProgram;
    try {
      prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("link");
    } catch {
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uSunX = gl.getUniformLocation(prog, "uSunX");
    const uHorizon = gl.getUniformLocation(prog, "uHorizon");
    const uReduced = gl.getUniformLocation(prog, "uReduced");

    const parent = canvas.parentElement;
    if (!parent) return;
    let scale = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.25 : 1.5);
    let w = 0;
    let h = 0;
    const resize = () => {
      const r = parent.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width * scale));
      h = Math.max(1, Math.round(r.height * scale));
      canvas.width = w;
      canvas.height = h;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);

    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
    });
    io.observe(parent);

    let raf = 0;
    const t0 = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      const p = props.current;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uTime, (now - t0) / 1000);
      gl.uniform1f(uSunX, p.sunX);
      gl.uniform1f(uHorizon, p.horizon);
      gl.uniform1f(uReduced, p.reduced ? 1 : 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return <canvas ref={ref} className="rise absolute inset-0 h-full w-full" aria-hidden="true" />;
}
