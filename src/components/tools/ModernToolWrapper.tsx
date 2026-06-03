import { Activity, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';
import { useApp } from '../../context/AppContext';

type ModernToolWrapperProps = {
  title: string;
  icon: string;
  children: ReactNode;
};

export default function ModernToolWrapper({ title, icon, children }: ModernToolWrapperProps) {
  const { darkMode } = useApp();

  return (
    <section
      className={`modern-tool-shell group relative overflow-hidden rounded-3xl border p-4 shadow-2xl sm:p-6 ${
        darkMode
          ? 'border-white/10 bg-slate-950/85 text-white shadow-cyan-950/20'
          : 'border-slate-200/80 bg-white/90 text-slate-950 shadow-slate-200/70'
      }`}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/80 to-transparent" />
      <div className="pointer-events-none absolute -right-20 -top-20 h-44 w-44 rounded-full bg-cyan-400/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-16 h-40 w-40 rounded-full bg-violet-500/10 blur-3xl" />

      <header className="relative mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl border text-2xl shadow-inner ${
            darkMode ? 'border-white/10 bg-white/[0.07]' : 'border-slate-200 bg-slate-50'
          }`}>
            <span className="drop-shadow-sm">{icon}</span>
          </div>
          <div className="min-w-0">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-cyan-500">
                <Sparkles className="h-3 w-3" /> Live Tool
              </span>
              <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] ${
                darkMode ? 'bg-emerald-400/10 text-emerald-300' : 'bg-emerald-50 text-emerald-700'
              }`}>
                <ShieldCheck className="h-3 w-3" /> Local-first
              </span>
            </div>
            <h2 className="text-xl font-black tracking-tight sm:text-2xl">{title}</h2>
            <p className={`mt-1 text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Enter details, review the live result, then copy or export where supported.
            </p>
          </div>
        </div>

        <div className={`grid min-w-[9rem] grid-cols-2 overflow-hidden rounded-2xl border text-center text-xs ${
          darkMode ? 'border-white/10 bg-white/[0.04]' : 'border-slate-200 bg-slate-50'
        }`}>
          <div className="border-r border-current/10 px-3 py-2">
            <Activity className="mx-auto h-4 w-4 text-cyan-500" />
            <div className="mt-1 font-bold">Instant</div>
          </div>
          <div className="px-3 py-2">
            <CheckCircle2 className="mx-auto h-4 w-4 text-emerald-500" />
            <div className="mt-1 font-bold">Real UI</div>
          </div>
        </div>
      </header>

      <div className="modern-tool-body relative">
        {children}
      </div>
    </section>
  );
}

export { ModernToolWrapper };
