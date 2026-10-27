import { useState } from 'react';
import type { PageKey } from '@/components/layout/Sidebar';
import Overview from '@/pages/Overview';
import Endpoints from '@/pages/Endpoints';
import EndpointEnrollment from '@/pages/EndpointEnrollment';
import ResponseCentre from '@/pages/ResponseCentre';
import EventExplorer from '@/pages/EventExplorer';
import AdminLog from '@/pages/AdminLog';
import AIAssistant from '@/pages/AIAssistant';
import Settings from '@/pages/Settings';

export default function App() {
  const [page, setPage] = useState<PageKey>('overview');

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
