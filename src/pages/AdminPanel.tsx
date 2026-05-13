import { useMemo, useState } from 'react';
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
import { tools, categories } from '../data/tools';
import { isToolComponentImplemented } from '../tools/ToolRouter';

const ADMIN_PIN_KEY = 'uthub_admin_pin';
const ADMIN_SESSION_KEY = 'uthub_admin_session';

function getStoredPin(): string {
  return localStorage.getItem(ADMIN_PIN_KEY) || '12345';
}

export default function AdminPanel() {
  const { darkMode, toolUsage, favorites, recentTools, resetAnalytics, setActivePage, setActiveToolId } = useApp();
  const [mobileNav, setMobileNav] = useState(false);
  const [section, setSection] = useState<'overview' | 'tools' | 'analytics' | 'settings'>('overview');
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(ADMIN_SESSION_KEY) === '1');
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [newPin, setNewPin] = useState('');
  const [toolSearch, setToolSearch] = useState('');

  const implementedCount = useMemo(() => tools.filter(t => isToolComponentImplemented(t.component)).length, []);
  const usageTotal = useMemo(() => Object.values(toolUsage).reduce((a, b) => a + b, 0), [toolUsage]);
  const topTools = useMemo(() => {
    return Object.entries(toolUsage)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(([id, count]) => ({ tool: tools.find(t => t.id === id), count }))
      .filter(x => x.tool);
  }, [toolUsage]);

  const filteredTools = useMemo(() => {
    const q = toolSearch.trim().toLowerCase();
    if (!q) return tools;
    return tools.filter(t => t.name.toLowerCase().includes(q) || t.id.includes(q) || t.component.toLowerCase().includes(q));
  }, [toolSearch]);

  const login = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === getStoredPin()) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
      setAuthed(true);
      setPinError('');
      setPinInput('');
    } else {
      setPinError('Galat PIN. Default: 12345 (Settings se badal sakte ho).');
    }
  };

  const logout = () => {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    setAuthed(false);
  };

  const saveNewPin = () => {
    if (newPin.length < 4) return;
    localStorage.setItem(ADMIN_PIN_KEY, newPin);
    setNewPin('');
    alert('Naya PIN save ho gaya.');
  };

  const exportAnalytics = () => {
    const blob = new Blob(
      [JSON.stringify({ toolUsage, recentTools, favorites, exportedAt: new Date().toISOString() }, null, 2)],
      { type: 'application/json' }
    );
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'uthub-analytics.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const openTool = (id: string) => {
    setActiveToolId(id);
    setActivePage('tool');
  };

  const navBtn = (id: typeof section, icon: React.ReactNode, label: string) => (
    <button
      type="button"
      onClick={() => { setSection(id); setMobileNav(false); }}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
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

  if (!authed) {
    return (
      <div className={`min-h-screen pt-20 pb-12 px-4 flex items-center justify-center ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className={`w-full max-w-md rounded-2xl border p-8 shadow-xl ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
          <div className="flex justify-center mb-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
              <Shield className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className={`text-xl font-bold text-center mb-1 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Admin Panel</h1>
          <p className={`text-sm text-center mb-6 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>PIN se login karein (pehli baar default: 12345)</p>
          <form onSubmit={login} className="space-y-4">
            <input
              type="password"
              inputMode="numeric"
              autoComplete="current-password"
              placeholder="PIN"
              value={pinInput}
              onChange={e => setPinInput(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl border text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300'}`}
            />
            {pinError && <p className="text-sm text-red-500">{pinError}</p>}
            <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold">
              Login
            </button>
          </form>
          <button type="button" onClick={() => setActivePage('home')} className={`w-full mt-4 text-sm ${darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-800'}`}>
            ← Site par wapas
          </button>
        </div>
      </div>
    );
  }

  const Stat = ({ label, value, sub }: { label: string; value: string | number; sub?: string }) => (
    <div className={`rounded-2xl border p-4 sm:p-5 ${darkMode ? 'bg-gray-800/80 border-gray-700' : 'bg-white border-gray-200'} shadow-sm`}>
      <div className={`text-xs font-semibold uppercase tracking-wide ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{label}</div>
      <div className={`text-2xl sm:text-3xl font-bold mt-1 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{value}</div>
      {sub && <div className={`text-xs mt-1 ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>{sub}</div>}
    </div>
  );

  return (
    <div className={`min-h-screen pt-16 sm:pt-20 ${darkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      <div className="max-w-7xl mx-auto flex">
        {/* Sidebar — desktop */}
        <aside className={`hidden lg:flex flex-col w-56 shrink-0 border-r min-h-[calc(100vh-5rem)] ${darkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-white'} p-4 gap-2`}>
          <div className={`text-xs font-bold uppercase tracking-wider px-4 mb-2 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Menu</div>
          {navBtn('overview', <LayoutDashboard className="w-4 h-4" />, 'Overview')}
          {navBtn('tools', <Wrench className="w-4 h-4" />, 'Tools status')}
          {navBtn('analytics', <BarChart3 className="w-4 h-4" />, 'Analytics')}
          {navBtn('settings', <Settings className="w-4 h-4" />, 'Settings')}
          <div className="flex-1" />
          <button
            type="button"
            onClick={logout}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium ${darkMode ? 'text-red-400 hover:bg-gray-800' : 'text-red-600 hover:bg-red-50'}`}
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </aside>

        {/* Mobile nav toggle */}
        <div className="lg:hidden fixed bottom-4 right-4 z-30">
          <button
            type="button"
            onClick={() => setMobileNav(!mobileNav)}
            className="w-12 h-12 rounded-full bg-purple-600 text-white shadow-xl flex items-center justify-center"
            aria-label="Menu"
          >
            {mobileNav ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileNav && (
          <div className="lg:hidden fixed inset-0 z-20 bg-black/50 pt-20 px-4 pb-24" onClick={() => setMobileNav(false)}>
            <div
              className={`max-w-xs ml-auto rounded-2xl border p-4 space-y-1 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}
              onClick={e => e.stopPropagation()}
            >
              {navBtn('overview', <LayoutDashboard className="w-4 h-4" />, 'Overview')}
              {navBtn('tools', <Wrench className="w-4 h-4" />, 'Tools status')}
              {navBtn('analytics', <BarChart3 className="w-4 h-4" />, 'Analytics')}
              {navBtn('settings', <Settings className="w-4 h-4" />, 'Settings')}
              <button type="button" onClick={logout} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-red-500`}>
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold">Admin</h1>
              <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Responsive dashboard — local analytics (browser only)</p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('home')}
              className={`self-start px-4 py-2 rounded-xl text-sm font-medium border ${darkMode ? 'border-gray-600 text-gray-300 hover:bg-gray-800' : 'border-gray-300 text-gray-700 hover:bg-gray-100'}`}
            >
              Home
            </button>
          </div>

          {section === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <Stat label="Total tools" value={tools.length} />
                <Stat label="Implemented" value={implementedCount} sub={`${tools.length - implementedCount} pehle Coming Soon thi`} />
                <Stat label="Tool opens (counted)" value={usageTotal} />
                <Stat label="Favorites saved" value={favorites.length} />
              </div>
              <div className={`rounded-2xl border p-4 sm:p-6 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                <h2 className="font-bold mb-3">Categories</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 text-sm">
                  {categories.map(c => {
                    const n = tools.filter(t => t.category === c.id).length;
                    return (
                      <div key={c.id} className={`rounded-xl px-3 py-2 ${darkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
                        <span className="mr-1">{c.icon}</span>
                        <span className="font-medium">{c.name}</span>
                        <span className={`ml-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>({n})</span>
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
                placeholder="Search tools…"
                value={toolSearch}
                onChange={e => setToolSearch(e.target.value)}
                className={`w-full max-w-md px-4 py-2.5 rounded-xl border text-sm ${darkMode ? 'bg-gray-800 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
              />
              <div className={`rounded-2xl border overflow-hidden ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm min-w-[640px]">
                    <thead className={darkMode ? 'bg-gray-800' : 'bg-gray-100'}>
                      <tr>
                        <th className="text-left p-3 font-semibold">Tool</th>
                        <th className="text-left p-3 font-semibold">Component</th>
                        <th className="text-left p-3 font-semibold">Status</th>
                        <th className="text-right p-3 font-semibold">Open</th>
                        <th className="text-right p-3 font-semibold" />
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTools.map(t => {
                        const ok = isToolComponentImplemented(t.component);
                        return (
                          <tr key={t.id} className={`border-t ${darkMode ? 'border-gray-700 hover:bg-gray-800/50' : 'border-gray-200 hover:bg-gray-50'}`}>
                            <td className="p-3">
                              <span className="mr-2">{t.icon}</span>
                              <span className="font-medium">{t.name}</span>
                            </td>
                            <td className={`p-3 font-mono text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{t.component}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded-md text-xs font-semibold ${ok ? 'bg-green-500/20 text-green-500' : 'bg-amber-500/20 text-amber-600'}`}>
                                {ok ? 'Live' : 'Missing'}
                              </span>
                            </td>
                            <td className="p-3 text-right font-mono">{toolUsage[t.id] ?? 0}</td>
                            <td className="p-3 text-right">
                              <button type="button" onClick={() => openTool(t.id)} className="inline-flex items-center gap-1 text-purple-500 hover:underline">
                                <ExternalLink className="w-3.5 h-3.5" /> Open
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
                <button type="button" onClick={exportAnalytics} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 text-white text-sm font-medium">
                  <Download className="w-4 h-4" /> Export JSON
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm('Saari usage / recent history clear?')) resetAnalytics();
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border ${darkMode ? 'border-red-500/50 text-red-400 hover:bg-red-500/10' : 'border-red-200 text-red-600 hover:bg-red-50'}`}
                >
                  <Trash2 className="w-4 h-4" /> Reset analytics
                </button>
              </div>
              <div className={`rounded-2xl border p-4 sm:p-6 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                <h2 className="font-bold mb-4">Top tools (local counts)</h2>
                {topTools.length === 0 ? (
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Abhi koi data nahi — users tools kholenge tab yahan dikhega.</p>
                ) : (
                  <ul className="space-y-2">
                    {topTools.map(({ tool, count }) => (
                      <li key={tool!.id} className={`flex justify-between items-center py-2 border-b last:border-0 ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                        <span>{tool!.icon} {tool!.name}</span>
                        <span className="font-mono font-bold text-purple-500">{count}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {recentTools.length > 0 && (
                <div className={`rounded-2xl border p-4 sm:p-6 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                  <h2 className="font-bold mb-3">Recent (IDs)</h2>
                  <p className={`text-xs font-mono break-all ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{recentTools.join(', ')}</p>
                </div>
              )}
            </div>
          )}

          {section === 'settings' && (
            <div className={`max-w-lg rounded-2xl border p-6 space-y-4 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              <h2 className="font-bold">PIN badlein</h2>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Naya PIN localStorage mein save hota hai — sirf is browser par.</p>
              <input
                type="password"
                placeholder="Naya PIN (min 4)"
                value={newPin}
                onChange={e => setNewPin(e.target.value)}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300'}`}
              />
              <button type="button" onClick={saveNewPin} disabled={newPin.length < 4} className="px-4 py-2 rounded-xl bg-purple-600 text-white text-sm font-medium disabled:opacity-50">
                Save PIN
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
