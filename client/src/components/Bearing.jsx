import React from "react";
export function Bearing() {
  return (
    <svg
      className="bearing"
      viewBox="-260 -210 520 420"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="rolling" cx=".32" cy=".24" r=".8">
          <stop stopColor="#defff7" />
          <stop offset=".33" stopColor="#77e6c0" />
          <stop offset=".85" stopColor="#176456" />
          <stop offset="1" stopColor="#468b7e" />
        </radialGradient>
        <pattern
          id="hatch"
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(40)"
        >
          <path d="M0 0V5" stroke="#79e5c1" opacity=".52" />
        </pattern>
      </defs>
      <g stroke="#70aa9e" strokeWidth=".8">
        <circle r="175" strokeDasharray="3 6" />
        <path d="M-209 0H209 M0 -196V196" strokeDasharray="19 5 3 5" />
        {Array.from({ length: 72 }, (_, i) => (
          <path
            key={i}
            transform={"rotate(" + i * 5 + ")"}
            d={i % 9 ? "M0 -164v-4" : "M0 -163v-17"}
          />
        ))}
      </g>
      <g stroke="#8fe5cb">
        <circle r="141" stroke="url(#hatch)" strokeWidth="22" />
        <circle r="84" stroke="url(#hatch)" strokeWidth="18" />
        {[74, 78, 94, 97, 129, 132, 149, 153].map((r) => (
          <circle
            key={r}
            r={r}
            strokeWidth={r === 153 || r === 74 ? 2 : 0.85}
          />
        ))}
        <circle r="113" strokeWidth=".6" strokeDasharray="5 3" />
        {Array.from({ length: 16 }, (_, i) => {
          const a = (i * Math.PI) / 8;
          return (
            <g
              key={i}
              transform={
                "translate(" + 113 * Math.cos(a) + " " + 113 * Math.sin(a) + ")"
              }
            >
              <circle r="19" strokeOpacity=".6" fill="#122c2e" />
              <circle r="15" fill="url(#rolling)" />
            </g>
          );
        })}
        <path d="M-74 0H74m-68 5-6-5 6-5m136 10 6-5-6-5M108 -108l63 -63h73M-108 108l-63 63h-73" />
        <circle cx="108" cy="-108" r="3" fill="#8fe5cb" />
        <circle cx="-108" cy="108" r="3" fill="#8fe5cb" />
      </g>
      <g fontFamily="monospace" fontSize="13" fill="#aff5d9" letterSpacing="1">
        <text x="-15" y="-10">
          Ø25
        </text>
        <text x="181" y="-180">
          Ø52 mm
        </text>
        <text x="-244" y="161">
          6205-ZZ
        </text>
      </g>
    </svg>
  );
}
