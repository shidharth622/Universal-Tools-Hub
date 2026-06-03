import { useMemo, useState } from 'react';
import { Bot, Download, Plus, Save, ShieldCheck, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { assistantProfiles, type AssistantProfile } from '../../data/assistantProfiles';
import { assistantSuggestedPrompts } from '../../data/assistantSuggestedPrompts';
import { assistantToolRegistry } from '../../data/toolRegistry';
import { useAssistantStorage } from '../../hooks/useAssistantStorage';
import { downloadBlobNow } from '../../utils/download';

function blankProfile(index: number): AssistantProfile {
  return {
    id: `assistant-${Date.now()}-${index}`,
    name: 'New Assistant',
    avatar: 'AI',
    role: 'Custom website tools assistant',
    bestFor: ['tools', 'productivity'],
    greeting: 'Hi, main aapki website assistant hoon. Aap kya karna chahte ho?',
    tone: 'Helpful and concise',
    language: 'Hinglish',
    voiceStyle: 'Calm assistant voice',
  };
}

export default function AdminAIAssistantSettings() {
  const { darkMode } = useApp();
  const storage = useAssistantStorage();
  const [profilesDraft, setProfilesDraft] = useState(storage.profiles);
  const [suggestionsDraft, setSuggestionsDraft] = useState(storage.suggestions.join('\n'));
  const [configDraft, setConfigDraft] = useState(storage.adminConfig);
  const [saved, setSaved] = useState('');

  const apiStatus = useMemo(() => ({
    backend: Boolean(((import.meta as any).env?.VITE_BACKEND_URL as string | undefined)?.trim()),
    voice: (((import.meta as any).env?.VITE_VOICE_ENABLED as string | undefined) || 'true') !== 'false',
    assistant: (((import.meta as any).env?.VITE_ASSISTANT_ENABLED as string | undefined) || 'true') !== 'false',
  }), []);

  const updateProfile = (id: string, patch: Partial<AssistantProfile>) => {
    setProfilesDraft(prev => prev.map(profile => profile.id === id ? { ...profile, ...patch } : profile));
  };

  const saveAll = () => {
    storage.saveProfiles(profilesDraft);
    storage.saveSuggestions(suggestionsDraft.split('\n'));
    storage.saveAdminConfig(configDraft);
    setSaved('Saved in this browser only.');
    window.setTimeout(() => setSaved(''), 1800);
  };

  const resetDefaults = () => {
    setProfilesDraft(assistantProfiles);
    setSuggestionsDraft(assistantSuggestedPrompts.join('\n'));
    setConfigDraft({ ...storage.adminConfig, defaultAssistantId: 'kartik' });
  };

  const exportConfig = () => {
    const payload = {
      profiles: profilesDraft,
      suggestions: suggestionsDraft.split('\n').map(item => item.trim()).filter(Boolean),
      config: configDraft,
      exportedAt: new Date().toISOString(),
    };
    downloadBlobNow(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }), 'ai-assistant-config.json');
  };

  return (
    <div className={`min-h-screen pt-20 ${darkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-950'}`}>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-black uppercase tracking-wide text-cyan-500">
              <Bot className="h-3.5 w-3.5" /> Admin ready
            </div>
            <h1 className="text-3xl font-black">AI Assistant Settings</h1>
            <p className={`mt-2 max-w-2xl text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              Configure frontend assistant preferences, profiles, and suggestions without exposing API keys. Backend secrets still belong in server environment files.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={exportConfig} className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-bold ${darkMode ? 'border-white/10 bg-white/10' : 'border-slate-200 bg-white'}`}>
              <Download className="h-4 w-4" /> Export JSON
            </button>
            <button type="button" onClick={resetDefaults} className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-bold ${darkMode ? 'border-white/10 bg-white/10' : 'border-slate-200 bg-white'}`}>
              <Trash2 className="h-4 w-4" /> Reset draft
            </button>
            <button type="button" onClick={saveAll} className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-sm font-bold text-white">
              <Save className="h-4 w-4" /> Save
            </button>
          </div>
        </div>
        {saved && <div className="mb-4 rounded-lg bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-500">{saved}</div>}

        <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="space-y-4">
            <div className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-slate-200 bg-white'}`}>
              <h2 className="font-black">Feature Toggles</h2>
              {[
                ['assistantEnabled', 'Enable AI assistant'],
                ['floatingWidgetEnabled', 'Floating widget'],
                ['voiceModeEnabled', 'Voice mode'],
                ['toolCallingEnabled', 'Tool calling'],
              ].map(([key, label]) => (
                <label key={key} className="mt-3 flex items-center justify-between gap-3 text-sm">
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(configDraft[key as keyof typeof configDraft])}
                    onChange={event => setConfigDraft(prev => ({ ...prev, [key]: event.target.checked }))}
                    className="h-4 w-4 accent-cyan-500"
                  />
                </label>
              ))}
              <label className="mt-4 block text-sm">
                <span className="mb-1 block font-semibold">Default assistant</span>
                <select
                  value={configDraft.defaultAssistantId}
                  onChange={event => setConfigDraft(prev => ({ ...prev, defaultAssistantId: event.target.value }))}
                  className={`w-full rounded-lg border px-3 py-2 ${darkMode ? 'border-white/10 bg-white/10 text-white' : 'border-slate-200 bg-white'}`}
                >
                  {profilesDraft.map(profile => <option key={profile.id} value={profile.id}>{profile.name}</option>)}
                </select>
              </label>
              <label className="mt-4 block text-sm">
                <span className="mb-1 block font-semibold">Default language mode</span>
                <select
                  value={configDraft.defaultAssistantLanguageMode}
                  onChange={event => setConfigDraft(prev => ({ ...prev, defaultAssistantLanguageMode: event.target.value as 'selected' | 'auto' | 'mixed' }))}
                  className={`w-full rounded-lg border px-3 py-2 ${darkMode ? 'border-white/10 bg-white/10 text-white' : 'border-slate-200 bg-white'}`}
                >
                  <option value="mixed">Mixed smart mode</option>
                  <option value="selected">Follow selected language</option>
                  <option value="auto">Follow user message language</option>
                </select>
              </label>
              {[
                ['enableAutoLanguageDetection', 'Auto language detection'],
                ['enableCurrencyContext', 'Send currency context'],
                ['enableLocalizedVoice', 'Localized voice selection'],
              ].map(([key, label]) => (
                <label key={key} className="mt-3 flex items-center justify-between gap-3 text-sm">
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(configDraft[key as keyof typeof configDraft])}
                    onChange={event => setConfigDraft(prev => ({ ...prev, [key]: event.target.checked }))}
                    className="h-4 w-4 accent-cyan-500"
                  />
                </label>
              ))}
              <label className="mt-4 block text-sm">
                <span className="mb-1 block font-semibold">Fallback language</span>
                <input
                  value={configDraft.fallbackLanguage}
                  onChange={event => setConfigDraft(prev => ({ ...prev, fallbackLanguage: event.target.value }))}
                  className={`w-full rounded-lg border px-3 py-2 ${darkMode ? 'border-white/10 bg-white/10 text-white' : 'border-slate-200 bg-white'}`}
                />
              </label>
              <label className="mt-4 block text-sm">
                <span className="mb-1 block font-semibold">Default voice locale</span>
                <input
                  value={configDraft.defaultVoiceLocale}
                  onChange={event => setConfigDraft(prev => ({ ...prev, defaultVoiceLocale: event.target.value }))}
                  placeholder="en-US"
                  className={`w-full rounded-lg border px-3 py-2 ${darkMode ? 'border-white/10 bg-white/10 text-white placeholder:text-slate-500' : 'border-slate-200 bg-white'}`}
                />
              </label>
              <div className={`mt-4 rounded-lg p-3 text-xs ${darkMode ? 'bg-white/[0.06] text-slate-300' : 'bg-slate-50 text-slate-600'}`}>
                Assistant chat requests now include language, locale, country, currency, timezone, number/date/time format, and voice locale. Missing translation keys fall back to English.
              </div>
            </div>

            <div className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-slate-200 bg-white'}`}>
              <div className="mb-3 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-500" />
                <h2 className="font-black">API Setup Status</h2>
              </div>
              <div className="space-y-2 text-sm">
                <div>Frontend assistant env: <strong>{apiStatus.assistant ? 'enabled' : 'disabled'}</strong></div>
                <div>Backend URL: <strong>{apiStatus.backend ? 'set' : 'not set'}</strong></div>
                <div>Voice env: <strong>{apiStatus.voice ? 'enabled' : 'disabled'}</strong></div>
              </div>
              <p className={`mt-3 text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Secret key status is intentionally not visible in frontend. Check backend logs or backend health endpoints later.</p>
            </div>

            <div className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-slate-200 bg-white'}`}>
              <h2 className="font-black">Tool Registry</h2>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div className={`rounded-lg p-3 ${darkMode ? 'bg-white/[0.06]' : 'bg-slate-50'}`}>
                  <div className="text-2xl font-black">{assistantToolRegistry.length}</div>
                  <div className="text-xs text-slate-500">tools</div>
                </div>
                <div className={`rounded-lg p-3 ${darkMode ? 'bg-white/[0.06]' : 'bg-slate-50'}`}>
                  <div className="text-2xl font-black">{assistantToolRegistry.filter(tool => tool.localExecutable).length}</div>
                  <div className="text-xs text-slate-500">local</div>
                </div>
              </div>
            </div>
          </aside>

          <div className="space-y-6">
            <section className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-slate-200 bg-white'}`}>
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-xl font-black">Assistant Profiles</h2>
                <button type="button" onClick={() => setProfilesDraft(prev => [...prev, blankProfile(prev.length + 1)])} className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-3 py-2 text-sm font-bold text-white">
                  <Plus className="h-4 w-4" /> Add assistant
                </button>
              </div>
              <div className="grid gap-4">
                {profilesDraft.map(profile => (
                  <div key={profile.id} className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-slate-950/70' : 'border-slate-200 bg-slate-50'}`}>
                    <div className="grid gap-3 md:grid-cols-2">
                      {[
                        ['name', 'Name'],
                        ['avatar', 'Avatar'],
                        ['role', 'Role'],
                        ['tone', 'Tone'],
                        ['language', 'Language'],
                        ['voiceStyle', 'Voice style'],
                      ].map(([key, label]) => (
                        <label key={key} className="block text-sm">
                          <span className="mb-1 block font-semibold">{label}</span>
                          <input
                            value={String(profile[key as keyof AssistantProfile] || '')}
                            onChange={event => updateProfile(profile.id, { [key]: event.target.value } as Partial<AssistantProfile>)}
                            className={`w-full rounded-lg border px-3 py-2 ${darkMode ? 'border-white/10 bg-white/10 text-white' : 'border-slate-200 bg-white'}`}
                          />
                        </label>
                      ))}
                      <label className="block text-sm md:col-span-2">
                        <span className="mb-1 block font-semibold">Greeting</span>
                        <textarea
                          rows={2}
                          value={profile.greeting}
                          onChange={event => updateProfile(profile.id, { greeting: event.target.value })}
                          className={`w-full rounded-lg border px-3 py-2 ${darkMode ? 'border-white/10 bg-white/10 text-white' : 'border-slate-200 bg-white'}`}
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-slate-200 bg-white'}`}>
              <h2 className="text-xl font-black">Suggested Prompt Chips</h2>
              <p className={`mt-1 text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>One suggestion per line.</p>
              <textarea
                rows={10}
                value={suggestionsDraft}
                onChange={event => setSuggestionsDraft(event.target.value)}
                className={`mt-3 w-full rounded-lg border px-3 py-2 text-sm ${darkMode ? 'border-white/10 bg-white/10 text-white' : 'border-slate-200 bg-white'}`}
              />
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
