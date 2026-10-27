import { ReactNode } from 'react';
import Sidebar, { type PageKey } from './Sidebar';
import TopBar from './TopBar';

interface LayoutProps {
  active: PageKey;
  onNavigate: (page: PageKey) => void;
  title: string;
  subtitle: string;
  showTimeFilter?: boolean;
  children: ReactNode;
}

export default function Layout({
  active,
  onNavigate,
  title,
  subtitle,
  showTimeFilter = false,
  children,
}: LayoutProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-navy-50 font-sans">
      <Sidebar active={active} onNavigate={onNavigate} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <TopBar title={title} subtitle={subtitle} showTimeFilter={showTimeFilter} />
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          <div className="mx-auto max-w-[1200px] px-6 py-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
