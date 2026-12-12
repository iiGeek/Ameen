"use client";

import { useId } from "react";

export function SunsetMark({
  animated = false,
  size,
  dark,
  className = "",
}: {
  animated?: boolean;
  size?: number;
  dark?: boolean;
  className?: string;
}) {
  const id = useId();
  return (
    <svg
      viewBox={animated ? "0 0 240 126" : "9 16 222 106"}
      style={size ? { width: size } : undefined}
      className={animated ? undefined : "sunset-mark " + className}
      aria-hidden="true"
      fill="none"
      strokeLinecap="round"
    >
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor={dark ? "#ec923c" : "#fff2c2"} />
          <stop offset="1" stopColor="#ff945a" />
        </linearGradient>
        <clipPath id={id + "-sky"}>
          <rect width="240" height="87" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-sky)`}>
        <g className={animated ? "setting-sun" : undefined}>
          <circle cx="120" cy="75" r="30" fill={`url(#${id})`} />
          <circle cx="120" cy="75" r="39" stroke={dark ? "#b35a2d" : "#ffd798"} opacity=".4" />
          <circle cx="120" cy="75" r="48" stroke={dark ? "#b35a2d" : "#ffd798"} opacity=".16" />
        </g>
        <g className="evening-sky" fill="#fff2cf">
          <path d="M128 12a16 16 0 1 0 15 23 18 18 0 1 1-15-23Z" />
          <path d="m84 32 1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5Z" />
          <circle cx="161" cy="49" r="1.6" />
          <circle cx="66" cy="58" r="1.2" />
        </g>
      </g>
      <g stroke={dark ? "#914925" : "#f7cf95"} strokeWidth={animated ? 1.6 : 5}>
        <path d="M12 87H228" />
        <path opacity=".45" d="M25 87 55 72 85 87M148 87l24-11 11 4 12-5 23 12" />
        <path className={animated ? "reflection" : undefined} d="M87 96h66m-54 9h42m-32 9h22" />
      </g>
    </svg>
  );
}
