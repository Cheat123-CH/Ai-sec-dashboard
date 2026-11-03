import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight, Check, Eye, EyeOff, KeyRound, LockKeyhole, Monitor,
  Shield, ShieldCheck, UserRound,
} from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';

export default function AuthScreen() {
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in');
  const [username, setUsername] = useState(() => localStorage.getItem('aisec-remembered-username') ?? '');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [remember, setRemember] = useState(Boolean(localStorage.getItem('aisec-remembered-username')));
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({ username: '', password: '' });
  const { signIn, signUp } = useAuth();

  useEffect(() => {
    document.title = 'Sign In | Endpoint Protection';
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = {
      username: username.trim() ? '' : 'Username is required.',
      password: password ? '' : 'Password is required.',
    };
    setFieldErrors(nextErrors);
    setFormError('');
    setMessage('');
    if (nextErrors.username || nextErrors.password) return;

    setBusy(true);
    const result = mode === 'sign-in'
      ? await signIn(username.trim(), password)
      : await signUp(username.trim(), password, name.trim());

    if (result.error) {
      setFormError(mode === 'sign-in' ? 'Invalid username or password.' : result.error);
    } else if (mode === 'sign-up') {
      setMessage('Administrator account created. You can now sign in.');
      setMode('sign-in');
      setPassword('');
    } else if (remember) {
      localStorage.setItem('aisec-remembered-username', username.trim());
    } else {
      localStorage.removeItem('aisec-remembered-username');
    }
    setBusy(false);
  };

  const toggleMode = () => {
    setMode((current) => current === 'sign-in' ? 'sign-up' : 'sign-in');
    setFormError('');
    setMessage('');
    setFieldErrors({ username: '', password: '' });
  };

  return (
    <main className="auth-shell min-h-screen overflow-hidden px-5 py-6 sm:px-8 lg:px-12">
      <div className="auth-dots" aria-hidden="true" />
      <div className="auth-wave auth-wave-one" aria-hidden="true" />
      <div className="auth-wave auth-wave-two" aria-hidden="true" />
      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-7xl flex-col">
        <header className="flex items-center gap-4 text-navy-900"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-aisec-600 text-white shadow-lg shadow-blue-200"><ShieldCheck size={23} /></div><span className="h-9 w-px bg-navy-200" /><div><p className="text-sm font-bold leading-tight">Endpoint</p><p className="text-sm font-bold leading-tight">Protection</p></div></header>
        <div className="grid flex-1 items-center gap-12 py-12 lg:grid-cols-[1fr_460px] lg:gap-20 lg:py-10">
          <section className="auth-branding max-w-2xl"><p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-aisec-700">Secure operations console</p><h1 className="max-w-xl text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">Endpoint Protection</h1><p className="mt-4 max-w-lg text-lg leading-8 text-navy-600">Secure Your Device, Protect Your Organization</p><SecurityIllustration /></section>
          <section className="auth-card rounded-[24px] border border-white/80 bg-white p-6 shadow-2xl shadow-blue-300/30 sm:p-10"><div className="mb-8"><div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-aisec-50 text-aisec-600"><LockKeyhole size={23} /></div><h2 className="text-3xl font-bold text-navy-900">{mode === 'sign-in' ? 'Sign In' : 'Create Account'}</h2><p className="mt-2 text-sm leading-6 text-navy-500">{mode === 'sign-in' ? 'Access your Endpoint Protection account' : 'Create an account for your security operations console'}</p></div>
            {formError && <div role="alert" aria-live="assertive" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-700">{formError}</div>}
            {message && <div role="status" aria-live="polite" className="mb-4 rounded-xl border border-green-200 bg-green-50 px-3.5 py-3 text-sm font-medium text-green-700">{message}</div>}
            <form onSubmit={submit} noValidate className="space-y-4">
              {mode === 'sign-up' && <label className="block"><span className="mb-2 block text-sm font-semibold text-navy-800">Display name</span><div className="auth-input-wrap"><UserRound size={18} /><input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Amelia Rahman" aria-label="Display name" /></div></label>}
              <label className="block"><span className="mb-2 block text-sm font-semibold text-navy-800">Username</span><div className={`auth-input-wrap ${fieldErrors.username ? 'auth-input-error' : ''}`}><UserRound size={18} /><input required type="text" value={username} onChange={(event) => { setUsername(event.target.value); setFieldErrors((current) => ({ ...current, username: '' })); }} placeholder="Username" aria-label="Username" aria-invalid={Boolean(fieldErrors.username)} /></div>{fieldErrors.username && <span className="mt-1.5 block text-xs font-medium text-red-600" aria-live="polite">{fieldErrors.username}</span>}</label>
              <label className="block"><span className="mb-2 block text-sm font-semibold text-navy-800">Password</span><div className={`auth-input-wrap ${fieldErrors.password ? 'auth-input-error' : ''}`}><KeyRound size={18} /><input required type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => { setPassword(event.target.value); setFieldErrors((current) => ({ ...current, password: '' })); }} placeholder="Password" aria-label="Password" aria-invalid={Boolean(fieldErrors.password)} />{<button type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="auth-eye">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>}</div>{fieldErrors.password && <span className="mt-1.5 block text-xs font-medium text-red-600" aria-live="polite">{fieldErrors.password}</span>}</label>
              {mode === 'sign-in' && <div className="flex items-center justify-between gap-3 py-1"><label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-navy-600"><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} className="h-4 w-4 rounded border-navy-300 text-aisec-600 focus:ring-aisec-400" />Remember me</label><button type="button" onClick={() => setMessage('Contact your security administrator to reset your password.')} className="text-xs font-semibold text-aisec-700 hover:text-aisec-800">Forgot password?</button></div>}
              <button type="submit" disabled={busy} className="auth-submit mt-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-70">{busy ? <><span className="auth-spinner" /> Signing in…</> : <>{mode === 'sign-in' ? 'Login' : 'Create account'} <ArrowRight size={17} /></>}</button>
            </form>
            <div className="my-7 flex items-center gap-3"><span className="h-px flex-1 bg-navy-100" /><span className="flex h-7 w-7 items-center justify-center rounded-full bg-aisec-50 text-aisec-600"><Shield size={14} /></span><span className="h-px flex-1 bg-navy-100" /></div><p className="text-center text-xs text-navy-400">Endpoint Protection System</p><p className="mt-5 text-center text-sm text-navy-500">{mode === 'sign-in' ? 'Need administrator access?' : 'Already have an account?'} <button type="button" onClick={toggleMode} className="font-semibold text-aisec-700 hover:text-aisec-800">{mode === 'sign-in' ? 'Create an account' : 'Sign in'}</button></p>
          </section>
        </div>
      </div>
    </main>
  );
}

function SecurityIllustration() {
  return <div className="relative mt-10 hidden h-[300px] max-w-[560px] lg:block" aria-label="Laptop protected by endpoint security"><div className="auth-orbit" /><svg className="absolute left-1/2 top-1/2 h-[270px] w-[430px] -translate-x-1/2 -translate-y-1/2" viewBox="0 0 430 270" role="img" aria-label="Silver laptop with a blue shield and checkmark"><defs><linearGradient id="laptop-shell" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#f8fbff" /><stop offset="0.55" stopColor="#cbd9e8" /><stop offset="1" stopColor="#91a6bf" /></linearGradient><linearGradient id="screen-glow" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#2278ee" /><stop offset="1" stopColor="#0b4fb9" /></linearGradient><filter id="soft-glow"><feGaussianBlur stdDeviation="7" /></filter></defs><ellipse cx="215" cy="226" rx="126" ry="14" fill="#6f9ed0" opacity=".25" filter="url(#soft-glow)" /><path d="M117 55c0-8 7-15 15-15h166c8 0 15 7 15 15v113H117V55Z" fill="url(#laptop-shell)" stroke="#8ba2bc" strokeWidth="2" /><rect x="130" y="53" width="170" height="99" rx="6" fill="url(#screen-glow)" /><path d="M215 72l29 12v25c0 20-13 34-29 40-16-6-29-20-29-40V84l29-12Z" fill="white" opacity=".96" /><path d="m200 106 10 10 21-24" fill="none" stroke="#1870e8" strokeLinecap="round" strokeLinejoin="round" strokeWidth="7" /><path d="M75 168h280l-22 26H97l-22-26Z" fill="url(#laptop-shell)" stroke="#8ba2bc" strokeWidth="2" /><path d="M99 179h232" stroke="#eef5fc" strokeLinecap="round" strokeWidth="3" opacity=".8" /><circle cx="215" cy="178" r="2.5" fill="#6d87a4" /></svg><div className="auth-tile auth-tile-one"><Shield size={20} /></div><div className="auth-tile auth-tile-two"><LockKeyhole size={20} /></div><div className="auth-tile auth-tile-three"><Monitor size={20} /></div></div>;
}
