import { ReactNode } from 'react';

type BadgeVariant =
  | 'critical' | 'high' | 'medium' | 'low'
  | 'online' | 'offline' | 'warning'
  | 'open' | 'investigating' | 'resolved' | 'completed' | 'pending' | 'failed'
  | 'healthy' | 'needs-attention'
  | 'ai';

const variantStyles: Record<BadgeVariant, string> = {
  critical:        'bg-red-100 text-red-700',
  high:            'bg-orange-100 text-orange-700',
  medium:          'bg-yellow-100 text-yellow-700',
  low:             'bg-green-100 text-green-700',
  online:          'bg-green-100 text-green-700',
  offline:         'bg-red-100 text-red-700',
  warning:         'bg-amber-100 text-amber-700',
  open:            'bg-red-100 text-red-700',
  investigating:   'bg-amber-100 text-amber-700',
  resolved:        'bg-green-100 text-green-700',
  completed:       'bg-green-100 text-green-700',
  pending:         'bg-amber-100 text-amber-700',
  failed:          'bg-red-100 text-red-700',
  healthy:         'bg-green-100 text-green-700',
  'needs-attention': 'bg-amber-100 text-amber-700',
  ai:              'bg-aisec-100 text-aisec-700',
};

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  dot?: boolean;
  className?: string;
}

export default function Badge({ variant = 'low', children, dot = false, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${variantStyles[variant]} ${className}`}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

export function severityVariant(sev: string): BadgeVariant {
  const map: Record<string, BadgeVariant> = {
    Critical: 'critical', High: 'high', Medium: 'medium', Low: 'low',
  };
  return map[sev] || 'low';
}

export function statusVariant(status: string): BadgeVariant {
  const map: Record<string, BadgeVariant> = {
    Open: 'open', Investigating: 'investigating', Resolved: 'resolved',
    Completed: 'completed', Pending: 'pending', Failed: 'failed',
    Active: 'online', Warning: 'warning', Critical: 'critical',
  };
  return map[status] || 'low';
}

export function healthVariant(health: string): BadgeVariant {
  const map: Record<string, BadgeVariant> = {
    Healthy: 'healthy', 'Needs Attention': 'needs-attention',
    Critical: 'critical', Offline: 'offline',
  };
  return map[health] || 'low';
}
