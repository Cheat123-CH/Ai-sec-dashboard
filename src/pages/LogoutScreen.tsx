import { useEffect, useState } from 'react';
import { Check, ShieldCheck } from 'lucide-react';

export default function LogoutScreen({ onSignIn }: { onSignIn: () => void }) {
  const [seconds, setSeconds] = useState(10);

  useEffect(() => {
    // Clear the local session marker so a shared device cannot reopen the console.
    localStorage.removeItem('aisec-local-session');
    document.title = 'Signed Out | Endpoint Protection';
    const timer = window.setInterval(() => setSeconds((current) => current - 1), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (seconds <= 0) onSignIn();
  }, [onSignIn, seconds]);

  return (
    <main className="auth-shell min-h-screen overflow-hidden px-5 py-6 sm:px-8 lg:px-12">
      <div className="auth-dots" aria-hidden="true" /><div className="auth-wave auth-wave-one" aria-hidden="true" /><div className="auth-wave auth-wave-two" aria-hidden="true" />
      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-7xl flex-col">
        <header className="flex items-center gap-4 text-navy-900"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-aisec-600 text-white shadow-lg shadow-blue-200"><ShieldCheck size={23} /></div><span className="h-9 w-px bg-navy-200" /><div><p className="text-sm font-bold leading-tight">Endpoint</p><p className="text-sm font-bold leading-tight">Protection</p></div></header>
        <div className="grid flex-1 items-center gap-12 py-12 lg:grid-cols-[1fr_460px] lg:gap-20 lg:py-10"><section className="auth-branding hidden max-w-2xl lg:block"><p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-aisec-700">Secure operations console</p><h1 className="max-w-xl text-5xl font-bold leading-tight text-navy-900">Endpoint Protection</h1><p className="mt-4 max-w-lg text-lg leading-8 text-navy-600">Secure Your Device, Protect Your Organization</p></section><section className="auth-card rounded-[24px] border border-white/80 bg-white p-7 text-center shadow-2xl shadow-blue-300/30 sm:p-10"><div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-600"><Check size={42} strokeWidth={2.5} /></div><h1 className="mt-6 text-3xl font-bold text-navy-900">You&apos;ve been signed out</h1><p className="mt-3 text-sm leading-6 text-navy-500">Your session has ended securely. For your protection, please close this browser window if you are on a shared device.</p><button type="button" onClick={onSignIn} className="auth-submit mt-7 inline-flex min-h-12 w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-bold text-white">Sign In Again</button><p className="mt-5 text-xs text-navy-400">Redirecting to Sign In in <span className="font-bold text-navy-600">{seconds}</span> seconds…</p><button type="button" onClick={() => setSeconds(999)} className="mt-3 text-xs font-semibold text-aisec-700 hover:text-aisec-800">Stay on this page</button><div className="mt-7 flex items-center gap-3"><span className="h-px flex-1 bg-navy-100" /><ShieldCheck size={15} className="text-aisec-600" /><span className="h-px flex-1 bg-navy-100" /></div><p className="mt-3 text-xs text-navy-400">Endpoint Protection System</p></section></div>
      </div>
    </main>
  );
}

export function logout() {
  // Mark the signed-out screen for the app shell before clearing account access.
  sessionStorage.setItem('aisec-show-logout', 'true');
  window.dispatchEvent(new Event('aisec-logout'));
}
