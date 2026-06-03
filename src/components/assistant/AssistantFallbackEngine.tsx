import { ShieldCheck } from 'lucide-react';

export default function AssistantFallbackEngine() {
  return (
    <div className="assistant-fallback-engine">
      <ShieldCheck className="h-3.5 w-3.5" />
      <span>Fallback uses local tools, categories, route context, and safe rules.</span>
    </div>
  );
}
