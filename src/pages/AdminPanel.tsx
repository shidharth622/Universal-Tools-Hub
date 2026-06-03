import { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Wrench,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Download,
  Trash2,
  Shield,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { requestAdGatedBlobDownload } from '../utils/download';
import { tools, categories } from '../data/tools';
import { isToolComponentImplemented } from '../tools/ToolRouter';
import { toolSeoProfiles } from '../seo/toolSeoRegistry';
import BrandLogo from '../components/brand/BrandLogo';

type Section = 'overview' | 'tools' | 'analytics' | 'seo' | 'ads' | 'settings';

export default function AdminPanel() {
  const { darkMode, toolUsage, favorites, recentTools, resetAnalytics, navigateToPage, navigateToTool } = useApp();
  const { user, logout } = useAuth();
  const [mobileNav, setMobileNav] = useState(false);
  const [section, setSection] = useState<Section>('overview');
  const [toolSearch, setToolSearch] = useState('');
  const [newPin, setNewPin] = useState('');

  const implementedCount = useMemo(() => tools.filter(t => isToolComponentImplemented(t.component)).length, []);
  const usageTotal = useMemo(() => Object.values(toolUsage).reduce((a, b) => a + b, 0), [toolUsage]);
  const topTools = useMemo(
    () =>
      Object.entries(toolUsage)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 12)
        .map(([id, count]) => ({ tool: tools.find(t => t.id === id), count }))
        .filter(item => item.tool),
    [toolUsage],
  );
  const filteredTools = useMemo(() => {
    const q = toolSearch.trim().toLowerCase();
    if (!q) return tools;
    return tools.filter(t => t.name.toLowerCase().includes(q) || t.id.includes(q) || t.component.toLowerCase().includes(q));
  }, [toolSearch]);
  const seoAudit = useMemo(() => {
    const profiles = tools.map(tool => ({ tool, profile: toolSeoProfiles[tool.id] }));
    return {
      profiles,
      missingFaq: profiles.filter(item => !item.profile?.faqs?.length),
      missingSchema: profiles.filter(item => !item.profile?.schema),
      weakKeywords: profiles.filter(item => (item.profile?.keywordCount || 0) < 100),
    };
  }, []);

  const adConfigured = (((import.meta as any).env?.VITE_ADSENSE_ID as string | undefined) || '').trim();
  const gaConfigured = (((import.meta as any).env?.VITE_GA_MEASUREMENT_ID as string | undefined) || '').trim();
  const apiConfigured = (((import.meta as any).env?.VITE_API_BASE_URL as string | undefined) || '').trim();

  const exportAnalytics = () => {
    const blob = new Blob(
      [JSON.stringify({ toolUsage, recentTools, favorites, exportedAt: new Date().toISOString() }, null, 2)],
      { type: 'application/json' },
    );
    requestAdGatedBlobDownload(blob, 'uthub-analytics.json', 'Download');
  };

  const saveNewPin = () => {
    const pin = newPin.trim();
    if (pin.length < 4) return;
    localStorage.setItem('uthub_admin_pin', pin);
    setNewPin('');
    alert('PIN saved for this browser.');
  };

  useEffect(() => {
    if (!user) {
      navigateToPage('home');
    }
  }, [navigateToPage, user]);

  if (!user) {
    return (
      <div className={`min-h-screen px-4 pt-20 pb-12 flex items-center justify-center ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className={`rounded-3xl border p-8 shadow-xl ${darkMode ? 'bg-gray-900 border-gray-800 text-white' : 'bg-white border-gray-200 text-gray-900'}`}>
          <div className="text-center">
            <p className="text-lg font-semibold">Redirecting to home...</p>
            <p className="mt-2 text-sm text-gray-500">Admin access requires an authenticated account.</p>
          </div>
        </div>
      </div>
    );
  }

  const Stat = ({ label, value, sub }: { label: string; value: string | number; sub?: string }) => (
    <div className={`rounded-2xl border p-4 sm:p-5 ${darkMode ? 'bg-gray-800/80 border-gray-700' : 'bg-white border-gray-200'} shadow-sm`}>
      <div className={`text-xs font-semibold uppercase tracking-wide ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{label}</div>
      <div className={`mt-1 text-2xl font-bold sm:text-3xl ${darkMode ? 'text-white' : 'text-gray-900'}`}>{value}</div>
      {sub && <div className="mt-1 text-xs text-gray-500">{sub}</div>}
    </div>
  );

  const navBtn = (id: Section, icon: React.ReactNode, label: string) => (
    <button
      type="button"
      onClick={() => {
        setSection(id);
        setMobileNav(false);
      }}
      className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
        section === id
          ? 'bg-purple-600 text-white shadow-lg'
          : darkMode
            ? 'text-gray-300 hover:bg-gray-800'
            : 'text-gray-700 hover:bg-gray-100'
      }`}
    >
      {icon}
      {label}
    </button>
  );

  return (
    <div className={`min-h-screen pt-16 sm:pt-20 ${darkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      <div className="mx-auto flex max-w-7xl">
        <aside className={`hidden min-h-[calc(100vh-5rem)] w-56 shrink-0 flex-col gap-2 border-r p-4 lg:flex ${darkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-white'}`}>
          <div className="mb-4 px-2">
            <BrandLogo variant="sidebar" theme="auto" size="sm" />
          </div>
          <div className={`mb-2 px-4 text-xs font-bold uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Menu</div>
          {navBtn('overview', <LayoutDashboard className="h-4 w-4" />, 'Overview')}
          {navBtn('tools', <Wrench className="h-4 w-4" />, 'Tools')}
          {navBtn('analytics', <BarChart3 className="h-4 w-4" />, 'Analytics')}
          {navBtn('seo', <Shield className="h-4 w-4" />, 'SEO')}
          {navBtn('ads', <BarChart3 className="h-4 w-4" />, 'Ads')}
          {navBtn('settings', <Settings className="h-4 w-4" />, 'Settings')}
          <div className="flex-1" />
          <button
            type="button"
            onClick={logout}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${darkMode ? 'text-red-400 hover:bg-gray-800' : 'text-red-600 hover:bg-red-50'}`}
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </aside>

        <div className="fixed bottom-4 right-4 z-30 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileNav(!mobileNav)}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-600 text-white shadow-xl"
            aria-label="Open admin menu"
          >
            {mobileNav ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {mobileNav && (
          <div className="fixed inset-0 z-20 bg-black/50 px-4 pb-24 pt-20 lg:hidden" onClick={() => setMobileNav(false)}>
            <div
              className={`ml-auto max-w-xs space-y-1 rounded-2xl border p-4 ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}
              onClick={event => event.stopPropagation()}
            >
              <div className="mb-4">
                <BrandLogo variant="sidebar" theme="auto" size="sm" />
              </div>
              {navBtn('overview', <LayoutDashboard className="h-4 w-4" />, 'Overview')}
              {navBtn('tools', <Wrench className="h-4 w-4" />, 'Tools')}
              {navBtn('analytics', <BarChart3 className="h-4 w-4" />, 'Analytics')}
              {navBtn('seo', <Shield className="h-4 w-4" />, 'SEO')}
              {navBtn('ads', <BarChart3 className="h-4 w-4" />, 'Ads')}
              {navBtn('settings', <Settings className="h-4 w-4" />, 'Settings')}
              <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-500">
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </div>
          </div>
        )}

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              <BrandLogo variant="admin" theme="auto" size="lg" showText={false} />
              <div className="min-w-0">
                <h1 className="text-2xl font-bold sm:text-3xl">Admin</h1>
                <p className={`mt-1 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Authenticated operational dashboard with honest frontend-only visibility.</p>
                <p className={`mt-1 text-sm ${darkMode ? 'text-gray-500' : 'text-gray-600'}`}>Signed in as <span className="font-semibold">{user.email || user.uid}</span></p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigateToPage('admin-ai-assistant')}
                className={`rounded-xl border px-4 py-2 text-sm font-medium ${darkMode ? 'border-cyan-500/50 text-cyan-200 hover:bg-cyan-500/10' : 'border-cyan-200 text-cyan-700 hover:bg-cyan-50'}`}
              >
                AI Assistant
              </button>
              <button
                type="button"
                onClick={() => navigateToPage('admin-global-settings')}
                className={`rounded-xl border px-4 py-2 text-sm font-medium ${darkMode ? 'border-emerald-500/50 text-emerald-200 hover:bg-emerald-500/10' : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'}`}
              >
                Global Settings
              </button>
              <button
                type="button"
                onClick={() => navigateToPage('admin-brand-assets')}
                className={`rounded-xl border px-4 py-2 text-sm font-medium ${darkMode ? 'border-violet-500/50 text-violet-200 hover:bg-violet-500/10' : 'border-violet-200 text-violet-700 hover:bg-violet-50'}`}
              >
                Brand Assets
              </button>
              <button
                type="button"
                onClick={() => navigateToPage('home')}
                className={`rounded-xl border px-4 py-2 text-sm font-medium ${darkMode ? 'border-gray-600 text-gray-300 hover:bg-gray-800' : 'border-gray-300 text-gray-700 hover:bg-gray-100'}`}
              >
                Home
              </button>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  navigateToPage('home');
                }}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500"
              >
                Sign out
              </button>
            </div>
          </div>

          {section === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Stat label="Total tools" value={tools.length} />
                <Stat label="Implemented" value={implementedCount} sub={`${tools.length - implementedCount} still need tool components`} />
                <Stat label="Tool opens" value={usageTotal} />
                <Stat label="Favorites saved" value={favorites.length} />
              </div>
              <div className={`rounded-2xl border p-4 sm:p-6 ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
                <h2 className="mb-3 font-bold">Categories</h2>
                <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3 md:grid-cols-4">
                  {categories.map(category => {
                    const count = tools.filter(tool => tool.category === category.id).length;
                    return (
                      <div key={category.id} className={`rounded-xl px-3 py-2 ${darkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
                        <span className="mr-1">{category.icon}</span>
                        <span className="font-medium">{category.name}</span>
                        <span className={`ml-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>({count})</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {section === 'tools' && (
            <div className="space-y-4">
              <input
                placeholder="Search tools..."
                value={toolSearch}
                onChange={event => setToolSearch(event.target.value)}
                className={`w-full max-w-md rounded-xl border px-4 py-2.5 text-sm ${darkMode ? 'border-gray-600 bg-gray-800 text-white' : 'border-gray-300 bg-white'}`}
              />
              <div className={`overflow-hidden rounded-2xl border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                <div className="overflow-x-auto">
                  <table className="min-w-[640px] w-full text-sm">
                    <thead className={darkMode ? 'bg-gray-800' : 'bg-gray-100'}>
                      <tr>
                        <th className="p-3 text-left font-semibold">Tool</th>
                        <th className="p-3 text-left font-semibold">Component</th>
                        <th className="p-3 text-left font-semibold">Status</th>
                        <th className="p-3 text-right font-semibold">Opens</th>
                        <th className="p-3 text-right font-semibold">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTools.map(tool => {
                        const implemented = isToolComponentImplemented(tool.component);
                        return (
                          <tr key={tool.id} className={`border-t ${darkMode ? 'border-gray-700 hover:bg-gray-800/50' : 'border-gray-200 hover:bg-gray-50'}`}>
                            <td className="p-3"><span className="mr-2">{tool.icon}</span><span className="font-medium">{tool.name}</span></td>
                            <td className={`p-3 font-mono text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{tool.component}</td>
                            <td className="p-3">
                              <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${implemented ? 'bg-green-500/20 text-green-500' : 'bg-amber-500/20 text-amber-600'}`}>
                                {implemented ? 'Live' : 'Missing'}
                              </span>
                            </td>
                            <td className="p-3 text-right font-mono">{toolUsage[tool.id] ?? 0}</td>
                            <td className="p-3 text-right">
                              <button type="button" onClick={() => navigateToTool(tool.id)} className="inline-flex items-center gap-1 text-purple-500 hover:underline">
                                <ExternalLink className="h-3.5 w-3.5" /> Open
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {section === 'analytics' && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={exportAnalytics} className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2 text-sm font-medium text-white">
                  <Download className="h-4 w-4" /> Export JSON
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm('Clear all local usage and recent-history data for this browser?')) resetAnalytics();
                  }}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium ${darkMode ? 'border-red-500/50 text-red-400 hover:bg-red-500/10' : 'border-red-200 text-red-600 hover:bg-red-50'}`}
                >
                  <Trash2 className="h-4 w-4" /> Reset analytics
                </button>
              </div>
              <div className={`rounded-2xl border p-4 sm:p-6 ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
                <h2 className="mb-4 font-bold">Top tools (local counts)</h2>
                {topTools.length === 0 ? (
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>No local usage data yet. Counts appear after real tool opens in this browser.</p>
                ) : (
                  <ul className="space-y-2">
                    {topTools.map(({ tool, count }) => (
                      <li key={tool!.id} className={`flex items-center justify-between border-b py-2 last:border-0 ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                        <span>{tool!.icon} {tool!.name}</span>
                        <span className="font-mono font-bold text-purple-500">{count}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {recentTools.length > 0 && (
                <div className={`rounded-2xl border p-4 sm:p-6 ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
                  <h2 className="mb-3 font-bold">Recent tool IDs</h2>
                  <p className={`break-all font-mono text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{recentTools.join(', ')}</p>
                </div>
              )}
            </div>
          )}

          {section === 'seo' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Stat label="SEO profiles" value={seoAudit.profiles.length} />
                <Stat label="Missing FAQ" value={seoAudit.missingFaq.length} />
                <Stat label="Below 100 keywords" value={seoAudit.weakKeywords.length} />
              </div>
              <div className={`rounded-2xl border p-4 sm:p-6 ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
                <h2 className="mb-3 font-bold">SEO audit snapshot</h2>
                <p className={`mb-4 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Tool pages use the shared SEO registry for unique titles, descriptions, FAQs, schema, related tools, and 100+ keywords per profile.
                </p>
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className={darkMode ? 'text-gray-400' : 'text-gray-500'}>
                        <th className="p-2 text-left">Tool</th>
                        <th className="p-2 text-left">Keywords</th>
                        <th className="p-2 text-left">FAQs</th>
                        <th className="p-2 text-left">Schema</th>
                      </tr>
                    </thead>
                    <tbody>
                      {seoAudit.profiles.slice(0, 30).map(({ tool, profile }) => (
                        <tr key={tool.id} className={`border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                          <td className="p-2">{tool.name}</td>
                          <td className="p-2">{profile?.keywordCount || 0}</td>
                          <td className="p-2">{profile?.faqs?.length || 0}</td>
                          <td className="p-2">{profile?.schema ? 'Ready' : 'Missing'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {section === 'ads' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Stat label="AdSense" value={adConfigured && adConfigured !== 'ca-pub-XXXXXXXXXXXXXXXX' ? 'Configured' : 'Not set'} />
                <Stat label="GA4" value={gaConfigured ? 'Configured' : 'Not set'} />
                <Stat label="Backend API" value={apiConfigured ? 'Configured' : 'Not set'} />
              </div>
              <div className={`rounded-2xl border p-4 sm:p-6 ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
                <h2 className="mb-3 font-bold">Monetization and ad audit</h2>
                <ul className={`list-disc space-y-2 pl-5 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  <li>Ad slots are wired across homepage, category, tool, and sticky footer placements.</li>
                  <li>Slots reserve space and show safe placeholders until configuration is real.</li>
                  <li>This dashboard does not fake impressions, revenue, or advertiser performance.</li>
                  <li>Persistent ad CRUD and reporting still require backend storage.</li>
                </ul>
              </div>
            </div>
          )}

          {section === 'settings' && (
            <div className={`max-w-lg space-y-4 rounded-2xl border p-6 ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
              <h2 className="font-bold">Local admin helper</h2>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>This optional PIN is stored only in this browser and is not a substitute for backend role enforcement.</p>
              <input
                type="password"
                placeholder="New PIN (min 4)"
                value={newPin}
                onChange={event => setNewPin(event.target.value)}
                className={`w-full rounded-xl border px-4 py-2.5 text-sm ${darkMode ? 'border-gray-600 bg-gray-700 text-white' : 'border-gray-300 bg-gray-50'}`}
              />
              <button type="button" onClick={saveNewPin} disabled={newPin.length < 4} className="rounded-xl bg-purple-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
                Save PIN
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
