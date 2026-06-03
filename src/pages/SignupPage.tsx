import { useMemo, useState, type FormEvent } from 'react';
import { Eye, EyeOff, Globe, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/brand/BrandLogo';
import { getPasswordStrength, validateSignupForm } from '../utils/authValidation';

export default function SignupPage() {
  const { darkMode, navigateToPage } = useApp();
  const { signup, loginWithGoogle, authConfigured } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const strength = useMemo(() => getPasswordStrength(password), [password]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');
    const validation = validateSignupForm({
      name,
      email,
      password,
      confirmPassword: confirm,
      acceptedTerms,
    });
    if (!validation.valid) {
      setError(validation.errors[0]);
      return;
    }
    setBusy(true);
    try {
      await signup(name.trim(), email.trim(), password);
      setMessage('Account created. Verification email sent.');
      navigateToPage('verify-email');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Signup failed. Dobara try karo.');
    } finally {
      setBusy(false);
    }
  };

  const googleSignup = async () => {
    setError('');
    setBusy(true);
    try {
      await loginWithGoogle();
      navigateToPage('dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed. Dobara try karo.');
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
        <h1 className="mb-2 text-3xl font-bold">Create Account</h1>
        <p className={`mb-6 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Favorites, history, profile aur premium tools ke liye secure account banao.</p>
        {!authConfigured && (
          <div className={`mb-4 rounded-2xl border px-4 py-3 text-sm ${darkMode ? 'border-amber-400/30 bg-amber-400/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>
            Firebase Auth abhi configured nahi hai. `.env` me `VITE_FIREBASE_*` values add karo.
          </div>
        )}
        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm font-medium">
            Name
            <input type="text" required autoComplete="name" value={name} onChange={e => setName(e.target.value)} className="mt-2 w-full rounded-2xl border px-4 py-3 outline-none transition-colors focus:ring-2 focus:ring-purple-500" />
          </label>
          <label className="block text-sm font-medium">
            Email
            <input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className="mt-2 w-full rounded-2xl border px-4 py-3 outline-none transition-colors focus:ring-2 focus:ring-purple-500" />
          </label>
          <label className="block text-sm font-medium">
            Password
            <div className="relative mt-2">
              <input type={showPassword ? 'text' : 'password'} required autoComplete="new-password" minLength={8} value={password} onChange={e => setPassword(e.target.value)} className="w-full rounded-2xl border px-4 py-3 pr-12 outline-none transition-colors focus:ring-2 focus:ring-purple-500" />
              <button type="button" onClick={() => setShowPassword(value => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-gray-400 hover:text-purple-500" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            {password && (
              <div className="mt-2">
                <div className={`h-2 overflow-hidden rounded-full ${darkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
                  <div className={`h-full rounded-full ${strength.score >= 5 ? 'bg-emerald-500' : strength.score >= 3 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${Math.max(20, strength.score * 20)}%` }} />
                </div>
                <p className={`mt-1 text-xs ${strength.score >= 5 ? 'text-emerald-400' : strength.score >= 3 ? 'text-amber-400' : 'text-red-400'}`}>Password strength: {strength.label}</p>
              </div>
            )}
          </label>
          <label className="block text-sm font-medium">
            Confirm Password
            <input type={showPassword ? 'text' : 'password'} required autoComplete="new-password" minLength={8} value={confirm} onChange={e => setConfirm(e.target.value)} className="mt-2 w-full rounded-2xl border px-4 py-3 outline-none transition-colors focus:ring-2 focus:ring-purple-500" />
          </label>
          <label className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-300">
            <input type="checkbox" checked={acceptedTerms} onChange={e => setAcceptedTerms(e.target.checked)} className="mt-1 rounded border-gray-300 text-purple-600 focus:ring-purple-500" />
            <span>
              I agree to the{' '}
              <button type="button" onClick={() => navigateToPage('terms')} className="font-semibold text-purple-600 hover:underline">Terms</button>
              {' '}and{' '}
              <button type="button" onClick={() => navigateToPage('privacy')} className="font-semibold text-purple-600 hover:underline">Privacy Policy</button>.
            </span>
          </label>
          {message && <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{message}</div>}
          {error && <div className="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
          <button type="submit" disabled={busy || !authConfigured} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-3 font-semibold text-white disabled:opacity-60">
            <UserPlus className="h-4 w-4" /> {busy ? 'Creating...' : 'Create account'}
          </button>
        </form>
        <div className="mt-4 space-y-3">
          <button type="button" disabled={busy || !authConfigured} onClick={googleSignup} className="flex w-full items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold hover:bg-gray-100 disabled:opacity-60 dark:hover:bg-gray-800">
            <Globe className="h-5 w-5" /> Continue with Google
          </button>
          <div className="text-center text-sm">
            Already have an account? <button type="button" onClick={() => navigateToPage('login')} className="font-semibold text-purple-600 hover:underline">Log in</button>
          </div>
        </div>
      </div>
    </div>
  );
}
