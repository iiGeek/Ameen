/** Both paintings share the same horizon. Keep each detail in image coordinates. */
export function Bay() {
  return (
    <div className="bay" aria-hidden="true" dir="ltr">
      <div className="bay-frame">
        <img src="/art/bay-dusk.webp" width="1672" height="941" fetchPriority="high" alt="" />
        <img className="bay-night" src="/art/bay-moon.webp" width="1672" height="941" fetchPriority="low" alt="" />
        <svg viewBox="0 0 1672 941" fill="none">
          <g className="bay-water" fill="#fff5bd">
            {Array.from({ length: 36 }, (_, i) => (
              <ellipse key={i} cx={599 + Math.sin(i * 137) * (36 + i * 1.25)}
                cy={555 + i * 4.4} rx={4 + (i * 13) % 28} ry={0.65 + i % 3 * 0.25}
                style={{ animationDelay: -(i * 0.73) + "s", animationDuration: (2.1 + (i % 8) * 0.25) + "s" }} />
            ))}
          </g>
          <g className="bay-flock" fill="#292044">
            {[[0,0,1],[-37,17,.76],[-64,8,.55],[39,-22,.72],[72,-28,.48]].map(([x,y,k], i) => (
              <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
                <path style={{animationDelay: -(i * 0.34) + "s"}}
                  d="M-17-7Q-5-7 0-1Q5-9 16-10Q5-6 1 2L-1 2Q-6-4-17-7" />
              </g>
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
}
