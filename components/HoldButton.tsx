"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";

type Props = {
  label: string;
  holdingLabel: string;
  doneLabel: string;
  doneSub: string;
  duration?: number;
  disabled?: boolean;
  done?: boolean;
  onComplete: () => void;
};

/** Press and hold. The saffron fill rises like the horizon; letting go early drains it. */
export function HoldButton({ label, holdingLabel, doneLabel, doneSub, duration = 1800, disabled, done, onComplete }: Props) {
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const raf = useRef(0);
  const start = useRef(0);
  const fired = useRef(false);
  const described = useId();

  const stop = useCallback(() => {
    cancelAnimationFrame(raf.current);
    setHolding(false);
    if (!fired.current) {
      const from = progress;
      const t0 = performance.now();
      const back = (now: number) => {
        const k = Math.min(1, (now - t0) / 280);
        setProgress(from * (1 - k));
        if (k < 1) raf.current = requestAnimationFrame(back);
      };
      raf.current = requestAnimationFrame(back);
    }
  }, [progress]);

  const begin = useCallback(() => {
    if (disabled || done) return;
    cancelAnimationFrame(raf.current);
    fired.current = false;
    setHolding(true);
    start.current = performance.now() - progress * duration;
    try {
      navigator.vibrate?.(8);
    } catch {
      /* unsupported */
    }
    const step = (now: number) => {
      const p = Math.min(1, (now - start.current) / duration);
      setProgress(p);
      if (p >= 1) {
        fired.current = true;
        setHolding(false);
        try {
          navigator.vibrate?.([12, 40, 12]);
        } catch {
          /* unsupported */
        }
        onComplete();
        return;
      }
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, [disabled, done, duration, onComplete, progress]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  useEffect(() => {
    if (!done) {
      fired.current = false;
      setProgress(0);
    }
  }, [done, disabled]);

  const shown = done ? 1 : progress;
  return (
    <button
      type="button"
      disabled={disabled}
      aria-describedby={described}
      aria-label={done ? `${doneLabel}. ${doneSub}` : label}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        begin();
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          begin();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") stop();
      }}
      data-done={done || undefined}
      aria-busy={disabled && !done ? true : undefined}
      className="cta hold-action relative flex min-h-16 w-full touch-none items-center justify-center overflow-hidden select-none disabled:opacity-50"
    >
      <span className="hold-fill" style={{ transform: `scaleY(${shown})` }} aria-hidden="true" />
      {done && <span aria-hidden="true" className="prayer-halo" />}
      <span className="relative text-center text-[1.02rem] font-semibold text-[#2a1208]">
        {done ? (
          <span className="flex flex-col leading-tight">
            <span className="font-arabic text-[1.35rem]">{doneSub}</span>
            <span className="text-[0.75rem] opacity-80">{doneLabel}</span>
          </span>
        ) : holding ? (
          holdingLabel
        ) : (
          label
        )}
      </span>
      <span id={described} className="sr-only" aria-live="polite">
        {done ? doneLabel : label}
      </span>
    </button>
  );
}
