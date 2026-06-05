import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Download, Loader2, Search, ShieldCheck } from 'lucide-react';
import { exportRowsAsCsv } from '../../lib/adminService';

type Tone = 'cyan' | 'emerald' | 'amber' | 'red' | 'purple' | 'slate';

const toneClasses: Record<Tone, string> = {
  cyan: 'bg-cyan-500/10 text-cyan-400 border-cyan-400/20',
  emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-400/20',
  amber: 'bg-amber-500/10 text-amber-400 border-amber-400/20',
  red: 'bg-red-500/10 text-red-400 border-red-400/20',
  purple: 'bg-purple-500/10 text-purple-400 border-purple-400/20',
  slate: 'bg-slate-500/10 text-slate-400 border-slate-400/20',
};

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        {eyebrow && <div className="mb-2 text-xs font-black uppercase tracking-[0.18em] text-cyan-400">{eyebrow}</div>}
        <h1 className="text-3xl font-black tracking-normal">{title}</h1>
        {description && <p className="mt-2 max-w-3xl text-sm text-slate-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, sub, tone = 'cyan', icon }: { label: string; value: ReactNode; sub?: string; tone?: Tone; icon?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 shadow-xl shadow-slate-950/20 backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <div className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">{label}</div>
        <div className={`rounded-xl border p-2 ${toneClasses[tone]}`}>{icon || <ShieldCheck className="h-4 w-4" />}</div>
      </div>
      <div className="mt-4 text-3xl font-black">{value}</div>
      {sub && <div className="mt-2 text-xs text-slate-500">{sub}</div>}
    </div>
  );
}

export function ChartCard({ title, rows }: { title: string; rows: Array<{ label: string; value: number; tone?: Tone }> }) {
  const max = Math.max(1, ...rows.map(row => row.value));
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 shadow-xl shadow-slate-950/20">
      <h2 className="text-lg font-black">{title}</h2>
      <div className="mt-5 space-y-4">
        {rows.map(row => (
          <div key={row.label}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-300">{row.label}</span>
              <span className="text-slate-500">{row.value}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-800">
              <div className={`h-full rounded-full ${row.tone === 'emerald' ? 'bg-emerald-400' : row.tone === 'amber' ? 'bg-amber-400' : row.tone === 'purple' ? 'bg-purple-400' : 'bg-cyan-400'}`} style={{ width: `${Math.max(4, (row.value / max) * 100)}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StatusBadge({ value }: { value?: string }) {
  const lower = String(value || 'unknown').toLowerCase();
  const tone: Tone = lower.includes('active') || lower.includes('published') || lower.includes('success') || lower.includes('resolved')
    ? 'emerald'
    : lower.includes('blocked') || lower.includes('banned') || lower.includes('suspended') || lower.includes('disabled') || lower.includes('error') || lower.includes('deleted')
      ? 'red'
      : lower.includes('pending') || lower.includes('draft')
        ? 'amber'
        : 'slate';
  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-black capitalize ${toneClasses[tone]}`}>{lower}</span>;
}

export function RoleBadge({ value }: { value?: string }) {
  const role = String(value || 'user');
  const tone: Tone = role === 'super_admin' ? 'red' : role === 'admin' ? 'purple' : 'slate';
  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-black ${toneClasses[tone]}`}>{role}</span>;
}

export function PlanBadge({ value }: { value?: string }) {
  const plan = String(value || 'free');
  const tone: Tone = plan === 'premium' || plan === 'lifetime' ? 'emerald' : plan === 'pro' ? 'cyan' : 'slate';
  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-black capitalize ${toneClasses[tone]}`}>{plan}</span>;
}

export function SearchFilterBar({
  search,
  setSearch,
  children,
}: {
  search: string;
  setSearch: (value: string) => void;
  children?: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.05] p-3 md:flex-row md:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2">
        <Search className="h-4 w-4 text-slate-500" />
        <input
          value={search}
          onChange={event => setSearch(event.target.value)}
          placeholder="Search admin data..."
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-500"
        />
      </div>
      {children}
    </div>
  );
}

export function CSVExportButton({ rows, fileName }: { rows: Array<Record<string, unknown>>; fileName: string }) {
  return (
    <button
      type="button"
      onClick={() => exportRowsAsCsv(rows, fileName)}
      className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.07] px-3 py-2 text-sm font-bold hover:bg-white/10"
    >
      <Download className="h-4 w-4" /> Export CSV
    </button>
  );
}

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-8 text-center">
      <CheckCircle2 className="mx-auto h-8 w-8 text-cyan-400" />
      <h3 className="mt-3 font-black">{title}</h3>
      {description && <p className="mt-2 text-sm text-slate-400">{description}</p>}
    </div>
  );
}

export function LoadingSkeleton({ label = 'Loading admin data...' }: { label?: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-6">
      <div className="flex items-center gap-3 text-sm font-semibold text-slate-400">
        <Loader2 className="h-4 w-4 animate-spin text-cyan-400" /> {label}
      </div>
      <div className="mt-5 grid gap-3">
        <div className="h-4 rounded bg-white/10" />
        <div className="h-4 w-2/3 rounded bg-white/10" />
        <div className="h-4 w-4/5 rounded bg-white/10" />
      </div>
    </div>
  );
}

export function FirestoreErrorState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-amber-400/25 bg-amber-500/10 p-5 text-amber-100">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 text-amber-400" />
        <div>
          <h3 className="font-black">Firestore data unavailable</h3>
          <p className="mt-1 text-sm text-amber-100/80">{message}</p>
        </div>
      </div>
    </div>
  );
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-slate-900 p-6 shadow-2xl">
        <h2 className="text-xl font-black">{title}</h2>
        <p className="mt-2 text-sm text-slate-400">{description}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-xl border border-white/10 px-4 py-2 text-sm font-bold">Cancel</button>
          <button type="button" onClick={onConfirm} className="rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white">{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

export function DataTable({
  columns,
  rows,
  getRowKey,
}: {
  columns: Array<{ key: string; header: string; render?: (row: Record<string, unknown>) => ReactNode }>;
  rows: Array<Record<string, unknown>>;
  getRowKey?: (row: Record<string, unknown>) => string;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-white/[0.06] text-left text-xs uppercase tracking-[0.12em] text-slate-400">
            <tr>
              {columns.map(column => <th key={column.key} className="px-4 py-3 font-black">{column.header}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={getRowKey?.(row) || String(row.id || index)} className="border-t border-white/10">
                {columns.map(column => (
                  <td key={column.key} className="px-4 py-3 align-top">
                    {column.render ? column.render(row) : String(row[column.key] ?? '-')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
