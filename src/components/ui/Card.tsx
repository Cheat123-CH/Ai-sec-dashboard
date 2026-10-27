import { ReactNode } from 'react';

interface CardProps {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

export default function Card({
  title,
  subtitle,
  action,
  children,
  className = '',
  bodyClassName = '',
}: CardProps) {
  return (
    <div className={`rounded-xl border border-navy-200 bg-white shadow-card ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between border-b border-navy-100 px-5 py-4">
          <div>
            {title && <h3 className="text-sm font-semibold text-navy-800">{title}</h3>}
            {subtitle && <p className="mt-0.5 text-xs text-navy-400">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      <div className={`p-5 ${bodyClassName}`}>{children}</div>
    </div>
  );
}
