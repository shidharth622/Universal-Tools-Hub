import { AlertTriangle, Bot, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { AssistantMessage } from '../../utils/assistant/types';
import ToolResultCard from './ToolResultCard';

export default function AssistantMessageBubble({
  message,
  onRunAgain,
}: {
  message: AssistantMessage;
  onRunAgain?: (message: string) => void;
}) {
  const app = useApp();
  const { darkMode } = app;
  const isUser = message.type === 'user';
  const isWarning = message.type === 'warning' || message.type === 'error';
  const results = message.toolResults || (message.toolResult ? [message.toolResult] : []);
  return (
    <div className={`flex gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${isWarning ? 'bg-amber-500 text-white' : 'bg-gradient-to-br from-cyan-500 to-blue-600 text-white'}`}>
          {isWarning ? <AlertTriangle className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
        </div>
      )}
      <div className={`max-w-[86%] ${results.length ? 'w-full' : ''}`}>
        <div
          className={`rounded-lg px-3 py-2 text-sm leading-relaxed ${
            isUser
              ? 'bg-cyan-600 text-white'
              : isWarning
                ? darkMode ? 'bg-amber-500/15 text-amber-100' : 'bg-amber-50 text-amber-900'
                : message.type === 'system-note'
                  ? darkMode ? 'bg-white/[0.06] text-slate-200' : 'bg-slate-100 text-slate-700'
                  : darkMode ? 'bg-white/[0.08] text-slate-100' : 'bg-white text-slate-800 shadow-sm border border-slate-200'
          }`}
        >
          <p className="whitespace-pre-wrap break-words">{message.text}</p>
        </div>
        {results.map(result => <ToolResultCard key={result.id} result={result} onRunAgain={onRunAgain} />)}
        <div className={`mt-1 text-[10px] ${isUser ? 'text-right' : 'text-left'} ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
          {app.formatTime(message.createdAt)}
        </div>
      </div>
      {isUser && (
        <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-white">
          <User className="h-4 w-4" />
        </div>
      )}
    </div>
  );
}
