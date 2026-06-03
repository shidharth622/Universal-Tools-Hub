import { useMemo, useState } from 'react';
import { Bot, Copy, Sparkles, Wand2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Tool } from '../data/tools';
import { aiProviderLabel, generateAIResult } from '../utils/ai';
import { requestAdGatedDownload } from '../utils/download';
import { getToolAiConfig } from '../config/toolAiRegistry';

const intents = [
  { id: 'smart-result', label: 'Smart Result' },
  { id: 'trending-topics', label: 'Trending Topics' },
  { id: 'improve-output', label: 'Improve' },
  { id: 'captions-tags', label: 'Captions + Tags' },
  { id: 'seo-keywords', label: 'SEO Keywords' },
  { id: 'viral-ideas', label: 'Viral Ideas' },
];

function buildSuperAdminDemoResult(tool: Tool, intent: string, userInput: string) {
  const topic = userInput.trim() || tool.name;
  return [
    'SUPER ADMIN TEST MODE',
    `Tool: ${tool.name}`,
    `Intent: ${intent}`,
    `Input: ${topic}`,
    '',
    'Demo output:',
    `1. Main idea: ${topic} can be turned into a clear, useful result for this tool.`,
    `2. Suggested angle: focus on the user problem, fast value, and a practical next step.`,
    `3. Copy-ready line: Use ${topic} to create a cleaner workflow with less manual effort.`,
    `4. Hashtags/keywords: ${tool.tags.slice(0, 8).map(tag => `#${tag.replace(/\s+/g, '')}`).join(' ') || '#demo #test'}`,
    '',
    'Note: This is only a super admin UI test fallback. It is not a real AI/provider response.',
  ].join('\n');
}

export default function AIPowerAssistant({ tool }: { tool: Tool }) {
  const { darkMode, language, premiumActive, superAdminTestBypassActive } = useApp();
  const aiConfig = getToolAiConfig(tool);
  const [input, setInput] = useState('');
  const [intent, setIntent] = useState('smart-result');
  const [result, setResult] = useState('');
  const [provider, setProvider] = useState('');
  const [warning, setWarning] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const placeholder = useMemo(() => {
    if (tool.category === 'instagram') return 'fitness page ke liye viral bio, caption, hashtag ya trending topic...';
    if (tool.category === 'youtube') return 'gaming video, vlog, shorts, tech review ke liye title/tags/script...';
    if (tool.category === 'tiktok') return 'beauty, gym, food, study ke liye viral TikTok trend ideas...';
    if (tool.category === 'ai') return 'apna topic ya rough idea paste karein...';
    return `${tool.name} ke liye keyword, topic, text, URL ya requirement likhein...`;
  }, [tool.category, tool.name]);

  const runAI = async () => {
    if (!aiConfig) return;
    const userInput = input.trim();
    if (!userInput || busy) return;
    setBusy(true);
    setWarning('');
    try {
      const res = await generateAIResult({
        backendRoute: aiConfig.backendRoute,
        toolId: tool.id,
        toolSlug: tool.slug || tool.id,
        toolName: tool.name,
        category: tool.categorySlug || tool.category,
        tags: tool.tags,
        intent,
        userInput,
        language,
        aiCapability: aiConfig.aiCapability,
        userRole: superAdminTestBypassActive ? 'super_admin' : premiumActive ? 'premium' : 'free',
      });
      setProvider(aiProviderLabel(res.provider, res.model));
      if (res.configured === false) {
        if (superAdminTestBypassActive) {
          setProvider('Super admin test fallback');
          setResult(buildSuperAdminDemoResult(tool, intent, userInput));
          setWarning(res.warning || res.text || 'Backend AI is not configured. Super admin test fallback is shown for UI testing only.');
          return;
        }
        setResult('');
        setWarning(res.warning || res.text || 'AI provider configured hai, lekin provider ne request reject ki.');
        return;
      }
      setResult(res.text);
      setWarning(res.warning || '');
    } catch (error) {
      if (superAdminTestBypassActive) {
        setProvider('Super admin test fallback');
        setResult(buildSuperAdminDemoResult(tool, intent, userInput));
        setWarning('AI endpoint/API is not available. Super admin test fallback is shown for UI testing only.');
        return;
      }
      setResult('');
      setProvider('');
      setWarning(error instanceof Error ? error.message : 'AI endpoint tak request nahi pahunchi. Local API/server config check karein.');
    } finally {
      setBusy(false);
    }
  };

  if (!aiConfig) return null;

  const copy = () => {
    if (!result) return;
    requestAdGatedDownload({
      title: 'Copy AI Result',
      action: () => {
        navigator.clipboard.writeText(result);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
    });
  };

  return (
    <section className={`ai-assistant-3d panel-3d tilt-touch mb-6 overflow-hidden rounded-3xl border shadow-2xl ${
      darkMode ? 'border-cyan-300/15 bg-slate-950/80 shadow-cyan-950/20' : 'border-cyan-100 bg-white/90 shadow-slate-200/70'
    }`}>
      <div className={`relative p-4 sm:p-5 border-b ${darkMode ? 'border-white/10' : 'border-slate-200'}`}>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent" />
        <div className="flex items-center gap-3">
          <div className="icon-3d flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-950 via-blue-700 to-cyan-500 text-white shadow-lg shadow-cyan-500/20">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="mb-1 inline-flex rounded-full bg-cyan-500/10 px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.16em] text-cyan-500">Tool-aware helper</div>
            <h2 className={`text-lg font-black ${darkMode ? 'text-white' : 'text-gray-900'}`}>AI Power Assistant</h2>
            <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Backend AI is used only when configured. Missing API keys show an honest setup notice.</p>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {intents.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => setIntent(item.id)}
              className={`btn-3d tilt-touch flex-shrink-0 px-3 py-2 rounded-xl text-xs font-semibold ${intent === item.id ? 'is-selected bg-gradient-to-r from-cyan-600 to-blue-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          rows={4}
          placeholder={placeholder}
          className={`input-3d w-full px-3 py-3 rounded-xl border outline-none text-sm resize-y focus:ring-2 focus:ring-cyan-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`}
        />

        <button
          type="button"
          onClick={runAI}
          disabled={busy || !input.trim()}
          className="btn-3d tilt-touch w-full py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {busy ? <Sparkles className="w-4 h-4 animate-pulse" /> : <Wand2 className="w-4 h-4" />}
          {busy ? 'AI working...' : `Generate with AI for ${tool.name}`}
        </button>

        <div className={`rounded-2xl border px-3 py-2 text-xs ${darkMode ? 'border-white/10 bg-white/[0.04] text-slate-300' : 'border-slate-200 bg-slate-50 text-slate-600'}`}>
          {superAdminTestBypassActive
            ? 'Super admin test bypass is active. Missing AI backend/API can show a clearly labeled demo output for UI testing only.'
            : 'This helper calls the backend AI endpoint only. If the backend/API key is missing, no fake AI output is generated.'}
        </div>

        {warning && <div className="rounded-2xl border border-yellow-400/30 bg-yellow-400/10 px-3 py-2 text-xs text-yellow-600 dark:text-yellow-300">{warning}</div>}

        {result && (
          <div className={`panel-3d rounded-2xl border p-4 ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className={`text-xs font-semibold ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{provider}</div>
              <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-500 hover:underline">
                <Copy className="w-3.5 h-3.5" /> {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className={`text-sm whitespace-pre-wrap font-sans ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{result}</pre>
          </div>
        )}
      </div>
    </section>
  );
}
