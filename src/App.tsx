import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from '@/auth/AuthContext';
import type { PageKey } from '@/components/layout/Sidebar';
import AuthScreen from '@/pages/AuthScreen';
import Overview from '@/pages/Overview';
import Endpoints from '@/pages/Endpoints';
import EndpointEnrollment from '@/pages/EndpointEnrollment';
import ResponseCentre from '@/pages/ResponseCentre';
import EventExplorer from '@/pages/EventExplorer';
import AdminLog from '@/pages/AdminLog';
import AIAssistant from '@/pages/AIAssistant';
import Settings from '@/pages/Settings';
import LogoutScreen from '@/pages/LogoutScreen';

function AppShell() {
  const [page, setPage] = useState<PageKey>('overview');
  const [showLogout, setShowLogout] = useState(() => sessionStorage.getItem('aisec-show-logout') === 'true');
  const { user, loading } = useAuth();

  useEffect(() => {
    const handleLogout = () => setShowLogout(true);
    window.addEventListener('aisec-logout', handleLogout);
    return () => window.removeEventListener('aisec-logout', handleLogout);
  }, []);

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-navy-50 text-sm font-medium text-navy-500">Loading secure console…</div>;
  }

  if (!user) {
    if (showLogout) return <LogoutScreen onSignIn={() => { sessionStorage.removeItem('aisec-show-logout'); setShowLogout(false); }} />;
    return <AuthScreen />;
  }

  switch (page) {
    case 'overview':
      return <Overview onNavigate={setPage} />;
    case 'endpoints':
      return <Endpoints onNavigate={setPage} />;
    case 'enroll-endpoint':
      return <EndpointEnrollment onNavigate={setPage} />;
    case 'response':
      return <ResponseCentre onNavigate={setPage} />;
    case 'event-explorer':
      return <EventExplorer onNavigate={setPage} />;
    case 'admin-log':
      return <AdminLog onNavigate={setPage} />;
    case 'ai-assistant':
      return <AIAssistant onNavigate={setPage} />;
    case 'settings':
      return <Settings onNavigate={setPage} />;
    default:
      return <Overview onNavigate={setPage} />;
  }
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
