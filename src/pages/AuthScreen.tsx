import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, LockKeyhole, Shield } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function AuthScreen() {
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    setError('');

    const result = mode === 'sign-in'
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { data: { display_name: name.trim() } } });

    if (result.error) {
      setError(result.error.message);
    } else if (mode === 'sign-up') {
      setMessage('Administrator account created. You can now sign in.');
      setMode('sign-in');
    }

    setBusy(false);
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-navy-50 px-5 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-navy-200 bg-white shadow-card lg:grid-cols-[1.05fr_0.95fr]">
        <section className="hidden bg-aisec-700 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15"><Shield size={23} /></div>
              <div><p className="text-sm font-bold tracking-tight">AI-SEC</p><p className="text-[10px] font-medium tracking-wide text-aisec-100">ENDPOINT PROTECTION</p></div>
            </div>
            <div className="mt-20 max-w-md"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-aisec-100">Security operations console</p><h1 className="mt-4 text-4xl font-bold leading-tight">See every endpoint clearly. Respond with confidence.</h1><p className="mt-5 text-sm leading-7 text-aisec-100">A focused workspace for monitoring endpoint health, investigating activity, and recording every administrator action.</p></div>
          </div>
          <div className="flex items-center gap-2 text-xs text-aisec-100"><CheckCircle2 size={15} /> Protected administrator access</div>
        </section>

        <section className="p-7 sm:p-10">
          <div className="mb-8 lg:hidden"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-aisec-600 text-white"><Shield size={20} /></div><div><p className="text-sm font-bold text-navy-900">AI-SEC</p><p className="text-[10px] font-medium tracking-wide text-navy-400">ENDPOINT PROTECTION</p></div></div></div>
          <div className="mb-8"><div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-aisec-50 text-aisec-600"><LockKeyhole size={21} /></div><h2 className="text-2xl font-bold text-navy-900">{mode === 'sign-in' ? 'Welcome back' : 'Create administrator access'}</h2><p className="mt-2 text-sm leading-6 text-navy-500">{mode === 'sign-in' ? 'Sign in to continue to your endpoint security console.' : 'Create an account for your security operations console.'}</p></div>
          <form onSubmit={submit} className="space-y-4">
            {mode === 'sign-up' && <label className="block"><span className="mb-1.5 block text-sm font-semibold text-navy-700">Display name</span><input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Amelia Rahman" className="w-full rounded-lg border border-navy-200 px-3.5 py-3 text-sm text-navy-800 outline-none transition focus:border-aisec-500 focus:ring-2 focus:ring-aisec-100" /></label>}
            <label className="block"><span className="mb-1.5 block text-sm font-semibold text-navy-700">Email address</span><input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="admin@company.com" className="w-full rounded-lg border border-navy-200 px-3.5 py-3 text-sm text-navy-800 outline-none transition focus:border-aisec-500 focus:ring-2 focus:ring-aisec-100" /></label>
            <label className="block"><span className="mb-1.5 block text-sm font-semibold text-navy-700">Password</span><input required minLength={6} type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 6 characters" className="w-full rounded-lg border border-navy-200 px-3.5 py-3 text-sm text-navy-800 outline-none transition focus:border-aisec-500 focus:ring-2 focus:ring-aisec-100" /></label>
            {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">{error}</p>}
            {message && <p role="status" className="rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 text-sm text-green-700">{message}</p>}
            <button type="submit" disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-aisec-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-aisec-700 disabled:cursor-not-allowed disabled:opacity-60">{busy ? 'Please wait…' : mode === 'sign-in' ? 'Sign in to console' : 'Create account'} {!busy && <ArrowRight size={16} />}</button>
          </form>
          <p className="mt-6 text-center text-sm text-navy-500">{mode === 'sign-in' ? 'Need administrator access?' : 'Already have an account?'} <button type="button" onClick={() => { setMode(mode === 'sign-in' ? 'sign-up' : 'sign-in'); setError(''); setMessage(''); }} className="font-semibold text-aisec-700 hover:text-aisec-800">{mode === 'sign-in' ? 'Create an account' : 'Sign in'}</button></p>
        </section>
      </div>
    </main>
  );
}
