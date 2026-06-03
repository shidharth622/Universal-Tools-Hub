import { Copy, Download, RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';
import { useApp } from '../../context/AppContext';

type ResultPreviewCardProps = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  status?: 'ready' | 'empty' | 'warning' | 'error';
  onCopy?: () => void;
  onDownload?: () => void;
  onReset?: () => void;
};

export default function ResultPreviewCard({
  title,
  subtitle,
  children,
  status = 'ready',
  onCopy,
  onDownload,
  onReset,
}: ResultPreviewCardProps) {
  const { darkMode } = useApp();
  const tone = {
    ready: 'text-emerald-500 bg-emerald-500/10',
    empty: 'text-slate-500 bg-slate-500/10',
    warning: 'text-amber-500 bg-amber-500/10',
    error: 'text-red-500 bg-red-500/10',
  }[status];

  return (
    <section className={`relative overflow-hidden rounded-3xl border p-4 ${
      darkMode ? 'border-white/10 bg-slate-950/70 text-white' : 'border-slate-200 bg-white text-slate-950'
    }`}>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/80 to-transparent" />
      <header className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className={`mb-2 inline-flex rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.16em] ${tone}`}>
            {status}
          </div>
          <h3 className="text-lg font-black">{title}</h3>
          {subtitle && <p className={`mt-1 text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{subtitle}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          {onCopy && (
            <button type="button" onClick={onCopy} className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-3 py-2 text-xs font-bold text-white hover:bg-cyan-500">
              <Copy className="h-3.5 w-3.5" /> Copy
            </button>
          )}
          {onDownload && (
            <button type="button" onClick={onDownload} className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold ${
              darkMode ? 'bg-white/10 text-white hover:bg-white/15' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}>
              <Download className="h-3.5 w-3.5" /> Export
            </button>
          )}
          {onReset && (
            <button type="button" onClick={onReset} className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold ${
              darkMode ? 'bg-white/10 text-white hover:bg-white/15' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}>
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          )}
        </div>
      </header>
      <div className={`rounded-2xl border p-4 ${darkMode ? 'border-white/10 bg-white/[0.04]' : 'border-slate-100 bg-slate-50'}`}>
        {children}
      </div>
    </section>
  );
}
