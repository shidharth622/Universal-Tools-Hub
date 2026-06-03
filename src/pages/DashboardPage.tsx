import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Star, Activity, Heart, Film, Trash2 } from 'lucide-react';
import BrandLogo from '../components/brand/BrandLogo';
import { apiPost } from '../utils/api';

type AiVideoHistoryItem = {
  id?: string;
  jobId?: string;
  toolId?: string;
  promptPreview?: string;
  outputVideoUrl?: string;
  thumbnailUrl?: string;
  createdAt?: string;
  status?: string;
};

export default function DashboardPage() {
  const { darkMode, favorites, recentTools, toolUsage, premiumActive, navigateToPage } = useApp();
  const { user, userProfile, plan, isEmailVerified, role, isAdmin, isSuperAdmin } = useAuth();
  const [aiVideos, setAiVideos] = useState<AiVideoHistoryItem[]>([]);

  const videoPayload = useMemo(() => ({
    userId: user?.uid || 'anonymous',
    userEmail: user?.email || '',
    userRole: isSuperAdmin ? 'super_admin' : isAdmin || role === 'admin' ? 'admin' : premiumActive || plan === 'premium' || plan === 'pro' || plan === 'lifetime' ? 'premium' : 'free',
  }), [isAdmin, isSuperAdmin, plan, premiumActive, role, user?.email, user?.uid]);

  const loadAiVideos = async () => {
    if (!user) {
      setAiVideos([]);
      return;
    }
    try {
      const data = await apiPost<{ history: AiVideoHistoryItem[] }>('/api/ai/video/history', { ...videoPayload, limit: 8 });
      setAiVideos(data.history || []);
    } catch {
      setAiVideos([]);
    }
  };

  useEffect(() => {
    void loadAiVideos();
  }, [videoPayload.userId, videoPayload.userRole]);

  const topTools = useMemo(() => {
    return Object.entries(toolUsage)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([toolId, count]) => ({ toolId, count }));
  }, [toolUsage]);

  return (
    <div className="min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-6xl mx-auto grid gap-6">
        <div className={`rounded-3xl border p-6 ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex min-w-0 items-start gap-4">
              <BrandLogo variant="dashboard" theme="auto" size="lg" showText={false} />
              <div className="min-w-0">
              <h1 className="text-3xl font-bold">Your Dashboard</h1>
              <p className={`mt-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Quick access to your profile, subscription status, saved tools, and usage insights.</p>
              </div>
            </div>
            <div className="space-y-2 text-sm text-gray-500">
              <div>{user ? `Signed in as ${userProfile?.name || user.email}` : 'Not signed in'}</div>
              <div className={isEmailVerified ? 'text-emerald-500' : 'text-amber-500'}>{isEmailVerified ? 'Email verified' : 'Email not verified'}</div>
              <button onClick={() => navigateToPage('profile')} className="font-semibold text-purple-600 hover:underline">Manage profile</button>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className={`rounded-3xl border p-5 ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
            <div className="flex items-center gap-3 text-purple-500"><ShieldCheck className="w-5 h-5" /><span className="text-sm uppercase tracking-[0.15em]">Safety</span></div>
            <div className="mt-4 text-3xl font-bold">{premiumActive ? 'Premium' : plan}</div>
            <p className={`mt-2 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Your current plan status and usage experience.</p>
          </div>
          <div className={`rounded-3xl border p-5 ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
            <div className="flex items-center gap-3 text-blue-500"><Activity className="w-5 h-5" /><span className="text-sm uppercase tracking-[0.15em]">Usage</span></div>
            <div className="mt-4 text-3xl font-bold">{Object.values(toolUsage).reduce((total, current) => total + current, 0)}</div>
            <p className={`mt-2 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Tools opened this browser session.</p>
          </div>
          <div className={`rounded-3xl border p-5 ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
            <div className="flex items-center gap-3 text-yellow-500"><Star className="w-5 h-5" /><span className="text-sm uppercase tracking-[0.15em]">Favorites</span></div>
            <div className="mt-4 text-3xl font-bold">{favorites.length}</div>
            <p className={`mt-2 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Saved favorites available across sessions.</p>
          </div>
          <div className={`rounded-3xl border p-5 ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
            <div className="flex items-center gap-3 text-red-500"><Heart className="w-5 h-5" /><span className="text-sm uppercase tracking-[0.15em]">Recent</span></div>
            <div className="mt-4 text-3xl font-bold">{recentTools.length}</div>
            <p className={`mt-2 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Recent tool visits in this browser.</p>
          </div>
        </div>

        <div className={`rounded-3xl border p-6 ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
          <h2 className="text-xl font-semibold">Top tools</h2>
          <div className="mt-4 grid gap-3">
            {topTools.length > 0 ? topTools.map(({ toolId, count }) => (
              <div key={toolId} className={`rounded-2xl p-4 ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-semibold">{toolId.replace(/-/g, ' ')}</span>
                  <span className="text-sm text-gray-400">{count} uses</span>
                </div>
              </div>
            )) : (
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>No tool usage tracked yet. Open any tool to get insights.</p>
            )}
          </div>
        </div>

        <div className={`rounded-3xl border p-6 ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2 text-cyan-500"><Film className="h-5 w-5" /><span className="text-sm font-black uppercase tracking-[0.15em]">My AI Videos</span></div>
              <h2 className="mt-2 text-xl font-semibold">Generated video history</h2>
            </div>
            <button type="button" onClick={loadAiVideos} className="rounded-xl border border-white/10 px-3 py-2 text-sm font-bold">Refresh</button>
          </div>
          {aiVideos.length === 0 ? (
            <p className={`mt-4 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Your saved AI Video Studio generations will appear here.</p>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {aiVideos.map(item => (
                <div key={item.id || item.jobId} className={`rounded-2xl border p-3 ${darkMode ? 'border-white/10 bg-gray-800' : 'border-gray-200 bg-gray-50'}`}>
                  {item.outputVideoUrl ? <video src={item.outputVideoUrl} poster={item.thumbnailUrl} className="h-32 w-full rounded-xl bg-black object-cover" controls /> : <div className={`flex h-32 items-center justify-center rounded-xl text-center text-xs ${darkMode ? 'bg-gray-950 text-gray-400' : 'bg-white text-gray-500'}`}>Prompt-only fallback</div>}
                  <div className="mt-2 line-clamp-2 text-xs">{item.promptPreview || item.toolId || 'AI video generation'}</div>
                  <div className="mt-1 text-[11px] text-gray-500">{item.status || 'saved'} {item.createdAt ? `| ${new Date(item.createdAt).toLocaleDateString()}` : ''}</div>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiPost('/api/ai/video/delete', { ...videoPayload, id: item.id || item.jobId });
                      await loadAiVideos();
                    }}
                    className="mt-3 inline-flex items-center gap-1 rounded-lg border border-red-400/30 px-2 py-1 text-xs font-bold text-red-500"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
