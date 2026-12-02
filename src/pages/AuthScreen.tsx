import { useEffect, useState } from 'react';
import { ArrowRight, LockKeyhole, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';

export default function AuthScreen() {
  const { login, error } = useAuth();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.title = 'Sign In | Endpoint Protection';
  }, []);

  const startLogin = async () => {
    setBusy(true);
    await login();
    setBusy(false);
  };

  return (
    <main className="auth-shell min-h-screen overflow-hidden px-5 py-6 sm:px-8 lg:px-12">
      <div className="auth-dots" aria-hidden="true" />
      <div className="auth-wave auth-wave-one" aria-hidden="true" />
      <div className="auth-wave auth-wave-two" aria-hidden="true" />
      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-7xl flex-col">
        <header className="flex items-center gap-4 text-navy-900">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-aisec-600 text-white shadow-lg shadow-blue-200">
            <ShieldCheck size={23} />
          </div>
          <div className="h-9 w-px bg-navy-200" />
          <div><p className="text-sm font-bold leading-tight">Endpoint</p><p className="text-sm font-bold leading-tight">Protection</p></div>
        </header>

        <div className="grid flex-1 items-center gap-12 py-12 lg:grid-cols-[1fr_460px] lg:gap-20 lg:py-10">
          <section className="auth-branding max-w-2xl">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-aisec-700">Secure operations console</p>
            <h1 className="max-w-xl text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">Endpoint Protection</h1>
            <p className="mt-4 max-w-lg text-lg leading-8 text-navy-600">Secure Your Device, Protect Your Organization</p>
            <div className="mt-10 hidden max-w-lg items-center gap-4 rounded-2xl border border-white/70 bg-white/50 p-5 text-navy-700 shadow-sm backdrop-blur sm:flex">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-aisec-50 text-aisec-600"><ShieldCheck size={25} /></div>
              <div><p className="text-sm font-bold">Protected customer access</p><p className="mt-1 text-sm text-navy-500">Authentication is securely managed by your organization.</p></div>
            </div>
          </section>

          <section className="auth-card rounded-[24px] border border-white/80 bg-white p-6 shadow-2xl shadow-blue-300/30 sm:p-10">
            <div className="mb-8">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-aisec-50 text-aisec-600"><LockKeyhole size={23} /></div>
              <h2 className="text-3xl font-bold text-navy-900">Sign in to your account</h2>
              <p className="mt-2 text-sm leading-6 text-navy-500">Continue securely with AI-SEC Customers.</p>
            </div>

            {error && <div role="alert" aria-live="assertive" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-700">{error}</div>}

            <button type="button" onClick={() => void startLogin()} disabled={busy} className="auth-submit inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white disabled:cursor-wait disabled:opacity-70">
              {busy ? 'Connecting to secure sign-in…' : <>Continue to sign in <ArrowRight size={17} /></>}
            </button>
            <div className="my-7 flex items-center gap-3" aria-hidden="true"><span className="h-px flex-1 bg-navy-100" /><span className="flex h-7 w-7 items-center justify-center rounded-full bg-navy-50 text-[10px] font-bold text-navy-400">OR</span><span className="h-px flex-1 bg-navy-100" /></div>
            <p className="text-center text-xs leading-5 text-navy-400">You’ll be redirected to your organization’s secure AI-SEC Customers sign-in.</p>
            <p className="mt-5 text-center text-xs text-navy-400">Endpoint Protection System</p>
          </section>
        </div>
      </div>
    </main>
  );
}
