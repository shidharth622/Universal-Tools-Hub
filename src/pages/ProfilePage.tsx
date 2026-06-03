import { ShieldCheck, UserCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

function formatProfileDate(value: unknown) {
  if (!value) return 'Not synced yet';
  if (value instanceof Date) return value.toLocaleString();
  if (typeof value === 'object' && value && 'toDate' in value && typeof (value as { toDate?: unknown }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().toLocaleString();
  }
  if (typeof value === 'string' || typeof value === 'number') {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
  }
  return 'Synced';
}

export default function ProfilePage() {
  const { darkMode, navigateToPage } = useApp();
  const { user, userProfile, isEmailVerified, isAdmin, plan, role } = useAuth();
  const avatar = userProfile?.photoURL || user?.photoURL;
  const name = userProfile?.name || user?.displayName || 'User';

  return (
    <div className="min-h-screen px-4 pb-12 pt-24">
      <div className={`mx-auto max-w-4xl rounded-3xl border p-8 shadow-xl backdrop-blur ${darkMode ? 'bg-gray-900/90 border-gray-800 text-white' : 'bg-white/95 border-gray-200 text-gray-900'}`}>
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            {avatar ? (
              <img src={avatar} alt={name} className="h-16 w-16 rounded-2xl object-cover ring-2 ring-cyan-400/40" />
            ) : (
              <UserCircle className="h-16 w-16 text-cyan-500" />
            )}
            <div className="min-w-0">
              <h1 className="truncate text-3xl font-bold">{name}</h1>
              <p className={`mt-1 truncate text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{user?.email || 'No email attached'}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => navigateToPage('settings')} className="rounded-2xl bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-500">Account settings</button>
            <button onClick={() => navigateToPage('dashboard')} className="rounded-2xl border px-4 py-2 text-sm font-semibold">Dashboard</button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Plan', plan],
            ['Role', isAdmin ? 'admin' : role],
            ['Email', isEmailVerified ? 'verified' : 'not verified'],
            ['Status', userProfile?.status || 'active'],
          ].map(([label, value]) => (
            <div key={label} className={`rounded-2xl border p-5 ${darkMode ? 'bg-gray-800/80 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
              <div className="text-xs font-bold uppercase tracking-[0.16em] text-gray-400">{label}</div>
              <div className="mt-2 text-lg font-black capitalize">{value}</div>
            </div>
          ))}
        </div>

        <div className={`mt-6 rounded-2xl border p-5 ${darkMode ? 'bg-gray-800/80 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-cyan-500" />
            <h2 className="text-lg font-semibold">Account details</h2>
          </div>
          <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <div className="font-semibold text-gray-400">User ID</div>
              <div className="mt-1 break-all font-mono">{user?.uid || '-'}</div>
            </div>
            <div>
              <div className="font-semibold text-gray-400">Provider</div>
              <div className="mt-1 capitalize">{userProfile?.provider || 'password'}</div>
            </div>
            <div>
              <div className="font-semibold text-gray-400">Created</div>
              <div className="mt-1">{formatProfileDate(userProfile?.createdAt)}</div>
            </div>
            <div>
              <div className="font-semibold text-gray-400">Last login</div>
              <div className="mt-1">{formatProfileDate(userProfile?.lastLoginAt)}</div>
            </div>
          </div>
        </div>

        {!isEmailVerified && (
          <div className={`mt-6 rounded-2xl border p-5 ${darkMode ? 'border-amber-400/30 bg-amber-400/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>
            Email verify karne se account recovery, dashboard access aur security stronger hoti hai.
            <button type="button" onClick={() => navigateToPage('verify-email')} className="ml-2 font-bold underline">Verify now</button>
          </div>
        )}
      </div>
    </div>
  );
}
