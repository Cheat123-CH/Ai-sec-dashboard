import { Bell, ChevronDown } from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';

interface TopBarProps {
  title: string;
  subtitle: string;
  showTimeFilter?: boolean;
}

export default function TopBar({ title, subtitle, showTimeFilter = false }: TopBarProps) {
  const { user } = useAuth();
  const displayName = user?.user_metadata.display_name || user?.email?.split('@')[0] || 'Administrator';
  const initials = displayName.split(/\s+/).map((part: string) => part[0]).join('').slice(0, 2).toUpperCase();

  return (
    <header className="flex items-center justify-between border-b border-navy-200 bg-white px-6 py-4">
      <div className="flex flex-col">
        <h1 className="text-xl font-bold text-navy-900">{title}</h1>
        <p className="mt-0.5 text-sm text-navy-400">{subtitle}</p>
      </div>
      <div className="flex items-center gap-4">
        {showTimeFilter && (
          <button className="inline-flex items-center gap-2 rounded-lg border border-navy-200 bg-white px-3 py-2 text-sm text-navy-600 transition-colors hover:bg-navy-50">
            <span className="h-2 w-2 rounded-full bg-aisec-500" />
            Last 7 days
            <ChevronDown size={16} className="text-navy-400" />
          </button>
        )}
        <div className="relative">
          <button className="flex h-9 w-9 items-center justify-center rounded-lg text-navy-500 transition-colors hover:bg-navy-50">
            <Bell size={18} />
          </button>
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-aisec-600 text-xs font-bold text-white" title={user?.email ?? 'Administrator'}>
          {initials}
        </div>
      </div>
    </header>
  );
}
