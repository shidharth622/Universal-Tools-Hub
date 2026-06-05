import { useEffect, useMemo, useState } from 'react';
import { Activity, Bell, Bot, CreditCard, FileText, Film, Gauge, HeartPulse, Image as ImageIcon, Lock, Megaphone, PlayCircle, RefreshCw, Save, Shield, Tags, Users, Wrench } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import {
  AdminPageHeader,
  ChartCard,
  CSVExportButton,
  DataTable,
  EmptyState,
  FirestoreErrorState,
  LoadingSkeleton,
  PlanBadge,
  RoleBadge,
  SearchFilterBar,
  StatCard,
  StatusBadge,
} from '../../components/admin/AdminPrimitives';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { categories, tools } from '../../data/tools';
import AdBanner from '../../components/AdBanner';
import {
  ADSENSE_ADS_TXT_LINE,
  ADSENSE_CLIENT_ID,
  ADSENSE_DEFAULT_EXCLUDED_ROUTES,
  ADSENSE_PUBLISHER_ID,
  ADSENSE_SLOTS,
  isAdsenseConfigured,
  isLocalAdsenseHost,
  isValidAdsenseSlot,
} from '../../config/adsenseConfig';
import { apiGet, apiPost } from '../../utils/api';
import { ADSENSE_SCRIPT_ID } from '../../utils/adsense';
import {
  adminCollections,
  getAdminCollection,
  getDashboardStats,
  getRecentAdminLogs,
  saveAdminDocument,
  updateUserPlan,
  updateUserRole,
  updateUserStatus,
  type AdminCollectionKey,
  type AdminDocument,
  type DashboardStats,
} from '../../lib/adminService';
import { adminPermissionLabels, getAdminPermissions } from '../../lib/adminPermissions';
import type { UserPlan, UserRole, UserStatus } from '../../lib/firebaseAuth';

type GenericPageConfig = {
  title: string;
  eyebrow: string;
  description: string;
  collectionKey: AdminCollectionKey;
  icon: typeof Users;
  superAdminOnly?: boolean;
  defaultDocId?: string;
  defaultPayload?: Record<string, unknown>;
};

function useCollectionRows(collectionKey: AdminCollectionKey, maxDocs = 120) {
  const [rows, setRows] = useState<AdminDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setRows(await getAdminCollection(collectionKey, maxDocs));
    } catch (err) {
      setRows([]);
      setError(err instanceof Error ? err.message : 'Unable to load Firestore collection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [collectionKey, maxDocs]);

  return { rows, loading, error, reload: load };
}

function includesSearch(row: Record<string, unknown>, search: string) {
  const q = search.trim().toLowerCase();
  if (!q) return true;
  return JSON.stringify(row).toLowerCase().includes(q);
}

function dateText(value: unknown) {
  if (!value) return '-';
  if (typeof value === 'object' && value && 'toDate' in value && typeof (value as { toDate?: unknown }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().toLocaleString();
  }
  return String(value);
}

function numberValue(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function AdminNotice({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-5 rounded-2xl border border-cyan-400/20 bg-cyan-500/10 px-4 py-3 text-sm text-cyan-100">
      {children}
    </div>
  );
}

export function AdminDashboardPage() {
  const { navigateToPage, toolUsage } = useApp();
  const { userProfile, isAdmin } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [logs, setLogs] = useState<AdminDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [nextStats, nextLogs] = await Promise.all([
        getDashboardStats(),
        getRecentAdminLogs(8).catch(() => []),
      ]);
      setStats(nextStats);
      setLogs(nextLogs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Dashboard stats unavailable.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const topTools = useMemo(() => Object.entries(toolUsage).sort(([, a], [, b]) => b - a).slice(0, 6), [toolUsage]);
  const permissions = useMemo(() => getAdminPermissions(userProfile, isAdmin), [isAdmin, userProfile]);

  return (
    <AdminLayout>
      <AdminPageHeader
        eyebrow="Admin command center"
        title="Universal Tools Hub Admin"
        description="Users, tools, revenue, support, SEO, ads, AI assistant and manual owner tasks from one protected dashboard."
        actions={<button type="button" onClick={load} className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-sm font-black text-slate-950"><RefreshCw className="h-4 w-4" /> Refresh</button>}
      />
      {loading && <LoadingSkeleton />}
      {error && <FirestoreErrorState message={error} />}
      {stats && (
        <>
          {stats.localFallback && <AdminNotice>Firestore stats unavailable, so dashboard is showing safe local project data for tools/categories only.</AdminNotice>}
          {permissions.envFallbackOnly && (
            <AdminNotice>
              Admin env fallback is letting this browser into the panel. Production authority should be completed by setting this user as `admin` or `super_admin` with `status=active` in Firestore `users/{'{uid}'}`.
            </AdminNotice>
          )}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total users" value={stats.totalUsers} icon={<Users className="h-4 w-4" />} />
            <StatCard label="Active users" value={stats.activeUsers} tone="emerald" icon={<Users className="h-4 w-4" />} />
            <StatCard label="Premium users" value={stats.premiumUsers} tone="emerald" icon={<CreditCard className="h-4 w-4" />} />
            <StatCard label="Free users" value={stats.freeUsers} icon={<Users className="h-4 w-4" />} />
            <StatCard label="Admin users" value={stats.adminUsers} tone="purple" icon={<Shield className="h-4 w-4" />} />
            <StatCard label="Blocked users" value={stats.blockedUsers} tone="red" icon={<Lock className="h-4 w-4" />} />
            <StatCard label="Verified emails" value={stats.verifiedEmailUsers} tone="cyan" icon={<Users className="h-4 w-4" />} />
            <StatCard label="Google logins" value={stats.googleLoginUsers} tone="amber" icon={<Users className="h-4 w-4" />} />
            <StatCard label="Total tools" value={stats.totalTools} icon={<Wrench className="h-4 w-4" />} />
            <StatCard label="Active tools" value={stats.activeTools} tone="emerald" icon={<Activity className="h-4 w-4" />} />
            <StatCard label="AI tools" value={stats.aiTools} tone="purple" icon={<Bot className="h-4 w-4" />} />
            <StatCard label="Categories" value={stats.categories} tone="amber" icon={<Tags className="h-4 w-4" />} />
            <StatCard label="Payments" value={stats.payments} tone="emerald" icon={<CreditCard className="h-4 w-4" />} />
            <StatCard label="Total revenue" value={stats.totalRevenue} tone="emerald" icon={<CreditCard className="h-4 w-4" />} />
            <StatCard label="Revenue today" value={stats.revenueToday} tone="emerald" icon={<CreditCard className="h-4 w-4" />} />
            <StatCard label="Failed payments" value={stats.failedPayments} tone="red" icon={<CreditCard className="h-4 w-4" />} />
            <StatCard label="Subscriptions" value={stats.subscriptions} tone="purple" icon={<CreditCard className="h-4 w-4" />} />
            <StatCard label="Active subs" value={stats.activeSubscriptions} tone="purple" icon={<CreditCard className="h-4 w-4" />} />
            <StatCard label="Open support" value={stats.openSupportTickets} tone="amber" icon={<Bell className="h-4 w-4" />} />
            <StatCard label="Reports" value={stats.reports} tone="red" icon={<FileText className="h-4 w-4" />} />
            <StatCard label="Analytics events" value={stats.analyticsEvents} icon={<Activity className="h-4 w-4" />} />
            <StatCard label="AI usage logs" value={stats.aiUsageLogs} tone="purple" icon={<Bot className="h-4 w-4" />} />
            <StatCard label="Error logs" value={stats.errorLogs} tone="red" icon={<FileText className="h-4 w-4" />} />
            <StatCard label="Webhook logs" value={stats.webhookLogs} tone="amber" icon={<Gauge className="h-4 w-4" />} />
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-3">
            <ChartCard title="Platform mix" rows={[
              { label: 'Users', value: stats.totalUsers },
              { label: 'Tools', value: stats.totalTools, tone: 'emerald' },
              { label: 'AI tools', value: stats.aiTools, tone: 'purple' },
              { label: 'Categories', value: stats.categories, tone: 'amber' },
            ]} />
            <ChartCard title="Operations" rows={[
              { label: 'Payments', value: stats.payments, tone: 'emerald' },
              { label: 'Subscriptions', value: stats.subscriptions, tone: 'purple' },
              { label: 'Support', value: stats.openSupportTickets, tone: 'amber' },
              { label: 'Analytics events', value: stats.analyticsEvents },
            ]} />
            <ChartCard title="Permissions" rows={Object.entries(adminPermissionLabels).map(([key, label]) => ({
              label,
              value: permissions[key as keyof typeof adminPermissionLabels] ? 1 : 0,
              tone: permissions[key as keyof typeof adminPermissionLabels] ? 'emerald' : 'red',
            }))} />
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 shadow-xl">
              <h2 className="text-lg font-black">Quick actions</h2>
              <div className="mt-4 grid gap-2">
                {[
                  ['Manage users', 'admin-users'],
                  ['Sync tools to Firestore', 'admin-tools'],
                  ['API health center', 'admin-api-health'],
                  ['Owner setup checklist', 'admin-owner-checklist'],
                ].map(([label, page]) => (
                  <button key={page} type="button" onClick={() => navigateToPage(page)} className="rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-left text-sm font-bold hover:bg-white/10">
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
              <h2 className="text-lg font-black">Top tools in this browser</h2>
              <div className="mt-4 space-y-3">
                {topTools.length ? topTools.map(([id, count]) => (
                  <div key={id} className="flex items-center justify-between rounded-xl bg-white/[0.05] px-4 py-3 text-sm">
                    <span className="font-bold">{id.replace(/-/g, ' ')}</span>
                    <span className="text-cyan-400">{count}</span>
                  </div>
                )) : <EmptyState title="No local tool usage yet" description="Open tools as a user to populate this browser-local preview." />}
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
              <h2 className="text-lg font-black">Recent security activity</h2>
              <div className="mt-4 space-y-3">
                {logs.length ? logs.map(log => (
                  <div key={log.id} className="rounded-xl bg-white/[0.05] px-4 py-3 text-sm">
                    <div className="font-bold">{String(log.action || 'admin action')}</div>
                    <div className="mt-1 text-xs text-slate-500">{dateText(log.createdAt)}</div>
                  </div>
                )) : <EmptyState title="No logs yet" description="Admin write actions will create security logs after rules are deployed." />}
              </div>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
}

export function AdminAIImageStudioPage() {
  const { user, isAdmin, isSuperAdmin } = useAuth();
  const [snapshot, setSnapshot] = useState<Record<string, any> | null>(null);
  const [prompt, setPrompt] = useState('A clean product-style AI Image Studio admin test image, 1:1, premium studio lighting.');
  const [testResult, setTestResult] = useState<Record<string, any> | null>(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const adminPayload = {
    userId: user?.uid || 'admin',
    userEmail: user?.email || '',
    userRole: isSuperAdmin ? 'super_admin' : isAdmin ? 'admin' : 'free',
  };

  const load = async () => {
    setLoading(true);
    setMessage('');
    try {
      setSnapshot(await apiGet<Record<string, any>>('/api/ai/image/admin-test'));
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'AI Image Studio admin snapshot unavailable.');
    } finally {
      setLoading(false);
    }
  };

  const runTest = async () => {
    setMessage('');
    setTestResult(null);
    try {
      const data = await apiPost<Record<string, any>>('/api/ai/image/admin-test', { ...adminPayload, prompt, aspectRatio: '1:1' });
      setTestResult(data);
      await load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Admin image test failed.');
    }
  };

  const updateSetting = async (patch: Record<string, unknown>) => {
    setMessage('');
    try {
      await apiPost('/api/ai/image/settings', { ...adminPayload, settings: patch });
      setMessage('AI Image Studio settings updated for this server runtime.');
      await load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Settings update failed.');
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const settings = snapshot?.settings || {};
  const stats = snapshot?.stats || {};
  const logs = stats.recentLogs || [];

  return (
    <AdminLayout>
      <AdminPageHeader
        eyebrow="AI media operations"
        title="AI Image Studio"
        description="Image generation settings, model diagnostics, usage logs, ads controls, face-swap gate, and provider test without exposing backend keys."
        actions={<><CSVExportButton rows={logs} fileName="ai-image-studio-logs.csv" /><button type="button" onClick={load} className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-3 py-2 text-sm font-black text-slate-950"><RefreshCw className="h-4 w-4" /> Refresh</button></>}
      />
      {message && <AdminNotice>{message}</AdminNotice>}
      {loading && <LoadingSkeleton />}
      {!loading && snapshot && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Configured" value={snapshot.configured ? 'Yes' : 'No'} tone={snapshot.configured ? 'emerald' : 'red'} icon={<ImageIcon className="h-4 w-4" />} />
            <StatCard label="Total generations" value={stats.totalGenerations || 0} tone="cyan" icon={<Activity className="h-4 w-4" />} />
            <StatCard label="Today" value={stats.todayGenerations || 0} tone="emerald" icon={<Activity className="h-4 w-4" />} />
            <StatCard label="Blocked prompts" value={stats.blockedPrompts || 0} tone="red" icon={<Shield className="h-4 w-4" />} />
            <StatCard label="Failed" value={stats.failedGenerations || 0} tone="amber" icon={<Activity className="h-4 w-4" />} />
            <StatCard label="Free limit" value={settings.freeDailyLimit ?? 5} icon={<Users className="h-4 w-4" />} />
            <StatCard label="Premium limit" value={settings.premiumDailyLimit ?? 100} tone="purple" icon={<CreditCard className="h-4 w-4" />} />
            <StatCard label="Ads shown" value={stats.adImpressionsShown || 0} tone="amber" icon={<Megaphone className="h-4 w-4" />} />
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
              <h2 className="text-lg font-black">Settings</h2>
              <div className="mt-4 grid gap-3 text-sm">
                {[
                  ['Provider', settings.provider],
                  ['Image model', settings.model],
                  ['Advanced model', settings.advancedModel],
                  ['Guest generation', settings.guestGenerationEnabled ? 'enabled' : 'disabled'],
                  ['Ads in free flow', settings.adsEnabled ? 'enabled' : 'disabled'],
                  ['Face swap', settings.faceSwapEnabled ? 'enabled' : 'disabled'],
                ].map(([label, value]) => (
                  <div key={String(label)} className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.05] px-4 py-3">
                    <span className="font-bold">{String(label)}</span>
                    <span className="text-right text-slate-400">{String(value || '-')}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={() => updateSetting({ adsEnabled: !settings.adsEnabled })} className="rounded-xl border border-white/10 px-3 py-2 text-xs font-black">
                  {settings.adsEnabled ? 'Disable ads' : 'Enable ads'}
                </button>
                <button type="button" onClick={() => updateSetting({ faceSwapEnabled: !settings.faceSwapEnabled })} className="rounded-xl border border-white/10 px-3 py-2 text-xs font-black">
                  {settings.faceSwapEnabled ? 'Disable face swap' : 'Enable face swap'}
                </button>
                <button type="button" onClick={() => updateSetting({ guestGenerationEnabled: !settings.guestGenerationEnabled })} className="rounded-xl border border-white/10 px-3 py-2 text-xs font-black">
                  {settings.guestGenerationEnabled ? 'Disable guests' : 'Enable guests'}
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
              <h2 className="text-lg font-black">Test image model</h2>
              <textarea value={prompt} onChange={event => setPrompt(event.target.value)} rows={4} className="mt-4 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm" />
              <button type="button" onClick={runTest} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-sm font-black text-slate-950">
                <PlayCircle className="h-4 w-4" /> Run admin test
              </button>
              {testResult && (
                <div className="mt-4 rounded-xl bg-slate-950/70 p-3 text-sm">
                  <div className="font-black">Status: {String(testResult.status || '-')}</div>
                  {testResult.media?.url ? <img src={testResult.media.url} alt="Admin AI test result" className="mt-3 max-h-64 rounded-xl object-contain" /> : <pre className="mt-2 whitespace-pre-wrap text-xs text-slate-400">{String(testResult.text || 'No media returned.')}</pre>}
                </div>
              )}
            </div>
          </div>

          <div className="mt-6">
            <DataTable
              rows={logs}
              columns={[
                { key: 'createdAt', header: 'Created', render: row => <span className="text-xs text-slate-400">{dateText(row.createdAt)}</span> },
                { key: 'toolId', header: 'Tool' },
                { key: 'userRole', header: 'Role', render: row => <RoleBadge value={String(row.userRole || 'free')} /> },
                { key: 'status', header: 'Status', render: row => <StatusBadge value={String(row.status || 'unknown')} /> },
                { key: 'model', header: 'Model', render: row => <span className="text-xs text-slate-400">{String(row.model || '-')}</span> },
                { key: 'latencyMs', header: 'Latency', render: row => `${String(row.latencyMs || 0)} ms` },
              ]}
            />
          </div>
        </>
      )}
    </AdminLayout>
  );
}

export function AdminAIVideoStudioPage() {
  const { user, isAdmin, isSuperAdmin } = useAuth();
  const [snapshot, setSnapshot] = useState<Record<string, any> | null>(null);
  const [prompt, setPrompt] = useState('A safe 5 second vertical product promo video, premium studio lighting, slow camera push, clean AI Video Studio admin diagnostic.');
  const [testResult, setTestResult] = useState<Record<string, any> | null>(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const adminPayload = {
    userId: user?.uid || 'admin',
    userEmail: user?.email || '',
    userRole: isSuperAdmin ? 'super_admin' : isAdmin ? 'admin' : 'free',
  };

  const load = async () => {
    setLoading(true);
    setMessage('');
    try {
      setSnapshot(await apiGet<Record<string, any>>('/api/ai/video/admin-test'));
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'AI Video Studio admin snapshot unavailable.');
    } finally {
      setLoading(false);
    }
  };

  const runTest = async () => {
    setMessage('');
    setTestResult(null);
    try {
      const data = await apiPost<Record<string, any>>('/api/ai/video/admin-test', { ...adminPayload, prompt, aspectRatio: '9:16', durationSeconds: 5 });
      setTestResult(data);
      await load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Admin video test failed.');
    }
  };

  const updateSetting = async (patch: Record<string, unknown>) => {
    setMessage('');
    try {
      await apiPost('/api/ai/video/settings', { ...adminPayload, settings: patch });
      setMessage('AI Video Studio settings updated for this server runtime.');
      await load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Settings update failed.');
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const settings = snapshot?.settings || {};
  const stats = snapshot?.stats || {};
  const logs = stats.recentLogs || [];

  return (
    <AdminLayout>
      <AdminPageHeader
        eyebrow="AI video operations"
        title="AI Video Studio"
        description="Video generation settings, Veo model diagnostics, free/premium limits, safe ad controls, identity tool gates, usage logs, and provider warnings."
        actions={<><CSVExportButton rows={logs} fileName="ai-video-studio-logs.csv" /><button type="button" onClick={load} className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-3 py-2 text-sm font-black text-slate-950"><RefreshCw className="h-4 w-4" /> Refresh</button></>}
      />
      {message && <AdminNotice>{message}</AdminNotice>}
      {loading && <LoadingSkeleton />}
      {!loading && snapshot && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Configured" value={snapshot.configured ? 'Yes' : 'No'} tone={snapshot.configured ? 'emerald' : 'red'} icon={<Film className="h-4 w-4" />} />
            <StatCard label="Total videos" value={stats.totalVideoGenerations || 0} tone="cyan" icon={<Activity className="h-4 w-4" />} />
            <StatCard label="Today" value={stats.todayVideoGenerations || 0} tone="emerald" icon={<Activity className="h-4 w-4" />} />
            <StatCard label="Blocked prompts" value={stats.blockedPrompts || 0} tone="red" icon={<Shield className="h-4 w-4" />} />
            <StatCard label="Failed" value={stats.failedGenerations || 0} tone="amber" icon={<Activity className="h-4 w-4" />} />
            <StatCard label="Free limit" value={settings.freeDailyLimit ?? 2} icon={<Users className="h-4 w-4" />} />
            <StatCard label="Pro limit" value={settings.premiumDailyLimit ?? 20} tone="purple" icon={<CreditCard className="h-4 w-4" />} />
            <StatCard label="Ads shown" value={stats.adImpressionsShown || 0} tone="amber" icon={<Megaphone className="h-4 w-4" />} />
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
              <h2 className="text-lg font-black">Settings</h2>
              <div className="mt-4 grid gap-3 text-sm">
                {[
                  ['Provider', settings.provider],
                  ['Video model', settings.model],
                  ['Fast model', settings.fastModel],
                  ['Guest generation', settings.guestGenerationEnabled ? 'enabled' : 'disabled'],
                  ['Ads in free flow', settings.adsEnabled ? 'enabled' : 'disabled'],
                  ['Face swap', settings.faceSwapEnabled ? 'enabled' : 'disabled'],
                  ['Talking avatar', settings.talkingAvatarEnabled ? 'enabled' : 'disabled'],
                  ['Lip sync', settings.lipSyncEnabled ? 'enabled' : 'disabled'],
                ].map(([label, value]) => (
                  <div key={String(label)} className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.05] px-4 py-3">
                    <span className="font-bold">{String(label)}</span>
                    <span className="text-right text-slate-400">{String(value || '-')}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={() => updateSetting({ adsEnabled: !settings.adsEnabled })} className="rounded-xl border border-white/10 px-3 py-2 text-xs font-black">
                  {settings.adsEnabled ? 'Disable ads' : 'Enable ads'}
                </button>
                <button type="button" onClick={() => updateSetting({ faceSwapEnabled: !settings.faceSwapEnabled })} className="rounded-xl border border-white/10 px-3 py-2 text-xs font-black">
                  {settings.faceSwapEnabled ? 'Disable face swap' : 'Enable face swap'}
                </button>
                <button type="button" onClick={() => updateSetting({ talkingAvatarEnabled: !settings.talkingAvatarEnabled })} className="rounded-xl border border-white/10 px-3 py-2 text-xs font-black">
                  {settings.talkingAvatarEnabled ? 'Disable talking avatar' : 'Enable talking avatar'}
                </button>
                <button type="button" onClick={() => updateSetting({ lipSyncEnabled: !settings.lipSyncEnabled })} className="rounded-xl border border-white/10 px-3 py-2 text-xs font-black">
                  {settings.lipSyncEnabled ? 'Disable lip sync' : 'Enable lip sync'}
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
              <h2 className="text-lg font-black">Test video model</h2>
              {!snapshot.configured && <AdminNotice>Missing key or model access. The public UI will show the owner setup warning or prompt-only fallback.</AdminNotice>}
              <textarea value={prompt} onChange={event => setPrompt(event.target.value)} rows={4} className="mt-4 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm" />
              <button type="button" onClick={runTest} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-sm font-black text-slate-950">
                <PlayCircle className="h-4 w-4" /> Run admin test
              </button>
              {testResult && (
                <div className="mt-4 rounded-xl bg-slate-950/70 p-3 text-sm">
                  <div className="font-black">Status: {String(testResult.status || '-')}</div>
                  {testResult.outputVideoUrl ? <video src={testResult.outputVideoUrl} className="mt-3 max-h-64 rounded-xl bg-black" controls /> : <pre className="mt-2 whitespace-pre-wrap text-xs text-slate-400">{String(testResult.text || 'No media returned.')}</pre>}
                </div>
              )}
            </div>
          </div>

          <div className="mt-6">
            <DataTable
              rows={logs}
              columns={[
                { key: 'createdAt', header: 'Created', render: row => <span className="text-xs text-slate-400">{dateText(row.createdAt)}</span> },
                { key: 'toolId', header: 'Tool' },
                { key: 'userRole', header: 'Role', render: row => <RoleBadge value={String(row.userRole || 'free')} /> },
                { key: 'status', header: 'Status', render: row => <StatusBadge value={String(row.status || 'unknown')} /> },
                { key: 'model', header: 'Model', render: row => <span className="text-xs text-slate-400">{String(row.model || '-')}</span> },
                { key: 'latencyMs', header: 'Latency', render: row => `${String(row.latencyMs || 0)} ms` },
              ]}
            />
          </div>
        </>
      )}
    </AdminLayout>
  );
}

export function AdminUsersPage({ adminsOnly = false }: { adminsOnly?: boolean }) {
  const { userProfile, isSuperAdmin } = useAuth();
  const { rows, loading, error, reload } = useCollectionRows('users', 500);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');

  const filtered = useMemo(() => rows
    .filter(row => !adminsOnly || row.role === 'admin' || row.role === 'super_admin')
    .filter(row => includesSearch(row, search)), [adminsOnly, rows, search]);

  const runAction = async (action: () => Promise<void>, success: string) => {
    setMessage('');
    try {
      await action();
      setMessage(success);
      await reload();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Action failed.');
    }
  };

  return (
    <AdminLayout>
      <AdminPageHeader
        eyebrow={adminsOnly ? 'Super admin control' : 'User management'}
        title={adminsOnly ? 'Admin Management' : 'Users'}
        description={adminsOnly ? 'Promote, demote and audit admin users. Super admin role is required for role changes.' : 'Search users, update status, manage plans, export CSV and review role safety.'}
        actions={<CSVExportButton rows={filtered} fileName={adminsOnly ? 'admins.csv' : 'users.csv'} />}
      />
      {message && <AdminNotice>{message}</AdminNotice>}
      <SearchFilterBar search={search} setSearch={setSearch}>
        <button type="button" onClick={reload} className="rounded-xl border border-white/10 px-3 py-2 text-sm font-bold">Refresh</button>
      </SearchFilterBar>
      {loading && <LoadingSkeleton />}
      {error && <FirestoreErrorState message={error} />}
      {!loading && !error && filtered.length === 0 && <EmptyState title="No users found" description="Make sure Firestore rules are deployed and user profiles exist." />}
      {filtered.length > 0 && (
        <DataTable
          rows={filtered}
          columns={[
            { key: 'email', header: 'User', render: row => <div><div className="font-black">{String(row.name || row.displayName || row.email || row.id)}</div><div className="mt-1 text-xs text-slate-500">{String(row.email || '-')}</div></div> },
            { key: 'role', header: 'Role', render: row => <RoleBadge value={String(row.role || 'user')} /> },
            { key: 'plan', header: 'Plan', render: row => <PlanBadge value={String(row.plan || 'free')} /> },
            { key: 'status', header: 'Status', render: row => <StatusBadge value={String(row.status || 'active')} /> },
            { key: 'lastLoginAt', header: 'Last login', render: row => <span className="text-xs text-slate-400">{dateText(row.lastLoginAt)}</span> },
            {
              key: 'actions',
              header: 'Actions',
              render: row => (
                <div className="flex min-w-[260px] flex-wrap gap-2">
                  <select
                    value={String(row.status || 'active')}
                    onChange={event => runAction(() => updateUserStatus(userProfile!, String(row.id), event.target.value as UserStatus), 'User status updated.')}
                    className="rounded-lg border border-white/10 bg-slate-950 px-2 py-1 text-xs"
                  >
                    <option value="active">active</option>
                    <option value="blocked">blocked</option>
                    <option value="suspended">suspended</option>
                    <option value="banned">banned</option>
                    <option value="deleted">deleted</option>
                  </select>
                  <select
                    value={String(row.plan || 'free')}
                    disabled={!isSuperAdmin}
                    onChange={event => runAction(() => updateUserPlan(userProfile!, String(row.id), event.target.value as UserPlan), 'User plan updated.')}
                    className="rounded-lg border border-white/10 bg-slate-950 px-2 py-1 text-xs disabled:opacity-50"
                  >
                    <option value="free">free</option>
                    <option value="pro">pro</option>
                    <option value="premium">premium</option>
                    <option value="lifetime">lifetime</option>
                  </select>
                  <select
                    value={String(row.role || 'user')}
                    disabled={!isSuperAdmin}
                    onChange={event => runAction(() => updateUserRole(userProfile!, String(row.id), event.target.value as UserRole), 'User role updated.')}
                    className="rounded-lg border border-white/10 bg-slate-950 px-2 py-1 text-xs disabled:opacity-50"
                  >
                    <option value="user">user</option>
                    <option value="admin">admin</option>
                    <option value="super_admin">super_admin</option>
                  </select>
                </div>
              ),
            },
          ]}
        />
      )}
    </AdminLayout>
  );
}

export function AdminToolsPage({ aiOnly = false }: { aiOnly?: boolean }) {
  const { userProfile } = useAuth();
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const localTools = useMemo(() => tools.filter(tool => (!aiOnly || tool.category === 'ai' || tool.requiresApi) && includesSearch(tool as unknown as Record<string, unknown>, search)), [aiOnly, search]);

  const syncTool = async (toolId: string) => {
    const tool = tools.find(item => item.id === toolId);
    if (!tool || !userProfile) return;
    setMessage('');
    try {
      await saveAdminDocument(userProfile, aiOnly ? 'aiTools' : 'tools', tool.id, {
        name: tool.name,
        slug: tool.slug || tool.id,
        description: tool.description,
        categoryId: tool.category,
        tags: tool.tags,
        icon: tool.icon,
        type: tool.requiresApi ? 'ai' : tool.isFree === false ? 'premium' : 'utility',
        status: 'active',
        isFeatured: Boolean(tool.isFeatured || tool.featured),
        usageCount: 0,
        seoTitle: tool.seoTitle || `${tool.name} - Free Online Tool`,
        seoDescription: tool.seoDescription || tool.description,
        seoKeywords: tool.keywords || tool.tags,
        schemaJson: null,
      });
      setMessage(`${tool.name} synced to Firestore ${aiOnly ? 'aiTools' : 'tools'} collection.`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Tool sync failed.');
    }
  };

  return (
    <AdminLayout>
      <AdminPageHeader
        eyebrow={aiOnly ? 'AI tool operations' : 'Tool management'}
        title={aiOnly ? 'AI Tools' : 'Tools'}
        description="Project tools are code-defined locally. Admin can sync tool metadata to Firestore for searchable admin data, SEO review, status workflows and future CMS control."
        actions={<CSVExportButton rows={localTools as unknown as Array<Record<string, unknown>>} fileName={aiOnly ? 'ai-tools.csv' : 'tools.csv'} />}
      />
      {message && <AdminNotice>{message}</AdminNotice>}
      <SearchFilterBar search={search} setSearch={setSearch} />
      <DataTable
        rows={localTools as unknown as Array<Record<string, unknown>>}
        columns={[
          { key: 'name', header: 'Tool', render: row => <div><div className="font-black">{String(row.icon || '')} {String(row.name)}</div><div className="mt-1 text-xs text-slate-500">{String(row.id)}</div></div> },
          { key: 'category', header: 'Category' },
          { key: 'type', header: 'Type', render: row => <StatusBadge value={row.requiresApi ? 'ai' : row.isFree === false ? 'premium' : 'free'} /> },
          { key: 'seoTitle', header: 'SEO', render: row => <div className="max-w-xs text-xs text-slate-400">{String(row.seoTitle || row.description || '-').slice(0, 100)}</div> },
          { key: 'actions', header: 'Actions', render: row => <button type="button" onClick={() => syncTool(String(row.id))} className="rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-black text-slate-950">Sync</button> },
        ]}
      />
    </AdminLayout>
  );
}

export function AdminCategoriesPage() {
  const { userProfile } = useAuth();
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const rows = useMemo(() => categories.filter(category => includesSearch(category as unknown as Record<string, unknown>, search)), [search]);

  const syncCategory = async (categoryId: string) => {
    const category = categories.find(item => item.id === categoryId);
    if (!category || !userProfile) return;
    try {
      await saveAdminDocument(userProfile, 'categories', category.id, {
        name: category.name,
        slug: category.slug || category.id,
        description: category.description,
        icon: category.icon,
        order: categories.findIndex(item => item.id === category.id),
        status: 'active',
        seoTitle: `${category.name} - Free Online Tools`,
        seoDescription: category.description,
      });
      setMessage(`${category.name} synced to Firestore categories collection.`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Category sync failed.');
    }
  };

  return (
    <AdminLayout>
      <AdminPageHeader eyebrow="Category management" title="Categories" description="Sync/edit category metadata, ordering and SEO fields without touching the code-defined tool registry." actions={<CSVExportButton rows={rows as unknown as Array<Record<string, unknown>>} fileName="categories.csv" />} />
      {message && <AdminNotice>{message}</AdminNotice>}
      <SearchFilterBar search={search} setSearch={setSearch} />
      <DataTable
        rows={rows as unknown as Array<Record<string, unknown>>}
        columns={[
          { key: 'name', header: 'Category', render: row => <div><div className="font-black">{String(row.icon || '')} {String(row.name)}</div><div className="mt-1 text-xs text-slate-500">{String(row.id)}</div></div> },
          { key: 'description', header: 'Description', render: row => <div className="max-w-md text-xs text-slate-400">{String(row.description).slice(0, 150)}</div> },
          { key: 'toolsCount', header: 'Tools', render: row => String(row.toolsCount || tools.filter(tool => tool.category === row.id).length) },
          { key: 'actions', header: 'Actions', render: row => <button type="button" onClick={() => syncCategory(String(row.id))} className="rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-black text-slate-950">Sync</button> },
        ]}
      />
    </AdminLayout>
  );
}

export function GenericAdminCollectionPage({ config }: { config: GenericPageConfig }) {
  const { userProfile, isSuperAdmin } = useAuth();
  const { rows, loading, error, reload } = useCollectionRows(config.collectionKey, 160);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const filtered = useMemo(() => rows.filter(row => includesSearch(row, search)), [rows, search]);
  const Icon = config.icon;
  const canWrite = !config.superAdminOnly || isSuperAdmin;

  const seedDefault = async () => {
    if (!userProfile || !config.defaultDocId || !config.defaultPayload) return;
    setMessage('');
    try {
      await saveAdminDocument(userProfile, config.collectionKey, config.defaultDocId, config.defaultPayload, { superAdminOnly: config.superAdminOnly });
      setMessage(`${config.defaultDocId} saved in ${config.collectionKey}.`);
      await reload();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  return (
    <AdminLayout>
      <AdminPageHeader
        eyebrow={config.eyebrow}
        title={config.title}
        description={config.description}
        actions={<><CSVExportButton rows={filtered} fileName={`${config.collectionKey}.csv`} />{config.defaultDocId && <button type="button" disabled={!canWrite} onClick={seedDefault} className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-3 py-2 text-sm font-black text-slate-950 disabled:opacity-50"><Save className="h-4 w-4" /> Save default</button>}</>}
      />
      {message && <AdminNotice>{message}</AdminNotice>}
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <StatCard label="Collection" value={config.collectionKey} icon={<Icon className="h-4 w-4" />} />
        <StatCard label="Loaded docs" value={filtered.length} tone="emerald" />
        <StatCard label="Write access" value={canWrite ? 'Allowed' : 'Super admin'} tone={canWrite ? 'cyan' : 'red'} />
      </div>
      <SearchFilterBar search={search} setSearch={setSearch}>
        <button type="button" onClick={reload} className="rounded-xl border border-white/10 px-3 py-2 text-sm font-bold">Refresh</button>
      </SearchFilterBar>
      {loading && <LoadingSkeleton />}
      {error && <FirestoreErrorState message={error} />}
      {!loading && !error && filtered.length === 0 && <EmptyState title="No Firestore documents yet" description="Use Save default where available, or create data from your backend/admin workflow." />}
      {filtered.length > 0 && (
        <DataTable
          rows={filtered}
          columns={[
            { key: 'id', header: 'ID' },
            { key: 'title', header: 'Title', render: row => <div className="font-black">{String(row.title || row.name || row.subject || row.code || row.action || row.id)}</div> },
            { key: 'status', header: 'Status', render: row => <StatusBadge value={String(row.status || row.severity || 'active')} /> },
            { key: 'updatedAt', header: 'Updated', render: row => <span className="text-xs text-slate-400">{dateText(row.updatedAt || row.createdAt)}</span> },
          ]}
        />
      )}
    </AdminLayout>
  );
}

const pageConfigs: Record<string, GenericPageConfig> = {
  ads: {
    title: 'Ads Management',
    eyebrow: 'Revenue operations',
    description: 'Manage AdSense, owner ads, affiliate placements and premium-user ad hiding. Secret ad/provider config belongs in backend/env where needed.',
    collectionKey: 'ads',
    icon: Megaphone,
    defaultDocId: 'homepage-banner',
    defaultPayload: { name: 'Homepage banner', position: 'home_top', provider: 'adsense', status: 'draft', device: 'all', impressions: 0, clicks: 0 },
  },
  plans: {
    title: 'Plans',
    eyebrow: 'Pricing control',
    description: 'Manage public plan cards, badges, feature lists and Stripe checkout plan mapping. Payment verification must still come from backend/webhooks.',
    collectionKey: 'plans',
    icon: CreditCard,
    superAdminOnly: true,
    defaultDocId: 'pro-monthly',
    defaultPayload: {
      name: 'Pro Monthly',
      interval: 'monthly',
      checkoutPlan: 'monthly',
      priceUsd: 4.99,
      currency: 'USD',
      badge: 'POPULAR',
      description: 'No ads, no copy/download gate, cleaner workflow.',
      features: ['No ads anywhere', 'No copy/download ad gate', 'Cleaner and faster experience', 'Billing portal and invoice history'],
      status: 'active',
      sortOrder: 20,
    },
  },
  subscriptions: { title: 'Subscriptions', eyebrow: 'Plan access', description: 'View subscription records and verify plan status. Payment webhooks should update this collection.', collectionKey: 'subscriptions', icon: CreditCard, superAdminOnly: true },
  payments: { title: 'Payments', eyebrow: 'Revenue ledger', description: 'Payment records, manual verification, invoice links and refund status. Writes should come from verified backend/webhooks.', collectionKey: 'payments', icon: CreditCard, superAdminOnly: true },
  coupons: { title: 'Coupons', eyebrow: 'Promotions', description: 'Create discount coupons with usage limits and expiry for supported plans.', collectionKey: 'coupons', icon: Tags, defaultDocId: 'WELCOME10', defaultPayload: { code: 'WELCOME10', discountType: 'percentage', discountValue: 10, maxUses: 100, usedCount: 0, status: 'draft', applicablePlans: ['pro', 'premium'] } },
  blog: { title: 'Blog CMS', eyebrow: 'Content publishing', description: 'Draft/publish posts, SEO metadata, tags and schemas. This page reads Firestore blogPosts.', collectionKey: 'blogPosts', icon: FileText, defaultDocId: 'first-post-draft', defaultPayload: { title: 'First admin draft', slug: 'first-admin-draft', status: 'draft', tags: [], seoTitle: '', seoDescription: '' } },
  seo: { title: 'SEO Admin', eyebrow: 'Search growth', description: 'Global meta, OG image, robots/sitemap settings, schema and analytics IDs.', collectionKey: 'seoSettings', icon: FileText, defaultDocId: 'main', defaultPayload: { defaultTitle: 'Universal Tools Hub', defaultDescription: 'Free online tools and AI utilities.', defaultKeywords: ['tools', 'ai tools'], sitemapEnabled: true, schemaEnabled: true } },
  analytics: { title: 'Analytics', eyebrow: 'Product intelligence', description: 'Page views, tool usage, signups, countries, devices, ads, AI usage and error events.', collectionKey: 'analyticsEvents', icon: Activity },
  aiUsage: { title: 'AI Usage & Cost', eyebrow: 'AI cost control', description: 'Provider usage logs, estimated cost, image/video/assistant/STT/TTS requests, failures, limits and abuse review.', collectionKey: 'aiUsageLogs', icon: Bot },
  trafficSeo: { title: 'Traffic & SEO Dashboard', eyebrow: 'Growth intelligence', description: 'Daily traffic metrics, top pages, search/social/direct splits, SEO audit snapshots and conversion signals.', collectionKey: 'dailyMetrics', icon: Activity },
  notifications: { title: 'Notifications', eyebrow: 'User messaging', description: 'Send in-app messages to all, free, premium or specific users.', collectionKey: 'notifications', icon: Bell, defaultDocId: 'welcome-admin-draft', defaultPayload: { title: 'Welcome', message: 'New tools are available.', type: 'info', target: 'all', status: 'draft' } },
  emailCampaigns: { title: 'Email Campaigns', eyebrow: 'Lifecycle messaging', description: 'Campaign drafts, audience targeting, provider status, delivery/read/click/failure metrics and opt-in safety.', collectionKey: 'emailCampaigns', icon: Bell, defaultDocId: 'welcome-campaign-draft', defaultPayload: { title: 'Welcome campaign', audience: 'all', status: 'draft', subject: '', body: '', sent: 0, failed: 0 } },
  support: { title: 'Support Tickets', eyebrow: 'Customer success', description: 'Search tickets, assign priority, reply workflow placeholders and status updates.', collectionKey: 'supportTickets', icon: Bell },
  contactMessages: { title: 'Contact Messages', eyebrow: 'Inbox', description: 'Contact form submissions, spam review, reply status, assigned admin, internal notes and export workflow.', collectionKey: 'contactMessages', icon: Bell },
  apiHealthLogs: { title: 'API Health Logs', eyebrow: 'Integration checks', description: 'Historical health checks for payments, Firebase, analytics, live data, email, ads and AI providers.', collectionKey: 'apiHealthLogs', icon: HeartPulse },
  webhookLogs: { title: 'Webhook Logs', eyebrow: 'Payment events', description: 'Razorpay, Stripe and PayPal webhook receipt/verification/processing events. Raw secrets are never exported.', collectionKey: 'webhookLogs', icon: FileText, superAdminOnly: true },
  errorLogs: { title: 'Error Logs', eyebrow: 'Reliability', description: 'Frontend, API, Firebase, payment, AI provider and live API errors with severity and resolution status.', collectionKey: 'errorLogs', icon: FileText },
  auditLogs: { title: 'Audit Logs', eyebrow: 'Append-only admin trail', description: 'Admin actions, target IDs, before/after summaries, severity and timestamps. These logs are append-only.', collectionKey: 'auditLogs', icon: FileText, superAdminOnly: true },
  reports: { title: 'Reports', eyebrow: 'Trust and safety', description: 'User reports, bug reports, abuse reports, admin notes and resolution workflow.', collectionKey: 'reports', icon: FileText },
  security: { title: 'Security', eyebrow: 'Risk control', description: 'Security logs, admin actions, role changes, payment setting changes and rules checklist.', collectionKey: 'securityLogs', icon: Lock, superAdminOnly: true },
  featureFlags: { title: 'Feature Flags', eyebrow: 'Release control', description: 'Enable/disable tools, premium gates, ads, AI assistant, experiments and maintenance flags without deleting data.', collectionKey: 'featureFlags', icon: HeartPulse, superAdminOnly: true, defaultDocId: 'main', defaultPayload: { maintenanceMode: false, signupEnabled: true, premiumEnabled: true, adsEnabled: true, aiAssistantEnabled: true, status: 'draft' } },
  settings: { title: 'Website Settings', eyebrow: 'Owner settings', description: 'Site name, logo, maintenance mode, auth toggles, defaults, support email and feature flags.', collectionKey: 'siteSettings', icon: HeartPulse, superAdminOnly: true, defaultDocId: 'main', defaultPayload: { siteName: 'Universal Tools Hub', maintenanceMode: false, allowSignup: true, enableGoogleLogin: true, enableEmailLogin: true, enableAds: true, enableSubscriptions: true, enableAIAssistant: true } },
  globalSettings: { title: 'Global Website Settings', eyebrow: 'Owner settings', description: 'Default language/currency, homepage featured items, support contacts, footer links and global toggles.', collectionKey: 'globalSettings', icon: HeartPulse, superAdminOnly: true, defaultDocId: 'main', defaultPayload: { defaultLanguage: 'en', defaultCurrency: 'USD', supportEmail: '', contactEmail: '', status: 'draft' } },
  legal: { title: 'Legal Pages', eyebrow: 'Compliance content', description: 'Privacy, terms, refund, cookie, disclaimer, about and contact page publishing workflow.', collectionKey: 'legalPages', icon: FileText, defaultDocId: 'privacy', defaultPayload: { title: 'Privacy Policy', slug: 'privacy', status: 'draft', content: '', excerpt: 'Admin-managed privacy policy draft.' } },
  logs: { title: 'Logs', eyebrow: 'Admin audit trail', description: 'Admin activity logs, system errors, AI errors, payment logs and auth-related events.', collectionKey: 'adminActivityLogs', icon: FileText, superAdminOnly: true },
  backupExport: { title: 'Backup/Export Center', eyebrow: 'Data portability', description: 'Export requests, generated CSV manifests, backup notes and owner-only data portability workflow.', collectionKey: 'backupExports', icon: FileText, superAdminOnly: true, defaultDocId: 'latest-export-checklist', defaultPayload: { status: 'draft', collections: Object.values(adminCollections), excludesSecrets: true } },
  systemStatus: { title: 'System Status', eyebrow: 'Runtime status', description: 'Deployment, Firebase, payment, analytics, AI, ads, email and live API status snapshots.', collectionKey: 'systemHealth', icon: HeartPulse, superAdminOnly: true },
};

export function AdminGenericPage({ page }: { page: keyof typeof pageConfigs }) {
  return <GenericAdminCollectionPage config={pageConfigs[page]} />;
}

function paymentAmount(row: Record<string, unknown>) {
  const raw = Number(row.amount ?? row.amountPaid ?? row.total ?? 0);
  if (!Number.isFinite(raw)) return 0;
  return raw > 1000 && Number.isInteger(raw) ? raw / 100 : raw;
}

function sumBy(rows: AdminDocument[], key: string) {
  const map = new Map<string, number>();
  rows.forEach(row => {
    const label = String(row[key] || 'unknown').toUpperCase();
    map.set(label, (map.get(label) || 0) + paymentAmount(row));
  });
  return Array.from(map.entries()).map(([label, value]) => ({ label, value: Math.round(value * 100) / 100 }));
}

export function AdminPaymentsDashboardPage() {
  const { rows, loading, error, reload } = useCollectionRows('payments', 500);
  const [search, setSearch] = useState('');
  const filtered = useMemo(() => rows.filter(row => includesSearch(row, search)), [rows, search]);
  const paidRows = filtered.filter(row => ['paid', 'succeeded', 'success', 'completed', 'active'].includes(String(row.status || '').toLowerCase()));
  const failedRows = filtered.filter(row => ['failed', 'declined', 'expired'].includes(String(row.status || '').toLowerCase()));
  const refundRows = filtered.filter(row => ['refund', 'refunded', 'chargeback'].some(status => String(row.status || '').toLowerCase().includes(status)));
  const revenueByCurrency = sumBy(paidRows, 'currency');
  const revenueByProvider = sumBy(paidRows, 'provider');
  const revenueByCountry = sumBy(paidRows, 'country');
  const totalRevenue = Math.round(paidRows.reduce((sum, row) => sum + paymentAmount(row), 0) * 100) / 100;

  return (
    <AdminLayout>
      <AdminPageHeader
        eyebrow="Revenue ledger"
        title="Payments Dashboard"
        description="Verified backend/webhook payment records, provider mix, country mix, failed payments, refunds and invoice references."
        actions={<><CSVExportButton rows={filtered} fileName="payments.csv" /><button type="button" onClick={reload} className="rounded-xl border border-white/10 px-3 py-2 text-sm font-bold">Refresh</button></>}
      />
      <SearchFilterBar search={search} setSearch={setSearch} />
      {loading && <LoadingSkeleton />}
      {error && <FirestoreErrorState message={error} />}
      {!loading && !error && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total revenue" value={totalRevenue} tone="emerald" icon={<CreditCard className="h-4 w-4" />} />
            <StatCard label="Paid records" value={paidRows.length} tone="emerald" icon={<ReceiptIcon />} />
            <StatCard label="Failed payments" value={failedRows.length} tone="red" icon={<CreditCard className="h-4 w-4" />} />
            <StatCard label="Refunds/chargebacks" value={refundRows.length} tone="amber" icon={<CreditCard className="h-4 w-4" />} />
          </div>
          <div className="mt-6 grid gap-6 xl:grid-cols-3">
            <ChartCard title="Revenue by currency" rows={revenueByCurrency.length ? revenueByCurrency : [{ label: 'None', value: 0 }]} />
            <ChartCard title="Revenue by provider" rows={revenueByProvider.length ? revenueByProvider : [{ label: 'None', value: 0 }]} />
            <ChartCard title="Revenue by country" rows={revenueByCountry.length ? revenueByCountry : [{ label: 'None', value: 0 }]} />
          </div>
          <div className="mt-6">
            {filtered.length === 0 ? <EmptyState title="No payment records yet" description="Verified webhooks or backend verification should create records before production reporting is complete." /> : (
              <DataTable
                rows={filtered}
                columns={[
                  { key: 'id', header: 'ID' },
                  { key: 'provider', header: 'Provider', render: row => <div className="font-black capitalize">{String(row.provider || '-')}</div> },
                  { key: 'amount', header: 'Amount', render: row => <span>{paymentAmount(row)} {String(row.currency || '').toUpperCase()}</span> },
                  { key: 'status', header: 'Status', render: row => <StatusBadge value={String(row.status || 'unknown')} /> },
                  { key: 'planId', header: 'Plan', render: row => <span>{String(row.planId || row.plan || '-')}</span> },
                  { key: 'country', header: 'Country', render: row => <span>{String(row.country || '-')}</span> },
                  { key: 'createdAt', header: 'Created', render: row => <span className="text-xs text-slate-400">{dateText(row.createdAt || row.updatedAt)}</span> },
                ]}
              />
            )}
          </div>
        </>
      )}
    </AdminLayout>
  );
}

function ReceiptIcon() {
  return <CreditCard className="h-4 w-4" />;
}

export function AdminSystemHealthPage() {
  const checks = [
    ['Firebase Auth env', Boolean((import.meta as any).env?.VITE_FIREBASE_API_KEY), 'Required for login/signup.'],
    ['Firestore rules file', true, 'Deploy firestore.rules from Firebase CLI.'],
    ['Storage rules file', true, 'Deploy storage.rules if profile uploads are enabled.'],
    ['Admin panel enabled', ((import.meta as any).env?.VITE_ENABLE_ADMIN_PANEL as string | undefined) === 'true', 'Set VITE_ENABLE_ADMIN_PANEL=true.'],
    ['Email verification', (((import.meta as any).env?.VITE_REQUIRE_EMAIL_VERIFICATION as string | undefined) || 'true') !== 'false', 'Recommended true for production.'],
    ['Backend API URL', Boolean(((import.meta as any).env?.VITE_API_BASE_URL as string | undefined)?.trim()), 'Needed for secure payments/AI/live data.'],
    ['Assistant enabled', (((import.meta as any).env?.VITE_ASSISTANT_ENABLED as string | undefined) || 'true') !== 'false', 'Controls public assistant UI.'],
    ['AdSense ID', Boolean(((import.meta as any).env?.VITE_ADSENSE_ID as string | undefined)?.trim()), 'Needed for live ad monetization.'],
  ];

  return (
    <AdminLayout>
      <AdminPageHeader eyebrow="System health" title="System Health" description="Read-only production readiness checks for Firebase, env, payments, AI, SEO and ads setup." />
      <div className="grid gap-4 md:grid-cols-2">
        {checks.map(([label, ok, description]) => (
          <div key={String(label)} className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="font-black">{String(label)}</div>
              <StatusBadge value={ok ? 'active' : 'pending'} />
            </div>
            <p className="mt-2 text-sm text-slate-400">{String(description)}</p>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}

function envValue(name: string) {
  return String(((import.meta as any).env?.[name] as string | undefined) || '').trim();
}

function envConfigured(name: string) {
  return Boolean(envValue(name));
}

function setupRows() {
  return [
    { group: 'Firebase', item: 'Firebase web config added', status: envConfigured('VITE_FIREBASE_API_KEY') ? 'done' : 'missing', fix: 'Fill VITE_FIREBASE_* values in .env.' },
    { group: 'Firebase', item: 'Authentication enabled', status: envConfigured('VITE_FIREBASE_AUTH_DOMAIN') ? 'done' : 'missing', fix: 'Enable Email/Password and Google providers in Firebase Console.' },
    { group: 'Firebase', item: 'Firestore database enabled', status: 'manual-check', fix: 'Detected STANDARD Firestore Native database; deploy rules before production.' },
    { group: 'Firebase', item: 'Storage enabled', status: envConfigured('VITE_FIREBASE_STORAGE_BUCKET') ? 'manual-check' : 'missing', fix: 'Initialize Firebase Storage from Firebase Console before deploying storage.rules.' },
    { group: 'Admin', item: 'Admin panel enabled', status: envValue('VITE_ENABLE_ADMIN_PANEL') === 'true' ? 'done' : 'missing', fix: 'Set VITE_ENABLE_ADMIN_PANEL=true.' },
    { group: 'Admin', item: 'First admin identity configured', status: envConfigured('VITE_ADMIN_USER_UID') || envConfigured('VITE_ADMIN_USER_EMAIL') ? 'done' : 'missing', fix: 'Set VITE_ADMIN_USER_UID or VITE_ADMIN_USER_EMAIL, then promote Firestore users/{uid}.role to super_admin.' },
    { group: 'Payments', item: 'Razorpay test key added', status: envConfigured('VITE_RAZORPAY_KEY_ID') ? 'done' : 'missing', fix: 'Add VITE_RAZORPAY_KEY_ID and backend RAZORPAY_KEY_SECRET.' },
    { group: 'Payments', item: 'Stripe public key added', status: envConfigured('VITE_STRIPE_PUBLISHABLE_KEY') ? 'done' : 'optional', fix: 'Add Stripe public/secret/webhook env if Stripe is used.' },
    { group: 'Payments', item: 'Payment webhooks added', status: 'manual-check', fix: 'Create Razorpay/Stripe/PayPal webhooks against deployed URLs and store backend webhook secrets.' },
    { group: 'Analytics', item: 'GA4 added', status: envConfigured('VITE_GA_MEASUREMENT_ID') ? 'done' : 'optional', fix: 'Add VITE_GA_MEASUREMENT_ID for GA4.' },
    { group: 'Analytics', item: 'Clarity added', status: envConfigured('VITE_CLARITY_ID') ? 'done' : 'optional', fix: 'Add VITE_CLARITY_ID if Microsoft Clarity is used.' },
    { group: 'Ads', item: 'AdSense added', status: envConfigured('VITE_ADSENSE_ID') || envConfigured('VITE_ADSENSE_CLIENT_ID') ? 'done' : 'missing', fix: 'Add approved AdSense publisher/client ID and ads.txt.' },
    { group: 'Email', item: 'SMTP/API configured', status: 'manual-check', fix: 'Keep SMTP/API secret backend-only; do not expose it in VITE_ variables.' },
    { group: 'Production', item: 'Domain and HTTPS active', status: 'manual-check', fix: 'Connect production domain, verify HTTPS, Search Console, sitemap and robots.' },
    { group: 'Legal', item: 'Legal pages complete', status: 'manual-check', fix: 'Publish privacy, terms, refund, cancellation, disclaimer and contact pages.' },
  ];
}

export function AdminApiHealthCenterPage() {
  const checks = [
    { group: 'Payments', name: 'Razorpay public key', ok: envConfigured('VITE_RAZORPAY_KEY_ID'), fix: 'Add VITE_RAZORPAY_KEY_ID for checkout UI.' },
    { group: 'Payments', name: 'Razorpay secret/webhook', ok: null, fix: 'Backend-only: verify RAZORPAY_KEY_SECRET and RAZORPAY_WEBHOOK_SECRET in deployment env.' },
    { group: 'Payments', name: 'Stripe public key', ok: envConfigured('VITE_STRIPE_PUBLISHABLE_KEY'), fix: 'Add Stripe public key only if Stripe checkout is enabled.' },
    { group: 'Payments', name: 'PayPal config', ok: null, fix: 'Backend-only: verify PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET and PAYPAL_WEBHOOK_ID.' },
    { group: 'Firebase', name: 'Firebase web config', ok: envConfigured('VITE_FIREBASE_API_KEY'), fix: 'Fill Firebase web config in .env.' },
    { group: 'Firebase', name: 'Firestore rules', ok: true, fix: 'Run firebase deploy --only firestore:rules after review.' },
    { group: 'Firebase', name: 'Storage bucket', ok: envConfigured('VITE_FIREBASE_STORAGE_BUCKET'), fix: 'Initialize Storage in Firebase Console and deploy storage.rules.' },
    { group: 'Analytics', name: 'GA4', ok: envConfigured('VITE_GA_MEASUREMENT_ID'), fix: 'Optional: add VITE_GA_MEASUREMENT_ID.' },
    { group: 'Analytics', name: 'Clarity', ok: envConfigured('VITE_CLARITY_ID'), fix: 'Optional: add VITE_CLARITY_ID.' },
    { group: 'Ads', name: 'AdSense', ok: envConfigured('VITE_ADSENSE_ID') || envConfigured('VITE_ADSENSE_CLIENT_ID'), fix: 'Add AdSense ID after approval.' },
    { group: 'Live APIs', name: 'Exchange rate API', ok: envConfigured('VITE_EXCHANGE_RATE_API_KEY'), fix: 'Optional: configure exchange-rate provider for live prices.' },
    { group: 'Live APIs', name: 'Bank/DNS/WHOIS APIs', ok: envConfigured('VITE_IFSC_LOOKUP_API_URL') || envConfigured('VITE_DNS_LOOKUP_API_URL') || envConfigured('VITE_WHOIS_API_URL'), fix: 'Add live API base URLs when those tools leave fallback/demo mode.' },
    { group: 'AI', name: 'AI provider keys', ok: null, fix: 'Backend-only: verify GEMINI_API_KEY/OpenAI/xAI keys on server, never VITE_.' },
  ];

  return (
    <AdminLayout>
      <AdminPageHeader eyebrow="API health center" title="API Health Center" description="Safe configured/missing status for payment, Firebase, analytics, ads, live data and AI integrations. Secret values are intentionally never shown." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {checks.map(check => (
          <div key={`${check.group}-${check.name}`} className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-black uppercase tracking-wide text-slate-500">{check.group}</div>
                <div className="mt-1 font-black">{check.name}</div>
              </div>
              <StatusBadge value={check.ok === null ? 'manual-check' : check.ok ? 'active' : 'missing'} />
            </div>
            <p className="mt-3 text-sm text-slate-400">{check.fix}</p>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}

export function AdminSecurityCenterPage() {
  const { user, userProfile, isAdmin } = useAuth();
  const permissions = getAdminPermissions(userProfile, isAdmin);
  const rows = Object.entries(adminPermissionLabels).map(([key, label]) => ({
    id: key,
    permission: label,
    status: permissions[key as keyof typeof adminPermissionLabels] ? 'allowed' : 'denied',
    role: permissions.role,
  }));

  return (
    <AdminLayout>
      <AdminPageHeader eyebrow="Security center" title="Security Center" description="Admin identity, role/status authority, rules checklist, permission matrix and production hardening notes." />
      {permissions.envFallbackOnly && <AdminNotice>Env admin fallback is active for this session. Before public launch, promote this account in Firestore `users/{'{uid}'}` to `super_admin` with `status=active`.</AdminNotice>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Signed in UID" value={user?.uid ? 'Set' : 'Missing'} tone={user?.uid ? 'emerald' : 'red'} />
        <StatCard label="Firestore role" value={userProfile?.role || 'unknown'} tone={permissions.active ? 'emerald' : 'amber'} />
        <StatCard label="Firestore status" value={userProfile?.status || 'unknown'} tone={userProfile?.status === 'active' ? 'emerald' : 'red'} />
        <StatCard label="Env admin configured" value={envConfigured('VITE_ADMIN_USER_UID') || envConfigured('VITE_ADMIN_USER_EMAIL') ? 'Yes' : 'No'} tone={envConfigured('VITE_ADMIN_USER_UID') || envConfigured('VITE_ADMIN_USER_EMAIL') ? 'emerald' : 'red'} />
      </div>
      <div className="mt-6">
        <DataTable rows={rows} columns={[
          { key: 'permission', header: 'Permission' },
          { key: 'status', header: 'Status', render: row => <StatusBadge value={String(row.status)} /> },
          { key: 'role', header: 'Current role' },
        ]} />
      </div>
      <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.06] p-5 text-sm text-slate-300">
        <div className="font-black">Production security notes</div>
        <div className="mt-3 grid gap-2">
          <p>Final admin authority should come from Firestore `users/{'{uid}'}.role` and `status=active`.</p>
          <p>Payment, AI, SMTP and webhook secrets must remain backend-only and must not use `VITE_` names.</p>
          <p>Last-super-admin protection needs a backend transaction or aggregate guard before production role management is opened broadly.</p>
        </div>
      </div>
    </AdminLayout>
  );
}

export function AdminFirestoreDataMonitorPage() {
  const rows = Object.entries(adminCollections).map(([alias, collectionName]) => ({
    id: alias,
    alias,
    collectionName,
    policy: ['payments', 'subscriptions', 'webhookLogs', 'auditLogs', 'securityLogs', 'backupExports'].includes(collectionName) ? 'super_admin sensitive' : 'admin managed',
    deletePolicy: 'No bulk delete from this panel',
  }));

  return (
    <AdminLayout>
      <AdminPageHeader eyebrow="Firestore data monitor" title="Firestore Data Monitor" description="Production collection map, sensitivity notes and no-delete operational policy. This page does not mutate data." actions={<CSVExportButton rows={rows} fileName="firestore-collections.csv" />} />
      <DataTable rows={rows} columns={[
        { key: 'alias', header: 'Admin alias' },
        { key: 'collectionName', header: 'Collection' },
        { key: 'policy', header: 'Access policy', render: row => <StatusBadge value={String(row.policy)} /> },
        { key: 'deletePolicy', header: 'Delete policy' },
      ]} />
    </AdminLayout>
  );
}

export function AdminStorageMonitorPage() {
  const rows = [
    { id: 'bucket', item: 'Storage bucket env', status: envConfigured('VITE_FIREBASE_STORAGE_BUCKET') ? 'configured' : 'missing', fix: 'Set VITE_FIREBASE_STORAGE_BUCKET.' },
    { id: 'service', item: 'Firebase Storage service', status: 'manual-check', fix: 'Open Firebase Console > Storage > Get Started if not initialized.' },
    { id: 'rules', item: 'storage.rules', status: 'manual-check', fix: 'Deploy storage.rules after Storage service is initialized.' },
    { id: 'ai-video', item: 'AI video uploads', status: 'rules-ready', fix: 'Rules cap AI video files and owner access; deploy after review.' },
  ];

  return (
    <AdminLayout>
      <AdminPageHeader eyebrow="Storage monitor" title="Storage/File Monitor" description="Storage readiness, upload policy and manual setup checks. No files are deleted from this page." />
      <DataTable rows={rows} columns={[
        { key: 'item', header: 'Check' },
        { key: 'status', header: 'Status', render: row => <StatusBadge value={String(row.status)} /> },
        { key: 'fix', header: 'How to fix' },
      ]} />
    </AdminLayout>
  );
}

export function AdminOwnerSetupChecklistPage() {
  const rows = setupRows();
  return (
    <AdminLayout>
      <AdminPageHeader eyebrow="Owner setup checklist" title="Owner Setup Checklist" description="Launch-critical setup items with done/missing/manual status and fix instructions." actions={<CSVExportButton rows={rows} fileName="owner-setup-checklist.csv" />} />
      <DataTable rows={rows} columns={[
        { key: 'group', header: 'Area' },
        { key: 'item', header: 'Item' },
        { key: 'status', header: 'Status', render: row => <StatusBadge value={String(row.status)} /> },
        { key: 'fix', header: 'How to fix' },
      ]} />
    </AdminLayout>
  );
}

export function AdminManualTasksPage() {
  const tasks = [
    ['Firebase', 'Email/password auth enabled'],
    ['Firebase', 'Google auth enabled'],
    ['Firebase', 'Authorized domains added'],
    ['Firebase', 'Firestore database created'],
    ['Firebase', 'firestore.rules deployed'],
    ['Firebase', 'storage.rules deployed if storage is used'],
    ['Admin', 'First user role set to super_admin'],
    ['Admin', 'Normal user tested against /admin access denied'],
    ['Domain', 'Production domain connected and SSL active'],
    ['Payments', 'Secret keys stored only in backend/server env'],
    ['Payments', 'Webhook updates users/{uid}.plan and subscriptions'],
    ['Ads', 'AdSense approved, publisher ID and ads.txt configured'],
    ['SEO', 'Sitemap submitted and Search Console verified'],
    ['AI', 'AI provider key stored only in backend/server env'],
  ];

  return (
    <AdminLayout>
      <AdminPageHeader eyebrow="Owner checklist" title="Manual Owner Tasks" description="Ye woh kaam hain jo code automatically nahi kar sakta. Production launch se pehle manually complete karo." />
      <div className="grid gap-3">
        {tasks.map(([group, task], index) => (
          <label key={`${group}-${task}`} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3">
            <input type="checkbox" className="h-4 w-4 accent-cyan-500" />
            <span className="rounded-lg bg-cyan-500/10 px-2 py-1 text-xs font-black text-cyan-400">{index + 1}</span>
            <span className="w-28 text-xs font-black uppercase tracking-wide text-slate-500">{group}</span>
            <span className="font-semibold">{task}</span>
          </label>
        ))}
      </div>
    </AdminLayout>
  );
}
