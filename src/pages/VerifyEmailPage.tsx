import { useEffect, useState } from 'react';
import { MailCheck, RefreshCw, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/brand/BrandLogo';

export default function VerifyEmailPage() {
  const { darkMode, navigateToPage } = useApp();
  const { user, isEmailVerified, resendVerificationEmail, refreshAuthState, logout } = useAuth();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(45);

  useEffect(() => {
    if (!user) navigateToPage('login');
    if (user && isEmailVerified) navigateToPage('dashboard');
  }, [isEmailVerified, navigateToPage, user]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = window.setInterval(() => {
      setCooldown(value => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const resend = async () => {
    setError('');
    setMessage('');
    setBusy(true);
    try {
      await resendVerificationEmail();
      setCooldown(45);
      setMessage('Verification email resend ho gaya. Inbox/spam check karo.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Verification email send nahi ho paya.');
    } finally {
      setBusy(false);
    }
  };

  const refresh = async () => {
    setError('');
    setMessage('');
    setBusy(true);
    try {
      await refreshAuthState();
      setMessage('Verification status refresh ho gaya.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Status refresh nahi ho paya.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen px-4 pb-12 pt-24 flex items-center justify-center">
      <div className={`w-full max-w-lg rounded-3xl border p-8 shadow-xl backdrop-blur ${darkMode ? 'bg-gray-900/90 border-gray-800 text-white' : 'bg-white/95 border-gray-200 text-gray-900'}`}>
        <div className="mb-6 flex justify-center">
          <BrandLogo variant="auth" theme="auto" size="lg" />
        </div>
        <MailCheck className="mb-4 h-10 w-10 text-cyan-500" />
        <h1 className="text-3xl font-bold">Verify your email</h1>
        <p className={`mt-3 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
          Humne verification link {user?.email ? <span className="font-semibold">{user.email}</span> : 'aapke email'} par bheja hai. Link click karke yahan status refresh karo.
        </p>

        <div className={`mt-6 rounded-2xl border p-4 text-sm ${darkMode ? 'border-cyan-400/20 bg-cyan-400/10 text-cyan-100' : 'border-cyan-200 bg-cyan-50 text-cyan-900'}`}>
          Google login users usually already verified hote hain. Email/password users ko dashboard access se pehle verify karna chahiye.
        </div>

        {message && <div className="mt-4 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{message}</div>}
        {error && <div className="mt-4 rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={refresh} disabled={busy} className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60">
            <RefreshCw className="h-4 w-4" /> Refresh status
          </button>
          <button type="button" onClick={resend} disabled={busy || cooldown > 0} className="flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold disabled:opacity-60">
            <Send className="h-4 w-4" /> {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend email'}
          </button>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
          <button type="button" onClick={() => navigateToPage('dashboard')} className="font-semibold text-purple-600 hover:underline">Try dashboard</button>
          <button type="button" onClick={async () => { await logout(); navigateToPage('login'); }} className="font-semibold text-red-500 hover:underline">Use another account</button>
        </div>
      </div>
    </div>
  );
}
