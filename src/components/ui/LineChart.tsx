interface LineChartProps {
  days: string[];
  critical: number[];
  high: number[];
  mediumLow: number[];
}

export default function LineChart({ days, critical, high, mediumLow }: LineChartProps) {
  const width = 520;
  const height = 240;
  const padding = { top: 20, right: 16, bottom: 32, left: 32 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;
  const maxY = Math.max(...critical, ...high, ...mediumLow) + 2;
  const xStep = chartW / (days.length - 1);

  const toPoints = (data: number[]) =>
    data.map((v, i) => ({
      x: padding.left + i * xStep,
      y: padding.top + chartH - (v / maxY) * chartH,
    }));

  const toPath = (pts: { x: number; y: number }[]) => {
    if (pts.length < 2) return '';
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const cx = (prev.x + curr.x) / 2;
      d += ` C ${cx} ${prev.y} ${cx} ${curr.y} ${curr.x} ${curr.y}`;
    }
    return d;
  };

  const toAreaPath = (pts: { x: number; y: number }[]) => {
    const path = toPath(pts);
    if (!path) return '';
    const lastX = pts[pts.length - 1].x;
    const firstX = pts[0].x;
    const bottomY = padding.top + chartH;
    return `${path} L ${lastX} ${bottomY} L ${firstX} ${bottomY} Z`;
  };

  const criticalPts = toPoints(critical);
  const highPts = toPoints(high);
  const mediumLowPts = toPoints(mediumLow);

  const series = [
    { pts: mediumLowPts, color: '#22c55e', label: 'Medium-Low' },
    { pts: highPts, color: '#f97316', label: 'High' },
    { pts: criticalPts, color: '#ef4444', label: 'Critical' },
  ];

  return (
    <div className="w-full">
      <svg width="100%" viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
        <defs>
          <linearGradient id="ml-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22c55e" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="hi-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f97316" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="cr-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ef4444" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((f) => {
          const y = padding.top + chartH * f;
          return (
            <line
              key={f}
              x1={padding.left}
              y1={y}
              x2={width - padding.right}
              y2={y}
              stroke="#f1f5f9"
              strokeWidth={1}
            />
          );
        })}

        {/* Y-axis labels */}
        {[0, 0.25, 0.5, 0.75, 1].map((f) => {
          const y = padding.top + chartH * f;
          const val = Math.round(maxY * (1 - f));
          return (
            <text key={f} x={padding.left - 8} y={y + 4} textAnchor="end" className="fill-navy-300 text-[10px]">
              {val}
            </text>
          );
        })}

        {/* X-axis labels */}
        {days.map((day, i) => (
          <text
            key={day}
            x={padding.left + i * xStep}
            y={height - 10}
            textAnchor="middle"
            className="fill-navy-400 text-[10px]"
          >
            {day}
          </text>
        ))}

        {/* Area fills */}
        <path d={toAreaPath(mediumLowPts)} fill="url(#ml-grad)" />
        <path d={toAreaPath(highPts)} fill="url(#hi-grad)" />
        <path d={toAreaPath(criticalPts)} fill="url(#cr-grad)" />

        {/* Lines */}
        {series.map((s) => (
          <g key={s.label}>
            <path d={toPath(s.pts)} fill="none" stroke={s.color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
            {s.pts.map((pt, i) => (
              <circle key={i} cx={pt.x} cy={pt.y} r={3.5} fill="white" stroke={s.color} strokeWidth={2} />
            ))}
          </g>
        ))}
      </svg>
      <div className="mt-2 flex items-center justify-center gap-6">
        {series.map((s) => (
          <div key={s.label} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
            <span className="text-xs text-navy-500">{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
