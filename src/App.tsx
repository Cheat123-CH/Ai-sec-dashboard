import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from '@/auth/AuthContext';
import type { PageKey } from '@/components/layout/Sidebar';
import type { CardKey } from '@/data/store';
import AuthScreen from '@/pages/AuthScreen';
import Overview from '@/pages/Overview';
import Endpoints from '@/pages/Endpoints';
import EndpointEnrollment from '@/pages/EndpointEnrollment';
import ResponseCentre from '@/pages/ResponseCentre';
import CardDetail from '@/pages/CardDetail';
import AdminLog from '@/pages/AdminLog';
import AIAssistant from '@/pages/AIAssistant';
import Settings from '@/pages/Settings';
import LogoutScreen from '@/pages/LogoutScreen';

// Navigation accepts an optional card key so cards can open the detail page.
export type Navigate = (page: PageKey, card?: CardKey) => void;

function AppShell() {
  const [page, setPage] = useState<PageKey>('overview');
  const [cardKey, setCardKey] = useState<CardKey>('total-endpoints');
  const [showLogout, setShowLogout] = useState(() => sessionStorage.getItem('aisec-show-logout') === 'true');
  const { user, loading } = useAuth();

  useEffect(() => {
    const handleLogout = () => setShowLogout(true);
    window.addEventListener('aisec-logout', handleLogout);
    return () => window.removeEventListener('aisec-logout', handleLogout);
  }, []);

  const navigate = (next: PageKey, card?: CardKey) => {
    if (card) setCardKey(card);
    setPage(next);
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-navy-50 text-sm font-medium text-navy-500">Loading secure console…</div>;
  }

  if (!user) {
    if (showLogout) return <LogoutScreen onSignIn={() => { sessionStorage.removeItem('aisec-show-logout'); setShowLogout(false); }} />;
    return <AuthScreen />;
  }

  switch (page) {
    case 'overview':
      return <Overview onNavigate={navigate} />;
    case 'endpoints':
      return <Endpoints onNavigate={navigate} />;
    case 'enroll-endpoint':
      return <EndpointEnrollment onNavigate={navigate} />;
    case 'response':
      return <ResponseCentre onNavigate={navigate} />;
    case 'card-detail':
      return <CardDetail cardKey={cardKey} onNavigate={navigate} />;
    case 'admin-log':
      return <AdminLog onNavigate={navigate} />;
    case 'ai-assistant':
      return <AIAssistant onNavigate={navigate} />;
    case 'settings':
      return <Settings onNavigate={navigate} />;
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
