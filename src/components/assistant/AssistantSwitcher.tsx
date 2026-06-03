import { ChevronDown } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { AssistantProfile } from '../../data/assistantProfiles';
import { assistantText } from '../../utils/assistant/languageDetector';
import BrandLogo from '../brand/BrandLogo';

export default function AssistantSwitcher({
  profiles,
  selectedId,
  onChange,
  compact = false,
}: {
  profiles: AssistantProfile[];
  selectedId: string;
  onChange: (id: string) => void;
  compact?: boolean;
}) {
  const app = useApp();
  const { darkMode } = app;
  const selected = profiles.find(profile => profile.id === selectedId) || profiles[0];
  return (
    <label className="relative block">
      <span className="sr-only">{assistantText('assistant.profile', app.aiAssistantLanguage || app.language)}</span>
      <select
        value={selectedId}
        onChange={event => onChange(event.target.value)}
        className={`w-full appearance-none rounded-lg border py-2 pl-10 pr-8 text-sm font-semibold outline-none transition focus:ring-2 focus:ring-cyan-400 ${
          compact ? 'max-w-44' : ''
        } ${darkMode ? 'border-white/10 bg-white/10 text-white' : 'border-slate-200 bg-white text-slate-900'}`}
      >
        {profiles.map(profile => (
          <option key={profile.id} value={profile.id}>{profile.name}</option>
        ))}
      </select>
      <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2">
        <BrandLogo
          variant={selected?.id === 'krishna' ? 'assistant-krishna' : 'assistant-kartik'}
          theme="auto"
          size="sm"
          showText={false}
          className="[&>span:first-child]:h-6 [&>span:first-child]:w-6 [&>span:first-child]:rounded-md [&>span:first-child]:text-[10px]"
        />
      </span>
      <ChevronDown className={`pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 ${darkMode ? 'text-slate-300' : 'text-slate-500'}`} />
    </label>
  );
}
