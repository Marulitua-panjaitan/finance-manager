"use client";

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const angleRad = ((angleDeg - 180) * Math.PI) / 180;
  return { x: cx + r * Math.cos(angleRad), y: cy + r * Math.sin(angleRad) };
}

function arcPath(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}

export default function BalanceGauge({
  percent,
  label,
  valueLabel,
  tone = "brass",
  size = 180,
}: {
  percent: number; // 0-100
  label: string;
  valueLabel: string;
  tone?: "brass" | "green" | "red";
  size?: number;
}) {
  const clamped = Math.min(100, Math.max(0, percent));
  const cx = size / 2;
  const cy = size / 2 + 6;
  const r = size / 2 - 18;
  const sweep = (clamped / 100) * 180;

  const color = tone === "green" ? "#4E9A6B" : tone === "red" ? "#B5533C" : "#C08A3E";

  const ticks = Array.from({ length: 9 }, (_, i) => i * (180 / 8));

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size / 2 + 32} viewBox={`0 0 ${size} ${size / 2 + 32}`}>
        {/* tick marks */}
        {ticks.map((angle, i) => {
          const outer = polarToCartesian(cx, cy, r + 8, angle);
          const inner = polarToCartesian(cx, cy, r + 2, angle);
          return (
            <line
              key={i}
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
              stroke="#2A313C"
              strokeWidth={2}
            />
          );
        })}
        {/* background track */}
        <path d={arcPath(cx, cy, r, 0, 180)} fill="none" stroke="#1C222B" strokeWidth={14} strokeLinecap="round" />
        {/* value arc */}
        <path
          d={arcPath(cx, cy, r, 0, Math.max(sweep, 1))}
          fill="none"
          stroke={color}
          strokeWidth={14}
          strokeLinecap="round"
        />
        {/* needle */}
        {(() => {
          const tip = polarToCartesian(cx, cy, r - 2, sweep);
          return (
            <g>
              <line x1={cx} y1={cy} x2={tip.x} y2={tip.y} stroke="#F4F1E8" strokeWidth={2} />
              <circle cx={cx} cy={cy} r={5} fill="#F4F1E8" />
            </g>
          );
        })()}
        <text x={cx} y={cy - 6} textAnchor="middle" className="tabular" fontSize={18} fontWeight={600} fill="#F4F1E8">
          {valueLabel}
        </text>
      </svg>
      <p className="label-caption -mt-1">{label}</p>
    </div>
  );
}
