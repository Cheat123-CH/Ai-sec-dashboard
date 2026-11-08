import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight, Check, Eye, EyeOff, KeyRound, LockKeyhole, Monitor,
  Shield, ShieldCheck, UserRound,
} from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';

// Change this value to change the pre-filled demo username.
const DEFAULT_USERNAME = 'admin';

export default function AuthScreen() {
  const [username, setUsername] = useState(DEFAULT_USERNAME);
  // Password starts empty, so the user must enter it each time.
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [resetMode, setResetMode] = useState(false);
  const [resetAddress, setResetAddress] = useState('');
  const [resetError, setResetError] = useState('');
  const { signIn } = useAuth();

  useEffect(() => {
    document.title = resetMode ? 'Reset Password | Endpoint Protection' : 'Sign In | Endpoint Protection';
  }, [resetMode]);

  // Validate the login fields and sign in without reloading the page.
  const submitLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');
    setMessage('');
    if (!username.trim() || !password) {
      setFormError('Username and password are required.');
      return;
    }

    setBusy(true);
    const result = await signIn(username.trim(), password);
    setBusy(false);
    if (result.error) setFormError('Invalid username or password');
  };

  // Show a demo confirmation; this form does not send an actual email.
  const submitReset = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setResetError('');
    setMessage('');
    if (!resetAddress.trim()) {
      setResetError('Enter your username or email address.');
      return;
    }
    setMessage('If this account exists, a reset link has been sent.');
  };

  // Return to the login form and clear previous messages.
  const backToLogin = () => {
    setResetMode(false);
    setFormError('');
    setResetError('');
    setMessage('');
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
          <div>
            <p className="text-sm font-bold leading-tight">Endpoint</p>
            <p className="text-sm font-bold leading-tight">Protection</p>
          </div>
        </header>

        <div className="grid flex-1 items-center gap-12 py-12 lg:grid-cols-[1fr_460px] lg:gap-20 lg:py-10">
          <section className="auth-branding max-w-2xl">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-aisec-700">Secure operations console</p>
            <h1 className="max-w-xl text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">Endpoint Protection</h1>
            <p className="mt-4 max-w-lg text-lg leading-8 text-navy-600">Secure Your Device, Protect Your Organization</p>
            <SecurityIllustration />
          </section>

          <section className="auth-card rounded-[24px] border border-white/80 bg-white p-6 shadow-2xl shadow-blue-300/30 sm:p-10">
            <div className="mb-8">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-aisec-50 text-aisec-600">
                {resetMode ? <KeyRound size={23} /> : <LockKeyhole size={23} />}
              </div>
              <h2 className="text-3xl font-bold text-navy-900">{resetMode ? 'Reset Password' : 'Sign In'}</h2>
              <p className="mt-2 text-sm leading-6 text-navy-500">
                {resetMode ? 'Enter your username or email to request a reset link.' : 'Access your Endpoint Protection account'}
              </p>
            </div>

            {formError && <div role="alert" aria-live="assertive" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-700">{formError}</div>}
            {resetError && <div role="alert" aria-live="assertive" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-700">{resetError}</div>}
            {message && <div role="status" aria-live="polite" className="mb-4 rounded-xl border border-green-200 bg-green-50 px-3.5 py-3 text-sm font-medium text-green-700">{message}</div>}

            {resetMode ? (
              <form onSubmit={submitReset} className="space-y-4">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-navy-800">Username or email</span>
                  <div className="auth-input-wrap"><UserRound size={18} aria-hidden="true" /><input type="text" autoComplete="username" value={resetAddress} onChange={(event) => setResetAddress(event.target.value)} placeholder="Username or email" required aria-label="Username or email" /></div>
                </label>
                <button type="submit" className="auth-submit mt-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white">Send reset link <ArrowRight size={17} /></button>
                <button type="button" onClick={backToLogin} className="w-full py-2 text-sm font-semibold text-aisec-700 hover:text-aisec-800">Back to login</button>
              </form>
            ) : (
              <form onSubmit={submitLogin} noValidate className="space-y-4">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-navy-800">Username</span>
                  <div className="auth-input-wrap"><UserRound size={18} aria-hidden="true" /><input required type="text" autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Username" aria-label="Username" /></div>
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-navy-800">Password</span>
                  <div className="auth-input-wrap"><KeyRound size={18} aria-hidden="true" /><input required type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" aria-label="Password" /><button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="auth-eye">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
                </label>
                <div className="flex justify-end py-1">
                  <button type="button" onClick={() => { setResetMode(true); setMessage(''); setFormError(''); }} className="text-xs font-semibold text-aisec-700 hover:text-aisec-800">Forgot password?</button>
                </div>
                <button type="submit" disabled={busy} className="auth-submit mt-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-70">
                  {busy ? <><span className="auth-spinner" /> Signing in…</> : <>Login <ArrowRight size={17} /></>}
                </button>
              </form>
            )}

            <div className="my-7 flex items-center gap-3" aria-hidden="true"><span className="h-px flex-1 bg-navy-100" /><span className="flex h-7 w-7 items-center justify-center rounded-full bg-aisec-50 text-aisec-600"><Shield size={14} /></span><span className="h-px flex-1 bg-navy-100" /></div>
            <p className="text-center text-xs text-navy-400">Endpoint Protection System</p>
          </section>
        </div>
      </div>
    </main>
  );
}

// Decorative security artwork shown beside the login card on larger screens.
function SecurityIllustration() {
  return (
    <div className="relative mt-10 hidden h-[300px] max-w-[560px] lg:block" aria-label="Laptop protected by endpoint security">
      <div className="auth-orbit" />
      <svg className="absolute left-1/2 top-1/2 h-[270px] w-[430px] -translate-x-1/2 -translate-y-1/2" viewBox="0 0 430 270" role="img" aria-label="Silver laptop with a blue shield and checkmark">
        <defs>
          <linearGradient id="login-laptop" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#f8fbff" /><stop offset="0.55" stopColor="#cbd9e8" /><stop offset="1" stopColor="#91a6bf" /></linearGradient>
          <linearGradient id="login-screen" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#2278ee" /><stop offset="1" stopColor="#0b4fb9" /></linearGradient>
        </defs>
        <ellipse cx="215" cy="226" rx="126" ry="14" fill="#6f9ed0" opacity=".25" />
        <path d="M117 55c0-8 7-15 15-15h166c8 0 15 7 15 15v113H117V55Z" fill="url(#login-laptop)" stroke="#8ba2bc" strokeWidth="2" />
        <rect x="130" y="53" width="170" height="99" rx="6" fill="url(#login-screen)" />
        <path d="m215 72 29 12v25c0 20-13 34-29 40-16-6-29-20-29-40V84l29-12Z" fill="white" opacity=".96" />
        <path d="m200 106 10 10 21-24" fill="none" stroke="#1870e8" strokeLinecap="round" strokeLinejoin="round" strokeWidth="7" />
        <path d="M75 168h280l-22 26H97l-22-26Z" fill="url(#login-laptop)" stroke="#8ba2bc" strokeWidth="2" />
        <path d="M99 179h232" stroke="#eef5fc" strokeLinecap="round" strokeWidth="3" opacity=".8" />
        <circle cx="215" cy="178" r="2.5" fill="#6d87a4" />
      </svg>
      <div className="auth-tile auth-tile-one"><Shield size={20} /></div>
      <div className="auth-tile auth-tile-two"><LockKeyhole size={20} /></div>
      <div className="auth-tile auth-tile-three"><Monitor size={20} /></div>
      <div className="sr-only"><Check /></div>
    </div>
  );
}
