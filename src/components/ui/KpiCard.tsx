import { ReactNode } from 'react';

interface KpiCardProps {
  label: string;
  value: ReactNode;
  subValue?: string;
  icon?: ReactNode;
  accent?: 'default' | 'red' | 'green' | 'amber';
  compact?: boolean;
  sparkline?: ReactNode;
}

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
}: KpiCardProps) {
  return (
    <div className="rounded-xl border border-navy-200 bg-white p-4 shadow-card transition-shadow hover:shadow-card-hover">
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-navy-500">{label}</span>
          <span className={`font-bold text-navy-900 ${compact ? 'text-xl' : 'text-2xl'}`}>{value}</span>
          {subValue && <span className="text-xs text-navy-400">{subValue}</span>}
        </div>
        {icon && (
          <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${accentColors[accent]}`}>
            {icon}
          </div>
        )}
      </div>
      {sparkline && <div className="mt-3">{sparkline}</div>}
    </div>
  );
}
