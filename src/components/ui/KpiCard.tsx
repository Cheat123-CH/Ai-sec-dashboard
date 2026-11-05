import { ReactNode } from 'react';

interface KpiCardProps {
  label: string;
  value: ReactNode;
  subValue?: string;
  icon?: ReactNode;
  accent?: 'default' | 'red' | 'green' | 'amber';
  compact?: boolean;
  sparkline?: ReactNode;
  trend?: { text: string; variant: 'red' | 'green' | 'blue' | 'amber' };
  onClick?: () => void;
}

const trendColors = {
  red: 'bg-red-50 text-red-600',
  green: 'bg-green-50 text-green-600',
  blue: 'bg-blue-50 text-blue-600',
  amber: 'bg-amber-50 text-amber-600',
};

const accentColors = {
  default: 'bg-aisec-50 text-aisec-600',
  red: 'bg-red-50 text-red-600',
  green: 'bg-green-50 text-green-600',
  amber: 'bg-amber-50 text-amber-600',
};

export default function KpiCard({
  label,
  value,
  subValue,
  icon,
  accent = 'default',
  compact = false,
  sparkline,
  trend,
  onClick,
}: KpiCardProps) {
  const Component = onClick ? 'button' : 'div';
  return (
    <Component
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      aria-label={onClick ? `View ${label} details` : undefined}
      className={`rounded-xl border border-navy-200 bg-white p-4 shadow-card transition-all duration-200 ${onClick ? 'w-full text-left hover:-translate-y-0.5 hover:border-aisec-200 hover:shadow-card-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-aisec-200' : 'hover:-translate-y-0.5 hover:shadow-card-hover'}`}
    >
      <div className="flex items-center gap-3">
        {icon && (
          <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl ${accentColors[accent]}`}>
            {icon}
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-xs font-medium text-navy-500">{label}</span>
          <span className={`font-bold text-navy-900 ${compact ? 'text-xl' : 'text-2xl'}`}>{value}</span>
          {subValue && <span className="text-xs text-navy-400">{subValue}</span>}
        </div>
        {trend && <span className={`whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-semibold ${trendColors[trend.variant]}`}>{trend.text}</span>}
      </div>
      {sparkline && <div className="mt-3">{sparkline}</div>}
    </Component>
  );
}
