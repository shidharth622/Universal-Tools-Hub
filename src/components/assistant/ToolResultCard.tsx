import { useState } from 'react';
import { Copy, Download, ExternalLink, FileSpreadsheet, RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { downloadBlobNow } from '../../utils/download';
import { assistantText, localizedResultLabel } from '../../utils/assistant/languageDetector';
import type { AssistantToolResult } from '../../utils/assistant/types';

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'assistant-result';
}

export default function ToolResultCard({
  result,
  onRunAgain,
}: {
  result: AssistantToolResult;
  onRunAgain?: (message: string) => void;
}) {
  const app = useApp();
  const { darkMode, navigateToTool } = app;
  const [status, setStatus] = useState('');
  const language = result.language || app.aiAssistantLanguage || app.language;
  const fullText = [
    `${assistantText('assistant.generatedAt', language)}: ${app.formatDate(result.generatedAt || new Date())} ${app.formatTime(result.generatedAt || new Date())}`,
    `${assistantText('assistant.currency', language)}: ${result.currency || app.aiAssistantCurrency || app.currency}`,
    `${assistantText('assistant.locale', language)}: ${result.locale || app.locale}`,
    '',
    result.text,
  ].join('\n');
  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setStatus(assistantText('assistant.copied', language));
    } catch {
      setStatus(assistantText('assistant.copyFailed', language));
    }
    window.setTimeout(() => setStatus(''), 1600);
  };
  const download = (content: string, ext = 'txt') => {
    try {
      downloadBlobNow(new Blob([content], { type: ext === 'csv' ? 'text/csv;charset=utf-8' : 'text/plain;charset=utf-8' }), `${slugify(result.toolName)}.${ext}`);
      setStatus(assistantText('assistant.downloaded', language));
    } catch {
      setStatus(assistantText('assistant.downloadFailed', language));
    }
    window.setTimeout(() => setStatus(''), 1600);
  };

  return (
    <div className={`mt-3 rounded-lg border p-4 shadow-sm ${darkMode ? 'border-white/10 bg-slate-950/70' : 'border-slate-200 bg-white'}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h4 className={`text-sm font-black ${darkMode ? 'text-white' : 'text-slate-950'}`}>{result.title}</h4>
            <span className="rounded-full bg-cyan-500/15 px-2 py-0.5 text-[11px] font-bold text-cyan-500">{assistantText('assistant.usedTool', language)}</span>
            {!result.success && <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-500">{assistantText('assistant.needsAttention', language)}</span>}
          </div>
          <p className={`mt-1 text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{result.toolName}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => copy(fullText)} className="inline-flex items-center gap-1 rounded-md bg-cyan-600 px-2.5 py-1.5 text-xs font-semibold text-white">
            <Copy className="h-3.5 w-3.5" /> {assistantText('assistant.copyResult', language)}
          </button>
          <button type="button" onClick={() => download(fullText)} className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold ${darkMode ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-700'}`}>
            <Download className="h-3.5 w-3.5" /> TXT
          </button>
          {result.csv && (
            <button type="button" onClick={() => download(result.csv || '', 'csv')} className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold ${darkMode ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-700'}`}>
              <FileSpreadsheet className="h-3.5 w-3.5" /> CSV
            </button>
          )}
        </div>
      </div>

      <div className={`mt-3 rounded-md p-3 text-sm font-semibold ${darkMode ? 'bg-white/[0.06] text-cyan-100' : 'bg-cyan-50 text-cyan-950'}`}>
        {result.mainResult}
      </div>

      <div className={`mt-3 text-xs ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
        <span className="font-semibold">{assistantText('assistant.inputs', language)}:</span> {result.inputSummary || assistantText('assistant.userRequest', language)}
      </div>

      {result.breakdown.length > 0 && (
        <dl className="mt-3 grid gap-2">
          {result.breakdown.slice(0, 8).map(item => (
            <div key={`${item.label}-${item.value.slice(0, 20)}`} className={`rounded-md p-2 ${darkMode ? 'bg-white/[0.04]' : 'bg-slate-50'}`}>
              <dt className={`text-[11px] font-bold uppercase ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>{localizedResultLabel(item.label, language)}</dt>
              <dd className={`mt-1 whitespace-pre-wrap break-words text-xs ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>{item.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {result.warnings.length > 0 && (
        <div className={`mt-3 rounded-md border p-2 text-xs ${darkMode ? 'border-amber-400/20 bg-amber-400/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-800'}`}>
          {result.warnings.join(' ')}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => navigateToTool(result.toolId)} className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-semibold ${darkMode ? 'border-white/10 text-slate-200' : 'border-slate-200 text-slate-700'}`}>
          <ExternalLink className="h-3.5 w-3.5" /> {assistantText('assistant.openTool', language)}
        </button>
        {onRunAgain && (
          <button type="button" onClick={() => onRunAgain(result.inputSummary)} className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-semibold ${darkMode ? 'border-white/10 text-slate-200' : 'border-slate-200 text-slate-700'}`}>
            <RefreshCw className="h-3.5 w-3.5" /> {assistantText('assistant.runAgain', language)}
          </button>
        )}
        {status && <span className="text-xs font-semibold text-cyan-500">{status}</span>}
      </div>
    </div>
  );
}
