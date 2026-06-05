import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  onAuthStateChanged,
  reload,
  reauthenticateWithCredential,
  sendEmailVerification as firebaseSendEmailVerification,
  sendPasswordResetEmail as firebaseSendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
  type DocumentData,
} from 'firebase/firestore';
import { auth, db, googleProvider } from './firebase';

export type UserRole = 'user' | 'admin' | 'super_admin';
export type UserPlan = 'free' | 'pro' | 'premium' | 'lifetime';
export type UserStatus = 'active' | 'blocked' | 'suspended' | 'banned' | 'deleted';

export type UserProfile = {
  uid: string;
  name: string;
  email: string | null;
  photoURL: string | null;
  provider: string;
  role: UserRole;
  plan: UserPlan;
  emailVerified: boolean;
  createdAt: unknown;
  updatedAt: unknown;
  lastLoginAt: unknown;
  status: UserStatus;
  usageLimits: {
    daily: number;
    monthly: number;
    usedToday: number;
    usedThisMonth: number;
    lastResetDate: string;
  };
  preferences: {
    theme: 'system' | 'light' | 'dark';
    language: string;
    marketingEmails: boolean;
    assistantTips: boolean;
  };
};

export type ProfileUpdateInput = {
  name: string;
  photoURL?: string | null;
};

const authNotConfiguredMessage = 'Firebase Authentication is not configured yet. Add Firebase config values in your .env file.';

const defaultUsageLimits: UserProfile['usageLimits'] = {
  daily: 25,
  monthly: 500,
  usedToday: 0,
  usedThisMonth: 0,
  lastResetDate: new Date().toISOString().slice(0, 10),
};

const defaultPreferences: UserProfile['preferences'] = {
  theme: 'system',
  language: 'en',
  marketingEmails: false,
  assistantTips: true,
};

function requireAuth() {
  if (!auth) {
    throw new Error(authNotConfiguredMessage);
  }
  return auth;
}

function getProvider(user: User) {
  const providerId = user.providerData[0]?.providerId || 'password';
  if (providerId === 'google.com') return 'google';
  if (providerId === 'password') return 'password';
  return providerId;
}

function normalizeRole(value: unknown): UserRole {
  return value === 'admin' || value === 'super_admin' ? value : 'user';
}

function normalizePlan(value: unknown): UserPlan {
  return value === 'pro' || value === 'premium' || value === 'lifetime' ? value : 'free';
}

function normalizeStatus(value: unknown): UserStatus {
  return value === 'blocked' || value === 'deleted' ? value : 'active';
}

function userDoc(uid: string) {
  if (!db) return null;
  return doc(db, 'users', uid);
}

function fallbackProfile(user: User, name?: string): UserProfile {
  return {
    uid: user.uid,
    name: name?.trim() || user.displayName || user.email?.split('@')[0] || 'User',
    email: user.email,
    photoURL: user.photoURL,
    provider: getProvider(user),
    role: 'user',
    plan: 'free',
    emailVerified: user.emailVerified || getProvider(user) === 'google',
    createdAt: null,
    updatedAt: null,
    lastLoginAt: null,
    status: 'active',
    usageLimits: defaultUsageLimits,
    preferences: defaultPreferences,
  };
}

function profileFromDocument(user: User, data: DocumentData): UserProfile {
  return {
    uid: user.uid,
    name: typeof data.name === 'string' && data.name.trim() ? data.name : user.displayName || user.email?.split('@')[0] || 'User',
    email: typeof data.email === 'string' ? data.email : user.email,
    photoURL: typeof data.photoURL === 'string' ? data.photoURL : user.photoURL,
    provider: typeof data.provider === 'string' ? data.provider : getProvider(user),
    role: normalizeRole(data.role),
    plan: normalizePlan(data.plan),
    emailVerified: Boolean(data.emailVerified || user.emailVerified || getProvider(user) === 'google'),
    createdAt: data.createdAt || null,
    updatedAt: data.updatedAt || null,
    lastLoginAt: data.lastLoginAt || null,
    status: normalizeStatus(data.status),
    usageLimits: {
      ...defaultUsageLimits,
      ...(typeof data.usageLimits === 'object' && data.usageLimits ? data.usageLimits : {}),
    },
    preferences: {
      ...defaultPreferences,
      ...(typeof data.preferences === 'object' && data.preferences ? data.preferences : {}),
    },
  };
}

export function getFirebaseAuthErrorMessage(error: unknown) {
  const code = typeof error === 'object' && error && 'code' in error ? String((error as { code?: string }).code) : '';
  const fallback = error instanceof Error ? error.message : 'Authentication failed. Please try again.';

  const messages: Record<string, string> = {
    'auth/invalid-email': 'Email address valid nahi hai. Please sahi email enter karo.',
    'auth/user-disabled': 'Ye account disabled hai. Support se contact karo.',
    'auth/user-not-found': 'Is email se account nahi mila. Pehle signup karo.',
    'auth/wrong-password': 'Password galat hai. Dobara try karo.',
    'auth/invalid-credential': 'Email ya password galat hai. Details check karo.',
    'auth/email-already-in-use': 'Ye email already registered hai. Login karo ya forgot password use karo.',
    'auth/weak-password': 'Password weak hai. 8+ characters with uppercase, lowercase, number aur special character use karo.',
    'auth/missing-password': 'Password required hai.',
    'auth/popup-closed-by-user': 'Google sign-in cancel ho gaya. Dobara try karo.',
    'auth/popup-blocked': 'Popup block ho gaya. Browser me popups allow karke try karo.',
    'auth/cancelled-popup-request': 'Ek Google sign-in popup already open hai.',
    'auth/account-exists-with-different-credential': 'Is email ka account dusre login method se bana hua hai. Us method se login karo.',
    'auth/unauthorized-domain': 'Firebase me ye domain authorized nahi hai. Firebase Console > Authentication > Authorized domains me add karo.',
    'auth/network-request-failed': 'Network issue hai. Internet check karke try karo.',
    'auth/too-many-requests': 'Bahut attempts ho gaye. Thoda wait karke dobara try karo.',
    'auth/configuration-not-found': 'Firebase Auth provider enable nahi hai. Firebase Console me Email/Password ya Google provider enable karo.',
    'auth/operation-not-allowed': 'Ye sign-in method Firebase Console me enabled nahi hai.',
    'auth/requires-recent-login': 'Security ke liye recent login required hai. Logout/login karke dobara try karo.',
    'auth/credential-already-in-use': 'Ye credential kisi aur account se linked hai.',
    'auth/provider-already-linked': 'Ye provider account se already linked hai.',
  };

  return messages[code] || fallback || 'Authentication failed. Please try again.';
}

export async function createOrRepairUserProfile(user: User, provider = getProvider(user), preferredName?: string) {
  const ref = userDoc(user.uid);
  const nowFields = {
    updatedAt: serverTimestamp(),
    lastLoginAt: serverTimestamp(),
  };

  if (!ref) return fallbackProfile(user, preferredName);

  try {
    const snapshot = await getDoc(ref);
    const profileName = preferredName?.trim() || user.displayName || user.email?.split('@')[0] || 'User';

    if (!snapshot.exists()) {
      const newProfile = {
        uid: user.uid,
        name: profileName,
        email: user.email,
        photoURL: user.photoURL || null,
        provider,
        role: 'user',
        plan: 'free',
        emailVerified: user.emailVerified || provider === 'google',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
        status: 'active',
        usageLimits: defaultUsageLimits,
        preferences: defaultPreferences,
      };
      await setDoc(ref, newProfile);
      return {
        ...newProfile,
        createdAt: null,
        updatedAt: null,
        lastLoginAt: null,
      } as UserProfile;
    }

    const existing = snapshot.data();
    const repair: Record<string, unknown> = {
      ...nowFields,
      email: user.email,
      emailVerified: user.emailVerified || provider === 'google',
    };

    if (!existing.uid) repair.uid = user.uid;
    if (!existing.name) repair.name = profileName;
    if (existing.photoURL === undefined) repair.photoURL = user.photoURL || null;
    if (!existing.provider) repair.provider = provider;
    if (!existing.status) repair.status = 'active';
    if (!existing.usageLimits) repair.usageLimits = defaultUsageLimits;
    if (!existing.preferences) repair.preferences = defaultPreferences;
    if (!existing.createdAt) repair.createdAt = serverTimestamp();
    if (!existing.role) repair.role = 'user';
    if (!existing.plan) repair.plan = 'free';

    await updateDoc(ref, repair);
    return profileFromDocument(user, { ...existing, ...repair });
  } catch (error) {
    throw new Error(getFirebaseAuthErrorMessage(error));
  }
}

export async function getUserProfile(user: User) {
  const ref = userDoc(user.uid);
  if (!ref) return fallbackProfile(user);
  try {
    const snapshot = await getDoc(ref);
    return snapshot.exists() ? profileFromDocument(user, snapshot.data()) : createOrRepairUserProfile(user);
  } catch (error) {
    throw new Error(getFirebaseAuthErrorMessage(error));
  }
}

export async function signupWithEmail(name: string, email: string, password: string) {
  const firebaseAuth = requireAuth();
  await setPersistence(firebaseAuth, browserLocalPersistence);
  try {
    const credential = await createUserWithEmailAndPassword(firebaseAuth, email, password);
    await updateProfile(credential.user, { displayName: name.trim() });
    if (!credential.user.emailVerified) {
      await firebaseSendEmailVerification(credential.user).catch(() => undefined);
    }
    await createOrRepairUserProfile(credential.user, 'password', name);
    return credential.user;
  } catch (error) {
    throw new Error(getFirebaseAuthErrorMessage(error));
  }
}

export async function loginWithEmail(email: string, password: string, remember = true) {
  const firebaseAuth = requireAuth();
  await setPersistence(firebaseAuth, remember ? browserLocalPersistence : browserSessionPersistence);
  try {
    const credential = await signInWithEmailAndPassword(firebaseAuth, email, password);
    const profile = await createOrRepairUserProfile(credential.user, 'password');
          if (profile.status === 'blocked' || profile.status === 'deleted') {
      await signOut(firebaseAuth);
      throw new Error('Ye account blocked hai. Support se contact karo.');
    }
    return credential.user;
  } catch (error) {
    throw new Error(getFirebaseAuthErrorMessage(error));
  }
}

export async function loginWithGoogle() {
  const firebaseAuth = requireAuth();
  await setPersistence(firebaseAuth, browserLocalPersistence);
  try {
    const credential = await signInWithPopup(firebaseAuth, googleProvider);
    const profile = await createOrRepairUserProfile(credential.user, 'google');
    if (profile.status === 'blocked' || profile.status === 'deleted') {
      await signOut(firebaseAuth);
      throw new Error('Ye account blocked hai. Support se contact karo.');
    }
    return credential.user;
  } catch (error) {
    throw new Error(getFirebaseAuthErrorMessage(error));
  }
}

export async function logoutUser() {
  if (!auth) return;
  await signOut(auth);
}

export function listenToAuth(callback: (user: User | null) => void) {
  if (!auth) {
    callback(null);
    return () => undefined;
  }
  return onAuthStateChanged(auth, callback);
}

export async function sendPasswordResetEmail(email: string) {
  const firebaseAuth = requireAuth();
  try {
    await firebaseSendPasswordResetEmail(firebaseAuth, email);
  } catch (error) {
    throw new Error(getFirebaseAuthErrorMessage(error));
  }
}

export async function sendCurrentUserVerificationEmail() {
  const firebaseAuth = requireAuth();
  if (!firebaseAuth.currentUser) throw new Error('Verification email bhejne ke liye login required hai.');
  try {
    await firebaseSendEmailVerification(firebaseAuth.currentUser);
  } catch (error) {
    throw new Error(getFirebaseAuthErrorMessage(error));
  }
}

export async function reloadCurrentUser() {
  const firebaseAuth = requireAuth();
  if (!firebaseAuth.currentUser) return null;
  try {
    await reload(firebaseAuth.currentUser);
    await createOrRepairUserProfile(firebaseAuth.currentUser);
    return firebaseAuth.currentUser;
  } catch (error) {
    throw new Error(getFirebaseAuthErrorMessage(error));
  }
}

export async function updateCurrentUserProfile(input: ProfileUpdateInput) {
  const firebaseAuth = requireAuth();
  const currentUser = firebaseAuth.currentUser;
  if (!currentUser) throw new Error('Profile update ke liye login required hai.');
  try {
    const displayName = input.name.trim();
    const photoURL = input.photoURL?.trim() || null;
    await updateProfile(currentUser, { displayName, photoURL });
    const ref = userDoc(currentUser.uid);
    if (ref) {
      await updateDoc(ref, {
        name: displayName,
        photoURL,
        updatedAt: serverTimestamp(),
      });
    }
    return createOrRepairUserProfile(currentUser, getProvider(currentUser), displayName);
  } catch (error) {
    throw new Error(getFirebaseAuthErrorMessage(error));
  }
}

export async function changeCurrentUserPassword(currentPassword: string, newPassword: string) {
  const firebaseAuth = requireAuth();
  const currentUser = firebaseAuth.currentUser;
  if (!currentUser || !currentUser.email) throw new Error('Password change ke liye email login required hai.');
  try {
    const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
    await reauthenticateWithCredential(currentUser, credential);
    await updatePassword(currentUser, newPassword);
  } catch (error) {
    throw new Error(getFirebaseAuthErrorMessage(error));
  }
}

export async function deleteCurrentUserAccount(currentPassword?: string) {
  const firebaseAuth = requireAuth();
  const currentUser = firebaseAuth.currentUser;
  if (!currentUser) throw new Error('Account delete ke liye login required hai.');
  try {
    if (currentUser.email && currentPassword) {
      const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
      await reauthenticateWithCredential(currentUser, credential);
    }
    const ref = userDoc(currentUser.uid);
    if (ref) await deleteDoc(ref).catch(() => undefined);
    await deleteUser(currentUser);
  } catch (error) {
    throw new Error(getFirebaseAuthErrorMessage(error));
  }
}
