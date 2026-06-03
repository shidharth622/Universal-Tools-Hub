import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import type { UserPlan } from '../../lib/firebaseAuth';

type ProtectedRouteProps = {
  children: ReactNode;
  requireAdmin?: boolean;
  requireSuperAdmin?: boolean;
  requireEmailVerified?: boolean;
  requiredPlans?: UserPlan[];
  guestOnly?: boolean;
  adminAllowed?: boolean;
};

const AUTH_REDIRECT_KEY = 'uthub_auth_redirect';

export default function ProtectedRoute({
  children,
  requireAdmin = false,
  requireSuperAdmin = false,
  requireEmailVerified = false,
  requiredPlans,
  guestOnly = false,
  adminAllowed = false,
}: ProtectedRouteProps) {
  const { darkMode, navigateToPage } = useApp();
  const { user, userProfile, loading, isAdmin, isSuperAdmin, isEmailVerified, plan } = useAuth();
  const adminAccess = isAdmin || adminAllowed;

  useEffect(() => {
    if (!loading && guestOnly && user) {
      navigateToPage('dashboard');
    }
  }, [guestOnly, loading, navigateToPage, user]);

  const AuthCard = ({
    tone = 'cyan',
    title,
    description,
    actionLabel,
    action,
  }: {
    tone?: 'cyan' | 'amber' | 'red' | 'purple';
    title: string;
    description: string;
    actionLabel?: string;
    action?: () => void;
  }) => {
    const toneClass = {
      cyan: 'text-cyan-500',
      amber: 'text-amber-500',
      red: 'text-red-500',
      purple: 'text-purple-500',
    }[tone];

    return (
      <div className={`min-h-screen px-4 pt-24 ${darkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-950'}`}>
        <div className={`mx-auto max-w-md rounded-3xl border p-8 text-center shadow-xl ${darkMode ? 'border-white/10 bg-slate-900' : 'border-slate-200 bg-white'}`}>
          <ShieldCheck className={`mx-auto mb-3 h-10 w-10 ${toneClass}`} />
          <h1 className="text-2xl font-black">{title}</h1>
          <p className={`mt-2 text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{description}</p>
          {actionLabel && action && (
            <button type="button" onClick={action} className="mt-5 rounded-2xl bg-cyan-600 px-5 py-3 text-sm font-bold text-white hover:bg-cyan-500">
              {actionLabel}
            </button>
          )}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <AuthCard
        title="Checking authentication..."
        description="Account session verify ho raha hai. Ek moment."
      />
    );
  }

  if (guestOnly && user) {
    return (
      <AuthCard
        title="Redirecting..."
        description="Aap already signed in ho. Dashboard open ho raha hai."
      />
    );
  }

  if (!guestOnly && !user) {
    return (
      <AuthCard
        title="Login required"
        description="Is page ko access karne ke liye login zaruri hai."
        actionLabel="Go to login"
        action={() => {
          sessionStorage.setItem(AUTH_REDIRECT_KEY, window.location.pathname);
          navigateToPage('login');
        }}
      />
    );
  }

  if (userProfile?.status === 'blocked' || userProfile?.status === 'deleted') {
    return (
      <AuthCard
        tone="red"
        title="Account blocked"
        description="Is account ka access temporarily blocked hai. Support se contact karo."
      />
    );
  }

  if (requireEmailVerified && !isEmailVerified && !isSuperAdmin) {
    return (
      <AuthCard
        tone="amber"
        title="Email verification required"
        description="Dashboard aur account tools use karne ke liye email verify karo."
        actionLabel="Verify email"
        action={() => navigateToPage('verify-email')}
      />
    );
  }

  if (requireAdmin && !adminAccess) {
    return (
      <AuthCard
        tone="amber"
        title="Admin access required"
        description="Aap signed in ho, lekin is account ko admin role nahi mila hai."
      />
    );
  }

  if (requireSuperAdmin && !isSuperAdmin) {
    return (
      <AuthCard
        tone="red"
        title="Super admin required"
        description="Is sensitive admin action ke liye super_admin role required hai."
      />
    );
  }

  if (requiredPlans?.length && !requiredPlans.includes(plan) && !isSuperAdmin) {
    return (
      <AuthCard
        tone="purple"
        title="Upgrade required"
        description="Ye feature selected subscription plan ke liye available hai."
        actionLabel="View plans"
        action={() => navigateToPage('premium')}
      />
    );
  }

  return <>{children}</>;
}
