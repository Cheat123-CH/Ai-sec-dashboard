import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, KeyRound, LockKeyhole, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';

// Change these values to change the pre-filled demo credentials.
const DEFAULT_USERNAME = 'admin';
const DEFAULT_PASSWORD = 'ai_dec';

export default function AuthScreen() {
  const [username, setUsername] = useState(DEFAULT_USERNAME);
  const [password, setPassword] = useState(DEFAULT_PASSWORD);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [resetMode, setResetMode] = useState(false);
  const [resetAddress, setResetAddress] = useState('');
  const { signIn } = useAuth();

  useEffect(() => {
    document.title = resetMode ? 'Reset Password | Endpoint Protection' : 'Sign In | Endpoint Protection';
  }, [resetMode]);

  // Check the entered login and display an error without reloading the page.
  const submitLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setMessage('');

    if (!username.trim() || !password) {
      setError('Enter both your username and password.');
      return;
    }

    setBusy(true);
    const result = await signIn(username.trim(), password);
    setBusy(false);

    if (result.error) setError('Invalid username or password');
  };

  // Demo reset form: it shows a confirmation but does not send an email.
  const submitReset = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!resetAddress.trim()) {
      setMessage('Enter your username or email address.');
      return;
    }
    setMessage('If this account exists, a reset link has been sent.');
  };

  // Return to the login form and clear old messages.
  const backToLogin = () => {
    setResetMode(false);
    setMessage('');
    setError('');
  };

  return (
    <main className="auth-shell min-h-screen overflow-hidden px-5 py-6 sm:px-8 lg:px-12">
      <div className="auth-dots" aria-hidden="true" />
      <div className="auth-wave auth-wave-one" aria-hidden="true" />
      <div className="auth-wave auth-wave-two" aria-hidden="true" />

      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-7xl flex-col">
        <header className="flex items-center gap-4 text-navy-900">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-aisec-600 text-white shadow-lg shadow-blue-200">
            <ShieldCheck size={23} aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold leading-tight">Endpoint</p>
            <p className="text-sm font-bold leading-tight">Protection</p>
          </div>
        </header>

        <div className="grid flex-1 items-center gap-12 py-12 lg:grid-cols-[1fr_460px] lg:gap-20 lg:py-10">
          <section className="auth-branding max-w-2xl">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-aisec-700">Secure operations console</p>
            <h1 className="max-w-xl text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">Endpoint Protection</h1>
            <p className="mt-4 max-w-lg text-lg leading-8 text-navy-600">Secure your device, protect your organization.</p>
          </section>

          <section className="auth-card rounded-[24px] border border-white/80 bg-white p-6 shadow-2xl shadow-blue-300/30 sm:p-10">
            <div className="mb-8">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-aisec-50 text-aisec-600">
                {resetMode ? <KeyRound size={23} aria-hidden="true" /> : <LockKeyhole size={23} aria-hidden="true" />}
              </div>
              <h2 className="text-3xl font-bold text-navy-900">{resetMode ? 'Reset password' : 'Sign In'}</h2>
              <p className="mt-2 text-sm leading-6 text-navy-500">
                {resetMode ? 'Enter your username or email to request a reset link.' : 'Access your Endpoint Protection account.'}
              </p>
            </div>

            {error && <div role="alert" aria-live="assertive" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-700">{error}</div>}
            {message && <div role="status" aria-live="polite" className="mb-4 rounded-xl border border-green-200 bg-green-50 px-3.5 py-3 text-sm font-medium text-green-700">{message}</div>}

            {resetMode ? (
              <form onSubmit={submitReset} className="space-y-4">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-navy-800">Username or email</span>
                  <input type="text" autoComplete="username" value={resetAddress} onChange={(event) => setResetAddress(event.target.value)} required className="min-h-12 w-full rounded-xl border border-navy-200 px-4 text-sm text-navy-900 outline-none focus:border-aisec-500 focus:ring-2 focus:ring-aisec-100" />
                </label>
                <button type="submit" className="auth-submit inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white">Send reset link <ArrowRight size={17} aria-hidden="true" /></button>
                <button type="button" onClick={backToLogin} className="w-full py-2 text-sm font-semibold text-aisec-700 hover:underline">Back to login</button>
              </form>
            ) : (
              <form onSubmit={submitLogin} className="space-y-4">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-navy-800">Username</span>
                  <input type="text" autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} required className="min-h-12 w-full rounded-xl border border-navy-200 px-4 text-sm text-navy-900 outline-none focus:border-aisec-500 focus:ring-2 focus:ring-aisec-100" />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-navy-800">Password</span>
                  <span className="flex min-h-12 items-center rounded-xl border border-navy-200 pr-3 focus-within:border-aisec-500 focus-within:ring-2 focus-within:ring-aisec-100">
                    <input type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required className="w-full bg-transparent px-4 text-sm text-navy-900 outline-none" />
                    <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="p-2 text-navy-500 hover:text-navy-800">
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </span>
                </label>
                <div className="flex justify-end py-1">
                  <button type="button" onClick={() => { setResetMode(true); setMessage(''); setError(''); }} className="text-sm font-semibold text-aisec-700 hover:underline">Forgot password?</button>
                </div>
                <button type="submit" disabled={busy} className="auth-submit inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60">
                  {busy ? 'Signing in…' : 'Sign in'} {!busy && <ArrowRight size={17} aria-hidden="true" />}
                </button>
              </form>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
