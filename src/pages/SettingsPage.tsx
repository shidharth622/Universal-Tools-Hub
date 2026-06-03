import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Eye, EyeOff, Save, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { getPasswordStrength, validateProfileForm } from '../utils/authValidation';

export default function SettingsPage() {
  const { darkMode, language, setLanguage, currency, setCurrency, navigateToPage } = useApp();
  const { user, userProfile, updateUserProfile, changePassword, deleteAccount, logout, plan, role } = useAuth();
  const [name, setName] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [deleteText, setDeleteText] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const strength = useMemo(() => getPasswordStrength(newPassword), [newPassword]);
  const isPasswordProvider = (userProfile?.provider || 'password') === 'password';

  useEffect(() => {
    setName(userProfile?.name || user?.displayName || '');
    setPhotoURL(userProfile?.photoURL || user?.photoURL || '');
  }, [user?.displayName, user?.photoURL, userProfile?.name, userProfile?.photoURL]);

  const saveProfile = async (event: FormEvent) => {
    event.preventDefault();
    setMessage('');
    setError('');
    const validation = validateProfileForm({ name, photoURL });
    if (!validation.valid) {
      setError(validation.errors[0]);
      return;
    }
    setBusy(true);
    try {
      await updateUserProfile({ name: name.trim(), photoURL: photoURL.trim() || null });
      setMessage('Profile update ho gaya.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Profile update nahi ho paya.');
    } finally {
      setBusy(false);
    }
  };

  const savePassword = async (event: FormEvent) => {
    event.preventDefault();
    setMessage('');
    setError('');
    if (!isPasswordProvider) {
      setError('Password change ke liye password login account chahiye. Google users Google account settings use karein.');
      return;
    }
    if (strength.score < 5) {
      setError('New password strong hona chahiye: uppercase, lowercase, number aur special character add karo.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password aur confirm password match nahi kar rahe.');
      return;
    }
    setBusy(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setMessage('Password safely update ho gaya.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Password update nahi ho paya.');
    } finally {
      setBusy(false);
    }
  };

  const removeAccount = async () => {
    setMessage('');
    setError('');
    if (deleteText !== 'DELETE') {
      setError('Account delete karne ke liye DELETE type karo.');
      return;
    }
    setBusy(true);
    try {
      await deleteAccount(currentPassword || undefined);
      navigateToPage('home');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Account delete nahi ho paya.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen px-4 pb-12 pt-24">
      <div className={`mx-auto max-w-5xl rounded-3xl border p-8 shadow-xl backdrop-blur ${darkMode ? 'bg-gray-900/90 border-gray-800 text-white' : 'bg-white/95 border-gray-200 text-gray-900'}`}>
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold">Settings</h1>
            <p className={`mt-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Account, security, language aur product preferences manage karo.</p>
          </div>
          <button onClick={() => navigateToPage('dashboard')} className="rounded-2xl border px-4 py-2 text-sm font-semibold">Back to dashboard</button>
        </div>

        {message && <div className="mb-4 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{message}</div>}
        {error && <div className="mb-4 rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <form onSubmit={saveProfile} className={`rounded-2xl border p-6 ${darkMode ? 'bg-gray-800/80 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
            <h2 className="text-lg font-semibold">Profile</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium">
                Name
                <input value={name} onChange={e => setName(e.target.value)} className="mt-2 w-full rounded-2xl border px-4 py-3 bg-transparent outline-none focus:ring-2 focus:ring-purple-500" />
              </label>
              <label className="block text-sm font-medium">
                Email
                <input value={user?.email || ''} disabled className="mt-2 w-full rounded-2xl border px-4 py-3 bg-transparent opacity-70" />
              </label>
              <label className="block text-sm font-medium sm:col-span-2">
                Profile image URL
                <input value={photoURL} onChange={e => setPhotoURL(e.target.value)} placeholder="https://..." className="mt-2 w-full rounded-2xl border px-4 py-3 bg-transparent outline-none focus:ring-2 focus:ring-purple-500" />
              </label>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-cyan-500/10 px-3 py-1 font-semibold text-cyan-400">Plan: {plan}</span>
              <span className="rounded-full bg-purple-500/10 px-3 py-1 font-semibold text-purple-400">Role: {role}</span>
              <span className="rounded-full bg-emerald-500/10 px-3 py-1 font-semibold text-emerald-400">Status: {userProfile?.status || 'active'}</span>
            </div>
            <button type="submit" disabled={busy} className="mt-5 flex items-center gap-2 rounded-2xl bg-purple-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60">
              <Save className="h-4 w-4" /> Save profile
            </button>
          </form>

          <div className={`rounded-2xl border p-6 ${darkMode ? 'bg-gray-800/80 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
            <h2 className="text-lg font-semibold">Preferences</h2>
            <label className="mt-4 block text-sm font-medium">
              Language
              <select value={language} onChange={e => setLanguage(e.target.value)} className="mt-2 w-full rounded-2xl border px-4 py-3 bg-transparent text-sm">
                <option value="en">English</option>
                <option value="hi">Hindi</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="de">German</option>
                <option value="pt">Portuguese</option>
                <option value="ja">Japanese</option>
                <option value="zh">Chinese</option>
                <option value="ar">Arabic</option>
                <option value="ko">Korean</option>
                <option value="ru">Russian</option>
              </select>
            </label>
            <label className="mt-4 block text-sm font-medium">
              Currency
              <select value={currency} onChange={e => setCurrency(e.target.value)} className="mt-2 w-full rounded-2xl border px-4 py-3 bg-transparent text-sm">
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="INR">INR</option>
                <option value="JPY">JPY</option>
                <option value="AED">AED</option>
                <option value="SAR">SAR</option>
              </select>
            </label>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <form onSubmit={savePassword} className={`rounded-2xl border p-6 ${darkMode ? 'bg-gray-800/80 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
            <h2 className="text-lg font-semibold">Password</h2>
            <p className={`mt-1 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{isPasswordProvider ? 'Strong password use karo aur current password confirm karo.' : 'Google account password yahan change nahi hota.'}</p>
            <div className="mt-4 space-y-4">
              <input type={showPassword ? 'text' : 'password'} value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} placeholder="Current password" className="w-full rounded-2xl border px-4 py-3 bg-transparent outline-none focus:ring-2 focus:ring-purple-500" />
              <input type={showPassword ? 'text' : 'password'} value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="New password" className="w-full rounded-2xl border px-4 py-3 bg-transparent outline-none focus:ring-2 focus:ring-purple-500" />
              <input type={showPassword ? 'text' : 'password'} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Confirm new password" className="w-full rounded-2xl border px-4 py-3 bg-transparent outline-none focus:ring-2 focus:ring-purple-500" />
              {newPassword && <p className="text-xs text-gray-400">Strength: {strength.label}</p>}
              <button type="button" onClick={() => setShowPassword(value => !value)} className="inline-flex items-center gap-2 text-sm font-semibold text-purple-500">
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />} {showPassword ? 'Hide passwords' : 'Show passwords'}
              </button>
            </div>
            <button type="submit" disabled={busy || !isPasswordProvider} className="mt-5 rounded-2xl bg-cyan-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60">Update password</button>
          </form>

          <div className={`rounded-2xl border p-6 ${darkMode ? 'border-red-400/30 bg-red-500/10' : 'border-red-200 bg-red-50'}`}>
            <h2 className="text-lg font-semibold text-red-400">Danger zone</h2>
            <p className={`mt-2 text-sm ${darkMode ? 'text-red-100/80' : 'text-red-900'}`}>Account delete permanent action hai. Firestore user profile bhi remove ho jayega. Password accounts me recent login/current password required ho sakta hai.</p>
            <input value={deleteText} onChange={e => setDeleteText(e.target.value)} placeholder="Type DELETE" className="mt-4 w-full rounded-2xl border px-4 py-3 bg-transparent outline-none focus:ring-2 focus:ring-red-500" />
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={removeAccount} disabled={busy || deleteText !== 'DELETE'} className="inline-flex items-center gap-2 rounded-2xl bg-red-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60">
                <Trash2 className="h-4 w-4" /> Delete account
              </button>
              <button type="button" onClick={async () => { await logout(); navigateToPage('home'); }} className="rounded-2xl border px-4 py-3 text-sm font-semibold">Logout</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
