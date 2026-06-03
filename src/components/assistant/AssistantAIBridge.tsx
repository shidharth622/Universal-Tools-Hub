import { Cpu, ShieldCheck, Sparkles } from 'lucide-react';
import { assistantAIConfig } from '../../config/assistantAIConfig';

export default function AssistantAIBridge({
  backendConfigured,
  aiAvailable,
  loading,
  error,
}: {
  backendConfigured: boolean;
  aiAvailable: boolean;
  loading: boolean;
  error?: string | null;
}) {
  const Icon = aiAvailable ? Sparkles : ShieldCheck;
  const label = aiAvailable
    ? loading
      ? 'AI refining suggestions'
      : 'AI suggestions enabled'
    : backendConfigured && assistantAIConfig.enabled
      ? 'AI fallback active'
      : 'Local website-data suggestions';

  return (
    <div className="assistant-ai-bridge">
      <Icon className="h-3.5 w-3.5" />
      <span>{error ? 'Local fallback active' : label}</span>
      <Cpu className="ml-auto h-3.5 w-3.5 opacity-60" />
    </div>
  );
}
