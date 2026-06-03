import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Globe, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/brand/BrandLogo';
import { validateLoginForm } from '../utils/authValidation';

const AUTH_REDIRECT_KEY = 'uthub_auth_redirect';

function redirectAfterAuth(navigateToPage: (page: string) => void) {
  const target = sessionStorage.getItem(AUTH_REDIRECT_KEY);
  sessionStorage.removeItem(AUTH_REDIRECT_KEY);
  if (target && target !== '/login' && target !== '/signup') {
    window.history.pushState(null, '', target);
    window.dispatchEvent(new PopStateEvent('popstate'));
    return;
  }
  navigateToPage('dashboard');
}

export default function LoginPage() {
  const { darkMode, navigateToPage } = useApp();
  const { login, loginWithGoogle, authConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    const validation = validateLoginForm({ email, password });
    if (!validation.valid) {
      setError(validation.errors[0]);
      return;
    }
    setBusy(true);
    try {
      await login(email.trim(), password, rememberMe);
      redirectAfterAuth(navigateToPage);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed. Details check karke dobara try karo.');
    } finally {
      setBusy(false);
    }
  };

  const googleLogin = async () => {
    setError('');
    setBusy(true);
    try {
      await loginWithGoogle();
      redirectAfterAuth(navigateToPage);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed. Dobara try karo.');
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
        <h1 className="mb-2 text-3xl font-bold">Login</h1>
        <p className={`mb-6 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Dashboard, saved tools, billing aur premium features access karo.</p>
        {!authConfigured && (
          <div className={`mb-4 rounded-2xl border px-4 py-3 text-sm ${darkMode ? 'border-amber-400/30 bg-amber-400/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>
            Firebase Auth abhi configured nahi hai. `.env` me `VITE_FIREBASE_*` values add karo.
          </div>
        )}
        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm font-medium">
            Email
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="mt-2 w-full rounded-2xl border px-4 py-3 outline-none transition-colors focus:ring-2 focus:ring-purple-500"
            />
          </label>
          <label className="block text-sm font-medium">
            Password
            <div className="relative mt-2">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full rounded-2xl border px-4 py-3 pr-12 outline-none transition-colors focus:ring-2 focus:ring-purple-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(value => !value)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-gray-400 hover:text-purple-500"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </label>
          <div className="flex items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
              <input type="checkbox" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)} className="rounded border-gray-300 text-purple-600 focus:ring-purple-500" />
              Remember me
            </label>
            <button type="button" onClick={() => navigateToPage('forgot-password')} className="text-sm font-semibold text-purple-600 hover:underline">
              Forgot password?
            </button>
          </div>
          {error && <div className="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
          <button type="submit" disabled={busy || !authConfigured} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-3 font-semibold text-white disabled:opacity-60">
            <Lock className="h-4 w-4" /> {busy ? 'Signing in...' : 'Continue'}
          </button>
        </form>
        <div className="mt-4 space-y-3">
          <button type="button" disabled={busy || !authConfigured} onClick={googleLogin} className="flex w-full items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold hover:bg-gray-100 disabled:opacity-60 dark:hover:bg-gray-800">
            <Globe className="h-5 w-5" /> Continue with Google
          </button>
          <div className="text-center text-sm">
            Account nahi hai? <button type="button" onClick={() => navigateToPage('signup')} className="font-semibold text-purple-600 hover:underline">Create one</button>
          </div>
        </div>
      </div>
    </div>
  );
}
