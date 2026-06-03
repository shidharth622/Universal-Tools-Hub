import { CheckCircle2, Mic, Settings, ShieldCheck, Sparkles, Wand2 } from 'lucide-react';
import AssistantChatWindow from '../components/assistant/AssistantChatWindow';
import SafetyNotice from '../components/assistant/SafetyNotice';
import SuggestedPromptChips from '../components/assistant/SuggestedPromptChips';
import ToolResultCard from '../components/assistant/ToolResultCard';
import BrandLogo from '../components/brand/BrandLogo';
import { useApp } from '../context/AppContext';
import { useAIAssistant } from '../hooks/useAIAssistant';
import { assistantToolRegistry } from '../data/toolRegistry';

const faqs = [
  ['What is the AI Assistant?', 'It is a smart website assistant that helps users find tools, run supported local tools, generate prompts/content, and get guided help.'],
  ['Can the assistant use website tools?', 'Yes. It can execute supported local tool handlers such as EMI, UPI validation, prompt generation, content generation, planners, and checklists. API tools show honest setup notices.'],
  ['Can I use voice commands?', 'Yes, where the browser Web Speech API is supported. Voice input is push-to-talk and text mode always remains available.'],
  ['Can I switch assistant profiles?', 'Yes. Kartik and Krishna are included by default, and admin-ready local settings can edit or add profiles later.'],
  ['Is my data safe?', 'Preferences are saved in this browser only. The assistant refuses OTP, PIN, CVV, passwords, private keys, API keys, and sensitive banking credentials.'],
  ['Does it work without AI API?', 'Yes. Local tool helper mode works without an AI backend. Open-ended AI chat requires backend/API keys configured on the server.'],
  ['Can it perform banking or live data tasks?', 'It can run local calculators and validators. Live IFSC lookup, weather, maps, currency, travel, and similar tasks require backend/API integration.'],
];

export default function AIAssistantPage() {
  const { darkMode } = useApp();
  const assistant = useAIAssistant();
  const executableCount = assistantToolRegistry.filter(tool => tool.localExecutable).length;

  return (
    <div className={`min-h-screen pt-20 ${darkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-950'}`}>
      <section className={`border-b ${darkMode ? 'border-white/10 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.18),transparent_35%),linear-gradient(135deg,#020617,#0f172a)]' : 'border-slate-200 bg-[radial-gradient(circle_at_top_left,rgba(6,182,212,0.18),transparent_32%),linear-gradient(135deg,#ffffff,#e0f2fe)]'}`}>
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_440px] lg:items-center lg:py-14">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1.5 text-xs font-black uppercase tracking-wide text-cyan-500">
              <Sparkles className="h-3.5 w-3.5" /> Tool-calling AI assistant
            </div>
            <h1 className="max-w-3xl text-4xl font-black leading-tight sm:text-5xl">AI Assistant</h1>
            <p className={`mt-4 max-w-2xl text-base leading-7 sm:text-lg ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
              Use a smart voice-ready assistant to find tools, calculate results, generate prompts, create content, plan tasks, and get guided help across the website.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={() => assistant.sendSuggestion('EMI calculate karo')} className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-500/25">
                <Wand2 className="h-4 w-4" /> Try a tool task
              </button>
              <button type="button" onClick={() => assistant.setSettingsOpen(true)} className={`inline-flex items-center gap-2 rounded-lg border px-5 py-3 text-sm font-bold ${darkMode ? 'border-white/10 bg-white/10 text-white' : 'border-slate-200 bg-white text-slate-800'}`}>
                <Settings className="h-4 w-4" /> Assistant settings
              </button>
            </div>
            <div className="mt-6 grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                [`${executableCount}+`, 'local tool handlers'],
                ['2', 'assistant profiles'],
                ['Voice', 'input and replies'],
              ].map(([value, label]) => (
                <div key={label} className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-white/[0.06]' : 'border-slate-200 bg-white/80'}`}>
                  <div className="text-2xl font-black text-cyan-500">{value}</div>
                  <div className={`text-xs font-semibold uppercase tracking-wide ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{label}</div>
                </div>
              ))}
            </div>
          </div>
          <div className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-white/[0.06]' : 'border-slate-200 bg-white/80'}`}>
            <div className="flex items-center gap-3">
              <BrandLogo
                variant={assistant.selectedAssistant.id === 'krishna' ? 'assistant-krishna' : 'assistant-kartik'}
                theme="auto"
                size="lg"
                showText={false}
              />
              <div>
                <h2 className="text-lg font-black">{assistant.selectedAssistant.name}</h2>
                <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>{assistant.selectedAssistant.tone}</p>
              </div>
            </div>
            <div className={`mt-4 rounded-lg p-3 text-sm ${darkMode ? 'bg-slate-950/70 text-slate-200' : 'bg-slate-50 text-slate-700'}`}>
              {assistant.messages.find(message => message.assistantId === assistant.selectedAssistant.id && message.type === 'assistant')?.text || assistant.translate('assistant.backendMissing')}
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-h-[720px]">
          <AssistantChatWindow assistant={assistant} mode="page" />
        </div>
        <aside className="space-y-4">
          <SafetyNotice />
          <div className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-slate-200 bg-white'}`}>
            <div className="flex items-center gap-2">
              <Mic className="h-5 w-5 text-cyan-500" />
              <h2 className="font-black">{assistant.translate('assistant.voiceMode')}</h2>
            </div>
            <ul className={`mt-3 space-y-2 text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              <li>Push-to-talk voice input where supported.</li>
              <li>Browser speechSynthesis voice reply fallback.</li>
              <li>No wake-word detection or permanent voice storage.</li>
              <li>{assistant.speech.supported ? `${assistant.translate('assistant.voiceInput')}: ${assistant.speech.language}` : assistant.translate('assistant.voiceUnsupported')}</li>
            </ul>
          </div>
          <div className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-slate-200 bg-white'}`}>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              <h2 className="font-black">{assistant.translate('assistant.toolUsage')}</h2>
            </div>
            <p className={`mt-2 text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              The assistant can discover all registered tools and execute safe local handlers first. API tools show setup notices instead of fake results.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div className={`rounded-lg p-3 ${darkMode ? 'bg-white/[0.06]' : 'bg-slate-50'}`}>
                <div className="text-xl font-black">{assistantToolRegistry.length}</div>
                <div className="text-xs text-slate-500">registered tools</div>
              </div>
              <div className={`rounded-lg p-3 ${darkMode ? 'bg-white/[0.06]' : 'bg-slate-50'}`}>
                <div className="text-xl font-black">{executableCount}</div>
                <div className="text-xs text-slate-500">local handlers</div>
              </div>
            </div>
          </div>
          {assistant.recentResults.length > 0 && (
            <div className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-slate-200 bg-white'}`}>
              <h2 className="mb-3 font-black">{assistant.translate('assistant.recentResults')}</h2>
              <div className="space-y-3">
                {assistant.recentResults.slice(0, 2).map(result => <ToolResultCard key={result.id} result={result} onRunAgain={assistant.sendMessage} />)}
              </div>
            </div>
          )}
        </aside>
      </main>

      <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6">
        <div className={`rounded-lg border p-5 ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-slate-200 bg-white'}`}>
          <div className="mb-4 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-500" />
            <h2 className="text-xl font-black">Suggested Tasks</h2>
          </div>
          <SuggestedPromptChips suggestions={assistant.suggestions} onSelect={assistant.sendSuggestion} limit={14} />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6">
        <h2 className="mb-4 text-2xl font-black">FAQ</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {faqs.map(([question, answer]) => (
            <details key={question} className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-slate-200 bg-white'}`}>
              <summary className="cursor-pointer font-bold">{question}</summary>
              <p className={`mt-2 text-sm leading-6 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
