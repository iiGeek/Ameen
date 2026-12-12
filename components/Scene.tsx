"use client";

import { useEffect, useRef, useState } from "react";

import { Splash } from "@/components/Splash";

export function Scene({
  name,
  children,
  priority = false,
  wide = false,
}: {
  name: "hero" | "night" | "pray" | "ask";
  children: React.ReactNode;
  priority?: boolean;
  wide?: boolean;
}) {
  const art = useRef<HTMLImageElement>(null);
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    const image = art.current;
    if (!priority || !image || image.complete) return;
    // Never hold readable content behind a stalled background request.
    const show = window.setTimeout(() => {
      if (!image.complete) setWaiting(true);
    }, 350);
    const release = window.setTimeout(() => setWaiting(false), 4500);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(release);
    };
  }, [priority, name]);

  const src = name === "night" || name === "pray" ? "/art/bay-moon.webp" : "/art/bay-dusk.webp";
  return (
    <section className="scene bay-inner" data-scene={name}>
      <picture className="scene-art">
        <img
          ref={art}
          onLoad={() => setWaiting(false)}
          onError={() => setWaiting(false)}
          src={src}
          alt=""
          width={1672}
          height={941}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
        />
      </picture>
      <div className="scene-scrim" />
      {waiting && <Splash />}
      <div className={wide ? "scene-copy scene-copy-wide" : "scene-copy"}>{children}</div>
    </section>
  );
}
