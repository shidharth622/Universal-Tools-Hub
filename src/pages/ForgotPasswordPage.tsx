import { useState, type FormEvent } from 'react';
import { Mail } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/brand/BrandLogo';
import { validateResetPasswordForm } from '../utils/authValidation';

export default function ForgotPasswordPage() {
  const { darkMode, navigateToPage } = useApp();
  const { resetPassword, authConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');
    const validation = validateResetPasswordForm(email);
    if (!validation.valid) {
      setError(validation.errors[0]);
      return;
    }
    setBusy(true);
    try {
      await resetPassword(email.trim());
      setMessage('Password reset link sent. Inbox/spam dono check kar lena.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Reset link send nahi ho paya. Dobara try karo.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen px-4 pb-12 pt-24 flex items-center justify-center">
      <div className={`w-full max-w-md rounded-3xl border p-8 shadow-xl backdrop-blur ${darkMode ? 'bg-gray-900/90 border-gray-800 text-white' : 'bg-white/95 border-gray-200 text-gray-900'}`}>
        <div className="mb-6 flex justify-center">
          <BrandLogo variant="auth" theme="auto" size="lg" />
        </div>
        <h1 className="mb-2 text-3xl font-bold">Reset Password</h1>
        <p className={`mb-6 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Email enter karo, hum secure reset link bhej denge.</p>
        {!authConfigured && (
          <div className={`mb-4 rounded-2xl border px-4 py-3 text-sm ${darkMode ? 'border-amber-400/30 bg-amber-400/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>
            Firebase Auth abhi configured nahi hai. `.env` me `VITE_FIREBASE_*` values add karo.
          </div>
        )}
        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm font-medium">
            Email
            <input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className="mt-2 w-full rounded-2xl border px-4 py-3 outline-none transition-colors focus:ring-2 focus:ring-purple-500" />
          </label>
          {message && <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{message}</div>}
          {error && <div className="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
          <button type="submit" disabled={busy || !authConfigured} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-3 font-semibold text-white disabled:opacity-60">
            <Mail className="h-4 w-4" /> {busy ? 'Sending...' : 'Send reset link'}
          </button>
        </form>
        <div className="mt-4 text-center text-sm">
          Password yaad hai? <button type="button" onClick={() => navigateToPage('login')} className="font-semibold text-purple-600 hover:underline">Go back</button>
        </div>
      </div>
    </div>
  );
}
