import React, { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import type { User } from 'firebase/auth';
import { isFirebaseConfigured } from '../lib/firebase';
import {
  changeCurrentUserPassword,
  createOrRepairUserProfile,
  deleteCurrentUserAccount,
  getUserProfile,
  listenToAuth,
  loginWithEmail,
  loginWithGoogle as loginWithGoogleHelper,
  logoutUser,
  reloadCurrentUser,
  sendCurrentUserVerificationEmail,
  sendPasswordResetEmail,
  signupWithEmail,
  updateCurrentUserProfile,
  type ProfileUpdateInput,
  type UserPlan,
  type UserProfile,
  type UserRole,
} from '../lib/firebaseAuth';

interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
}

interface AuthContextType {
  currentUser: User | null;
  user: AuthUser | null;
  userProfile: UserProfile | null;
  loading: boolean;
  authReady: boolean;
  isAuthenticated: boolean;
  isEmailVerified: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  role: UserRole;
  plan: UserPlan;
  authConfigured: boolean;
  login: (email: string, password: string, remember?: boolean) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshAuthState: () => Promise<void>;
  refreshUserProfile: () => Promise<UserProfile | null>;
  updateUserProfile: (input: ProfileUpdateInput) => Promise<UserProfile | null>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  deleteAccount: (currentPassword?: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

const ADMIN_USER_UID = ((import.meta as any).env?.VITE_ADMIN_USER_UID as string | undefined) || '';
const ADMIN_USER_EMAIL = ((import.meta as any).env?.VITE_ADMIN_USER_EMAIL as string | undefined) || '';

function normalizeUser(user: User | null): AuthUser | null {
  if (!user) return null;
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    emailVerified: user.emailVerified || user.providerData.some(provider => provider.providerId === 'google.com'),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    let authRun = 0;

    const unsubscribe = listenToAuth(current => {
      authRun += 1;
      const runId = authRun;
      setLoading(true);
      setCurrentUser(current);

      if (!current) {
        setUser(null);
        setUserProfile(null);
        setLoading(false);
        return;
      }

      void (async () => {
        try {
          const profile = await createOrRepairUserProfile(current);
          if (!mounted || runId !== authRun) return;
          if (profile.status === 'blocked' || profile.status === 'deleted') {
            await logoutUser();
            return;
          }
          setUser(normalizeUser(current));
          setUserProfile(profile);
        } catch {
          if (!mounted || runId !== authRun) return;
          setUser(normalizeUser(current));
          setUserProfile(null);
        } finally {
          if (mounted && runId === authRun) setLoading(false);
        }
      })();
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const refreshUserProfile = async () => {
    if (!currentUser) {
      setUserProfile(null);
      return null;
    }
    const profile = await getUserProfile(currentUser);
    setUserProfile(profile);
    setUser(normalizeUser(currentUser));
    return profile;
  };

  const refreshAuthState = async () => {
    const refreshed = await reloadCurrentUser();
    if (!refreshed) {
      setCurrentUser(null);
      setUser(null);
      setUserProfile(null);
      return;
    }
    setCurrentUser(refreshed);
    setUser(normalizeUser(refreshed));
    const profile = await getUserProfile(refreshed);
    setUserProfile(profile);
  };

  const login = async (email: string, password: string, remember = true) => {
    await loginWithEmail(email, password, remember);
  };

  const signup = async (name: string, email: string, password: string) => {
    await signupWithEmail(name, email, password);
  };

  const loginWithGoogle = async () => {
    await loginWithGoogleHelper();
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(email);
  };

  const logout = async () => {
    await logoutUser();
    setCurrentUser(null);
    setUser(null);
    setUserProfile(null);
  };

  const updateUserProfile = async (input: ProfileUpdateInput) => {
    const profile = await updateCurrentUserProfile(input);
    setUserProfile(profile);
    setCurrentUser(prev => prev);
    if (currentUser) setUser(normalizeUser(currentUser));
    return profile;
  };

  const value = useMemo<AuthContextType>(() => {
    const role = userProfile?.role || 'user';
    const plan = userProfile?.plan || 'free';
    const envAdminAllowed = Boolean(user && (user.uid === ADMIN_USER_UID || user.email === ADMIN_USER_EMAIL));
    const verified = Boolean(user?.emailVerified || userProfile?.emailVerified);
    const superAdmin = role === 'super_admin';

    return {
      currentUser,
      user,
      userProfile,
      loading,
      authReady: !loading,
      isAuthenticated: Boolean(user),
      isEmailVerified: verified,
      isAdmin: role === 'admin' || superAdmin || envAdminAllowed,
      isSuperAdmin: superAdmin,
      role,
      plan,
      authConfigured: isFirebaseConfigured,
      login,
      signup,
      loginWithGoogle,
      resetPassword,
      sendPasswordReset: resetPassword,
      logout,
      resendVerificationEmail: sendCurrentUserVerificationEmail,
      refreshAuthState,
      refreshUserProfile,
      updateUserProfile,
      changePassword: changeCurrentUserPassword,
      deleteAccount: deleteCurrentUserAccount,
    };
  }, [currentUser, loading, user, userProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
