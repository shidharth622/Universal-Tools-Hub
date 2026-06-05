import type { UserProfile } from './firebaseAuth';

export type AdminPermissionKey =
  | 'canManageUsers'
  | 'canManageAdmins'
  | 'canManagePayments'
  | 'canManageTools'
  | 'canManageAds'
  | 'canManageSEO'
  | 'canManageSettings'
  | 'canViewAnalytics'
  | 'canExportData'
  | 'canViewLogs';

export type AdminPermissions = Record<AdminPermissionKey, boolean> & {
  role: UserProfile['role'] | 'guest';
  active: boolean;
  envFallbackOnly: boolean;
};

export function isActiveAdminProfile(profile: UserProfile | null | undefined) {
  return profile?.status === 'active' && (profile.role === 'admin' || profile.role === 'super_admin');
}

export function isActiveSuperAdminProfile(profile: UserProfile | null | undefined) {
  return profile?.status === 'active' && profile.role === 'super_admin';
}

export function getAdminPermissions(profile: UserProfile | null | undefined, envAdminAllowed = false): AdminPermissions {
  const role = profile?.role || 'guest';
  const active = profile?.status === 'active';
  const admin = active && role === 'admin';
  const superAdmin = active && role === 'super_admin';
  const privileged = admin || superAdmin;

  return {
    role,
    active,
    envFallbackOnly: Boolean(envAdminAllowed && !privileged),
    canManageUsers: privileged,
    canManageAdmins: superAdmin,
    canManagePayments: superAdmin,
    canManageTools: privileged,
    canManageAds: privileged,
    canManageSEO: privileged,
    canManageSettings: superAdmin,
    canViewAnalytics: privileged,
    canExportData: superAdmin,
    canViewLogs: superAdmin,
  };
}

export const adminPermissionLabels: Record<AdminPermissionKey, string> = {
  canManageUsers: 'Manage users',
  canManageAdmins: 'Manage admins',
  canManagePayments: 'Manage payments',
  canManageTools: 'Manage tools',
  canManageAds: 'Manage ads',
  canManageSEO: 'Manage SEO',
  canManageSettings: 'Manage settings',
  canViewAnalytics: 'View analytics',
  canExportData: 'Export sensitive data',
  canViewLogs: 'View logs',
};
