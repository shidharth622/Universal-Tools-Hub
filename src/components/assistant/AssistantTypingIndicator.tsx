import { useApp } from '../../context/AppContext';

export default function AssistantTypingIndicator() {
  const { darkMode } = useApp();
  return (
    <div className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 ${darkMode ? 'bg-white/[0.08]' : 'bg-slate-100'}`} aria-label="Assistant is processing">
      {[0, 1, 2].map(index => (
        <span key={index} className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-400" style={{ animationDelay: `${index * 120}ms` }} />
      ))}
    </div>
  );
}
