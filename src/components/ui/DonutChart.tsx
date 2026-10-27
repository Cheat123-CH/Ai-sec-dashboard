interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  data: DonutSlice[];
  total: number;
  size?: number;
}

export default function DonutChart({ data, total, size = 180 }: DonutChartProps) {
  const radius = size / 2;
  const strokeWidth = 28;
  const innerRadius = radius - strokeWidth;
  const circumference = 2 * Math.PI * (radius - strokeWidth / 2);
  const activeData = data.filter((d) => d.value > 0);
  let offset = 0;

  return (
    <div className="flex items-center gap-6">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={radius}
            cy={radius}
            r={radius - strokeWidth / 2}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth={strokeWidth}
          />
          {activeData.map((slice) => {
            const dash = (slice.value / total) * circumference;
            const circle = (
              <circle
                key={slice.label}
                cx={radius}
                cy={radius}
                r={radius - strokeWidth / 2}
                fill="none"
                stroke={slice.color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={-offset}
                strokeLinecap="round"
              />
            );
            offset += dash;
            return circle;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-navy-900">{total}</span>
          <span className="text-xs text-navy-400">total</span>
        </div>
        <div style={{ width: 0, height: 0, overflow: 'hidden' }}>{innerRadius}</div>
      </div>
      <div className="flex flex-col gap-2.5">
        {data.map((slice) => (
          <div key={slice.label} className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: slice.color }} />
            <span className="text-sm text-navy-600">{slice.label}</span>
            <span className="text-sm font-semibold text-navy-900">{slice.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
