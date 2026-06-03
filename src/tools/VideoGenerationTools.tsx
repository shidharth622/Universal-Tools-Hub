import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ArrowRight, CheckCircle2, Copy, Download, FileText, Printer, RotateCcw, Save, Sparkles, Video } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  videoEditingApiNotice,
  videoGenerationApiNotice,
  videoPromptOnlyNotice,
  type VideoField,
  type VideoToolSpec,
} from '../data/videoGenerationData';
import {
  buildChecklistItems,
  buildVideoResult,
  getVideoApiStatus,
  getVideoGenerationSpec,
  resultToHtml,
  resultToText,
  slugifyVideoText,
  tableToCsv,
  validateVideoTool,
  type VideoTableResult,
  type VideoToolValues,
} from '../utils/videoGeneration';
import { downloadBlobNow } from '../utils/download';
import { aiProviderLabel, generateAIResult } from '../utils/ai';
import { getToolAiConfig } from '../config/toolAiRegistry';

function downloadText(filename: string, content: string, type = 'text/plain;charset=utf-8') {
  downloadBlobNow(new Blob([content], { type }), filename);
}

async function copyText(content: string) {
  await navigator.clipboard.writeText(content);
}

function storageGet<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch {
    return fallback;
  }
}

function storageSet(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

function storageRemove(key: string) {
  localStorage.removeItem(key);
}

function formHasContent(spec: VideoToolSpec, values: VideoToolValues) {
  if (['aspect', 'size', 'bitrate', 'compression', 'checklist', 'calendar', 'srt'].includes(spec.mode)) return true;
  return spec.requiredFields.every(field => values[field]?.trim());
}

function ToolInput({ spec, field, value, onChange }: { spec: VideoToolSpec; field: VideoField; value: string; onChange: (value: string) => void }) {
  const { darkMode } = useApp();
  const id = `${spec.id}-${field.name}`;
  const common = `w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-violet-500 ${
    darkMode ? 'border-white/10 bg-gray-950 text-white placeholder-gray-500' : 'border-slate-200 bg-white text-slate-950 placeholder-slate-400'
  }`;
  return (
    <label htmlFor={id} className={field.type === 'textarea' ? 'sm:col-span-2' : ''}>
      <span className={`mb-1 block text-sm font-semibold ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>
        {field.label}{field.required ? ' *' : ''}
      </span>
      {field.type === 'textarea' ? (
        <textarea
          id={id}
          value={value || ''}
          onChange={event => onChange(event.target.value)}
          placeholder={field.placeholder}
          className={`${common} min-h-[112px] resize-y`}
        />
      ) : field.type === 'select' ? (
        <select id={id} value={value || field.options?.[0] || ''} onChange={event => onChange(event.target.value)} className={common}>
          {(field.options || []).map(option => <option key={option} value={option}>{option}</option>)}
        </select>
      ) : (
        <input
          id={id}
          type={field.type === 'number' ? 'number' : 'text'}
          value={value || ''}
          onChange={event => onChange(event.target.value)}
          placeholder={field.placeholder}
          min={field.type === 'number' ? '0' : undefined}
          className={common}
        />
      )}
    </label>
  );
}

function Badge({ children, tone = 'violet' }: { children: ReactNode; tone?: 'violet' | 'green' | 'amber' | 'slate' }) {
  const { darkMode } = useApp();
  const styles = {
    violet: darkMode ? 'border-violet-300/20 bg-violet-300/10 text-violet-100' : 'border-violet-200 bg-violet-50 text-violet-700',
    green: darkMode ? 'border-emerald-300/20 bg-emerald-300/10 text-emerald-100' : 'border-emerald-200 bg-emerald-50 text-emerald-700',
    amber: darkMode ? 'border-amber-300/25 bg-amber-300/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-800',
    slate: darkMode ? 'border-white/10 bg-gray-950 text-slate-300' : 'border-slate-200 bg-slate-100 text-slate-600',
  };
  return <span className={`rounded-md border px-2 py-1 text-xs font-bold ${styles[tone]}`}>{children}</span>;
}

function ActionButton({ children, onClick, variant = 'secondary', disabled = false }: { children: ReactNode; onClick: () => void; variant?: 'primary' | 'secondary'; disabled?: boolean }) {
  const { darkMode } = useApp();
  const className = variant === 'primary'
    ? 'inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-cyan-600 px-3 py-2 text-sm font-bold text-white hover:from-violet-500 hover:to-cyan-500'
    : `inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-bold ${
      darkMode ? 'bg-gray-950 text-slate-200 hover:bg-gray-800' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
    }`;
  return <button type="button" onClick={onClick} disabled={disabled} className={`${className} disabled:cursor-not-allowed disabled:opacity-60`}>{children}</button>;
}

function ApiRequiredNotice({ spec }: { spec: VideoToolSpec }) {
  const { darkMode } = useApp();
  const isApi = Boolean(spec.requiresApi);
  const editingLike = /edit|caption|render|compression|image-to-video/i.test(spec.id);
  const message = spec.apiNote || (isApi ? (editingLike ? videoEditingApiNotice : videoGenerationApiNotice) : videoPromptOnlyNotice);
  const status = getVideoApiStatus(spec);
  return (
    <div className={`rounded-lg border p-3 text-sm ${
      isApi
        ? darkMode ? 'border-amber-400/30 bg-amber-400/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-900'
        : darkMode ? 'border-violet-300/20 bg-violet-300/10 text-violet-100' : 'border-violet-200 bg-violet-50 text-violet-900'
    }`}>
      <div className="font-semibold">{message}</div>
      <div className={`mt-1 text-xs ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{status}</div>
    </div>
  );
}

function EditableTable({
  table,
  editable,
  onCellChange,
  onCopyRow,
}: {
  table: VideoTableResult;
  editable: boolean;
  onCellChange: (rowIndex: number, cellIndex: number, value: string) => void;
  onCopyRow: (row: string[]) => void;
}) {
  const { darkMode } = useApp();
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead className={darkMode ? 'text-slate-300' : 'text-slate-600'}>
          <tr>
            {table.headers.map(header => <th key={header} className="px-3 py-2">{header}</th>)}
            <th className="px-3 py-2">Action</th>
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, rowIndex) => (
            <tr key={`${rowIndex}-${row.join('|')}`} className={darkMode ? 'border-t border-white/10' : 'border-t border-slate-200'}>
              {row.map((cell, cellIndex) => (
                <td key={`${rowIndex}-${cellIndex}`} className="min-w-[150px] px-3 py-3 align-top">
                  {editable ? (
                    <textarea
                      value={cell}
                      onChange={event => onCellChange(rowIndex, cellIndex, event.target.value)}
                      className={`min-h-[74px] w-full rounded-md border p-2 text-xs leading-5 ${darkMode ? 'border-white/10 bg-gray-950 text-slate-100' : 'border-slate-200 bg-slate-50 text-slate-800'}`}
                    />
                  ) : (
                    <span className={darkMode ? 'text-slate-300' : 'text-slate-700'}>{cell}</span>
                  )}
                </td>
              ))}
              <td className="px-3 py-3 align-top">
                <button type="button" onClick={() => onCopyRow(row)} className="rounded-md bg-violet-600 px-3 py-2 text-xs font-bold text-white">Copy</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ChecklistPreview({
  items,
  checked,
  onToggle,
}: {
  items: string[];
  checked: string[];
  onToggle: (item: string) => void;
}) {
  const { darkMode } = useApp();
  const progress = items.length ? Math.round((checked.length / items.length) * 100) : 0;
  return (
    <div>
      <div className={`mb-4 rounded-lg border p-3 ${darkMode ? 'border-white/10 bg-gray-950/70' : 'border-slate-200 bg-slate-50'}`}>
        <div className="mb-2 flex items-center justify-between gap-3">
          <span className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>Progress</span>
          <span className={`text-sm font-black ${darkMode ? 'text-violet-200' : 'text-violet-700'}`}>{progress}%</span>
        </div>
        <div className={`h-2 overflow-hidden rounded-full ${darkMode ? 'bg-gray-800' : 'bg-slate-200'}`}>
          <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-500" style={{ width: `${progress}%` }} />
        </div>
        <p className={`mt-2 text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Saved in this browser only.</p>
      </div>
      <div className="space-y-2">
        {items.map(item => (
          <label key={item} className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm ${darkMode ? 'border-white/10 bg-gray-950/50 text-slate-200' : 'border-slate-200 bg-slate-50 text-slate-700'}`}>
            <input type="checkbox" checked={checked.includes(item)} onChange={() => onToggle(item)} className="mt-1 h-4 w-4 accent-violet-600" />
            <span>{item}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

function VideoPreviewCard({
  spec,
  result,
  empty,
  errors,
  message,
  activeTable,
  checkedItems,
  onCellChange,
  onToggleCheck,
  onCopyRow,
  onCopyResult,
  onCopyNegative,
  onDownloadTxt,
  onDownloadCsv,
  onDownloadHtml,
  onDownloadSrt,
  onPrint,
  onSave,
  onReset,
  onGenerateAI,
  aiBusy,
  aiProvider,
}: {
  spec: VideoToolSpec;
  result: ReturnType<typeof buildVideoResult>;
  empty: boolean;
  errors: string[];
  message: string;
  activeTable?: VideoTableResult;
  checkedItems: string[];
  onCellChange: (rowIndex: number, cellIndex: number, value: string) => void;
  onToggleCheck: (item: string) => void;
  onCopyRow: (row: string[]) => void;
  onCopyResult: () => void;
  onCopyNegative: () => void;
  onDownloadTxt: () => void;
  onDownloadCsv: () => void;
  onDownloadHtml: () => void;
  onDownloadSrt: () => void;
  onPrint: () => void;
  onSave: () => void;
  onReset: () => void;
  onGenerateAI: () => void;
  aiBusy: boolean;
  aiProvider: string;
}) {
  const { darkMode } = useApp();
  const hasTable = Boolean(activeTable);
  const isChecklist = spec.mode === 'checklist';
  const supportsCsv = Boolean(activeTable && ['storyboard', 'shotlist', 'ideas', 'calendar', 'hooks', 'titles'].includes(spec.mode));
  const supportsHtml = ['script', 'storyboard', 'shotlist', 'calendar', 'checklist', 'hooks', 'ideas', 'titles', 'description'].includes(spec.mode);
  const supportsPrint = ['script', 'storyboard', 'shotlist', 'calendar', 'checklist'].includes(spec.mode);
  const supportsSave = ['checklist', 'calendar'].includes(spec.mode);
  const editable = ['storyboard', 'shotlist'].includes(spec.mode);

  return (
    <aside className={`rounded-lg border p-4 lg:sticky lg:top-24 lg:self-start ${
      darkMode ? 'border-white/10 bg-white/[0.055]' : 'border-slate-200 bg-white'
    }`}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-black uppercase text-violet-500">
            <Video className="h-4 w-4" /> Live preview
          </div>
          <h2 className={`mt-1 text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>{result.primaryLabel || spec.name}</h2>
        </div>
        <Badge tone={spec.requiresApi ? 'amber' : 'green'}>{spec.requiresApi ? 'API-ready' : 'Local'}</Badge>
      </div>

      {empty ? (
        <div className={`rounded-lg border border-dashed p-6 text-center text-sm ${darkMode ? 'border-white/10 text-slate-400' : 'border-slate-300 text-slate-500'}`}>
          Enter video details to generate your result.
        </div>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap gap-2">
            {result.badges.slice(0, 7).map(badge => <Badge key={badge}>{badge}</Badge>)}
          </div>

          {isChecklist && result.list ? (
            <ChecklistPreview items={result.list} checked={checkedItems} onToggle={onToggleCheck} />
          ) : hasTable && activeTable ? (
            <EditableTable table={activeTable} editable={editable} onCellChange={onCellChange} onCopyRow={onCopyRow} />
          ) : (
            <textarea
              value={result.srt || result.primaryText}
              readOnly
              aria-label={`${spec.name} preview`}
              className={`min-h-[270px] w-full rounded-lg border p-3 text-sm leading-6 outline-none ${
                darkMode ? 'border-white/10 bg-gray-950 text-slate-100' : 'border-slate-200 bg-slate-50 text-slate-800'
              }`}
            />
          )}

          {result.negativePrompt && (
            <div className={`mt-4 rounded-lg border p-3 ${darkMode ? 'border-red-300/20 bg-red-400/10' : 'border-red-100 bg-red-50'}`}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <h3 className={`text-sm font-bold ${darkMode ? 'text-red-100' : 'text-red-700'}`}>Negative prompt</h3>
                <button type="button" onClick={onCopyNegative} className={`rounded-md px-2 py-1 text-xs font-bold ${darkMode ? 'bg-gray-950 text-slate-200' : 'bg-white text-slate-700'}`}>
                  Copy
                </button>
              </div>
              <p className={`text-sm leading-6 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>{result.negativePrompt}</p>
            </div>
          )}

          {result.sections.map(section => (
            <div key={section.label} className={`mt-4 rounded-lg border p-3 ${darkMode ? 'border-white/10 bg-gray-950/70' : 'border-slate-200 bg-slate-50'}`}>
              <h3 className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{section.label}</h3>
              <p className={`mt-1 whitespace-pre-line text-sm leading-6 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>{section.text}</p>
            </div>
          ))}
        </>
      )}

      {errors.length > 0 && (
        <div className={`mt-4 rounded-lg border p-3 text-sm ${darkMode ? 'border-red-400/30 bg-red-400/10 text-red-100' : 'border-red-200 bg-red-50 text-red-700'}`}>
          {errors.slice(0, 5).map(error => <div key={error}>{error}</div>)}
        </div>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2">
        <ActionButton onClick={onGenerateAI} variant="primary" disabled={aiBusy}>
          <Sparkles className="h-4 w-4" />{aiBusy ? 'Generating...' : 'Generate with AI'}
        </ActionButton>
        {aiProvider && <div className={`flex items-center justify-center rounded-lg px-3 py-2 text-center text-xs font-bold ${darkMode ? 'bg-violet-400/10 text-violet-100' : 'bg-violet-50 text-violet-700'}`}>{aiProvider}</div>}
        <ActionButton onClick={onCopyResult} variant="primary"><Copy className="h-4 w-4" />Copy result</ActionButton>
        <ActionButton onClick={onDownloadTxt}><Download className="h-4 w-4" />TXT</ActionButton>
        {result.negativePrompt && <ActionButton onClick={onCopyNegative}><Copy className="h-4 w-4" />Negative</ActionButton>}
        {supportsCsv && <ActionButton onClick={onDownloadCsv}><FileText className="h-4 w-4" />CSV</ActionButton>}
        {supportsHtml && <ActionButton onClick={onDownloadHtml}><FileText className="h-4 w-4" />HTML</ActionButton>}
        {spec.mode === 'srt' && <ActionButton onClick={onDownloadSrt}><Download className="h-4 w-4" />SRT</ActionButton>}
        {supportsPrint && <ActionButton onClick={onPrint}><Printer className="h-4 w-4" />Print</ActionButton>}
        {supportsSave && <ActionButton onClick={onSave}><Save className="h-4 w-4" />Save</ActionButton>}
        <ActionButton onClick={onReset}><RotateCcw className="h-4 w-4" />Reset</ActionButton>
      </div>
      {message && <p className={`mt-3 text-sm font-semibold ${darkMode ? 'text-violet-200' : 'text-violet-700'}`}>{message}</p>}
    </aside>
  );
}

function InfoBlocks({ spec, notes }: { spec: VideoToolSpec; notes: string[] }) {
  const { darkMode } = useApp();
  const blocks = [
    { title: 'How to use', items: ['Enter the video details in the form.', 'Review the live preview, table, checklist, or SRT output.', 'Copy, download, export CSV/HTML/SRT, print, or save browser-only drafts where available.'] },
    { title: 'Video tips', items: notes.length ? notes.slice(0, 4) : ['Keep one main action per shot.', 'Use clear safe areas for captions.', 'Review platform policy and copyright rules.'] },
    { title: 'Backend-ready notes', items: [spec.requiresApi ? 'Real video processing needs a backend endpoint and provider integration.' : 'This tool works locally without a video API.', 'Keep provider API keys on the server, not in VITE frontend variables.', 'Saved drafts use localStorage only and never store private video files.'] },
  ];
  return (
    <div className="mt-6 grid gap-4 md:grid-cols-3">
      {blocks.map(block => (
        <section key={block.title} className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-white/[0.055]' : 'border-slate-200 bg-white'}`}>
          <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>{block.title}</h2>
          <ul className={`mt-3 space-y-2 text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
            {block.items.map(item => <li key={item} className="flex gap-2"><span className="text-violet-500">-</span><span>{item}</span></li>)}
          </ul>
        </section>
      ))}
    </div>
  );
}

function VideoToolBody({ spec }: { spec: VideoToolSpec }) {
  const { darkMode, language, premiumActive, superAdminTestBypassActive } = useApp();
  const aiConfig = getToolAiConfig({
    id: spec.id,
    slug: spec.id,
    name: spec.name,
    description: spec.description,
    category: 'video-generation-editing-tools',
    categorySlug: 'video-generation-editing-tools',
    icon: spec.icon,
    tags: spec.tags,
    component: 'VideoGenerationTool',
    requiresApi: spec.requiresApi,
  });
  const draftKey = `video_tool_draft_${spec.id}`;
  const checklistKey = `video_tool_checklist_${spec.id}`;
  const initialValues = useMemo(() => (spec.mode === 'calendar' ? storageGet<VideoToolValues>(draftKey, spec.initialValues) : spec.initialValues), [draftKey, spec]);
  const [values, setValues] = useState<VideoToolValues>(initialValues);
  const [message, setMessage] = useState('');
  const [aiText, setAiText] = useState('');
  const [aiProvider, setAiProvider] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const result = useMemo(() => buildVideoResult(spec, values), [spec, values]);
  const displayResult = useMemo<ReturnType<typeof buildVideoResult>>(() => {
    if (!aiText) return result;
    return {
      ...result,
      primaryLabel: `${spec.name} - AI result`,
      primaryText: aiText,
      negativePrompt: '',
      badges: [aiProvider || 'Backend AI', ...result.badges].filter(Boolean),
      notes: ['Generated by the configured backend AI provider.', ...result.notes],
      sections: [],
      table: undefined,
      list: undefined,
      srt: '',
    };
  }, [aiProvider, aiText, result, spec.name]);
  const errors = useMemo(() => validateVideoTool(spec, values), [spec, values]);
  const empty = !formHasContent(spec, values);
  const checklistItems = useMemo(() => buildChecklistItems(spec, values), [spec, values]);
  const [checkedItems, setCheckedItems] = useState<string[]>(() => storageGet<string[]>(checklistKey, []));
  const [tableRows, setTableRows] = useState<string[][]>(result.table?.rows || []);

  useEffect(() => {
    setValues(spec.mode === 'calendar' ? storageGet<VideoToolValues>(draftKey, spec.initialValues) : spec.initialValues);
    setCheckedItems(storageGet<string[]>(checklistKey, []));
    setMessage('');
    setAiText('');
    setAiProvider('');
  }, [checklistKey, draftKey, spec]);

  useEffect(() => {
    if (result.table) setTableRows(result.table.rows);
  }, [result.table]);

  useEffect(() => {
    if (spec.mode === 'checklist') {
      setCheckedItems(current => current.filter(item => checklistItems.includes(item)));
    }
  }, [checklistItems, spec.mode]);

  const activeTable = !aiText && result.table ? { ...result.table, rows: tableRows } : undefined;

  const update = (name: string, value: string) => {
    setValues(current => ({ ...current, [name]: value }));
    setMessage('');
    setAiText('');
    setAiProvider('');
  };

  const guard = () => {
    if (errors.length > 0 || empty) {
      setMessage(errors[0] || 'Enter video details to generate your result.');
      return false;
    }
    return true;
  };

  const outputText = () => resultToText(displayResult, activeTable, !aiText && spec.mode === 'checklist' ? checkedItems : undefined);
  const outputHtml = () => resultToHtml(displayResult, activeTable, !aiText && spec.mode === 'checklist' ? checkedItems : undefined);

  const copyResult = async () => {
    if (!guard()) return;
    try {
      await copyText(outputText());
      setMessage('Result copied.');
    } catch {
      setMessage('Copy failed. Select the preview text and copy manually.');
    }
  };
  const copyNegative = async () => {
    if (!result.negativePrompt) {
      setMessage('No negative prompt is needed for this result.');
      return;
    }
    try {
      await copyText(result.negativePrompt);
      setMessage('Negative prompt copied.');
    } catch {
      setMessage('Copy failed. Select the negative prompt and copy manually.');
    }
  };
  const copyRow = async (row: string[]) => {
    try {
      await copyText(row.join(' | '));
      setMessage('Row copied.');
    } catch {
      setMessage('Copy failed.');
    }
  };
  const downloadTxt = () => {
    if (!guard()) return;
    try {
      downloadText(`${slugifyVideoText(spec.name)}.txt`, outputText());
      setMessage('TXT downloaded.');
    } catch {
      setMessage('Download failed. Copy the result manually.');
    }
  };
  const downloadCsv = () => {
    if (!activeTable || !guard()) return;
    try {
      downloadText(`${slugifyVideoText(spec.name)}.csv`, tableToCsv(activeTable), 'text/csv;charset=utf-8');
      setMessage('CSV downloaded.');
    } catch {
      setMessage('CSV download failed.');
    }
  };
  const downloadHtml = () => {
    if (!guard()) return;
    try {
      downloadText(`${slugifyVideoText(spec.name)}.html`, outputHtml(), 'text/html;charset=utf-8');
      setMessage('HTML downloaded.');
    } catch {
      setMessage('HTML download failed.');
    }
  };
  const downloadSrt = () => {
    if (!guard()) return;
    try {
      downloadText(`${slugifyVideoText(spec.name)}.srt`, displayResult.srt || displayResult.primaryText, 'application/x-subrip;charset=utf-8');
      setMessage('SRT downloaded.');
    } catch {
      setMessage('SRT download failed.');
    }
  };
  const printResult = () => {
    if (!guard()) return;
    const win = window.open('', '_blank');
    if (!win) {
      setMessage('Print popup blocked. Download HTML instead.');
      return;
    }
    win.document.write(outputHtml());
    win.document.close();
    win.focus();
    win.print();
    setMessage('Print dialog opened.');
  };
  const saveDraft = () => {
    try {
      if (spec.mode === 'checklist') storageSet(checklistKey, checkedItems);
      if (spec.mode === 'calendar') storageSet(draftKey, values);
      setMessage('Saved in this browser only.');
    } catch {
      setMessage('Browser storage is unavailable.');
    }
  };
  const reset = () => {
    setValues(spec.initialValues);
    setCheckedItems([]);
    setTableRows(result.table?.rows || []);
    setAiText('');
    setAiProvider('');
    try {
      storageRemove(checklistKey);
      if (spec.mode === 'calendar') storageRemove(draftKey);
    } catch {
      // Browser storage may be unavailable; the in-memory reset still works.
    }
    setMessage('Form reset.');
  };
  const changeCell = (rowIndex: number, cellIndex: number, value: string) => {
    setTableRows(current => current.map((row, r) => r === rowIndex ? row.map((cell, c) => c === cellIndex ? value : cell) : row));
    setMessage('');
  };
  const toggleCheck = (item: string) => {
    setCheckedItems(current => current.includes(item) ? current.filter(value => value !== item) : [...current, item]);
    setMessage('');
  };
  const generateWithAI = async () => {
    if (!guard() || aiBusy) return;
    setAiBusy(true);
    setMessage('Generating with backend AI...');
    try {
      const res = await generateAIResult({
        backendRoute: aiConfig?.backendRoute,
        toolId: spec.id,
        toolSlug: spec.id,
        toolName: spec.name,
        category: 'video-generation-editing-tools',
        tags: spec.tags || [],
        intent: spec.requiresApi ? 'video-generation-api-workflow' : `video-${spec.mode}-generator`,
        userInput: JSON.stringify({ tool: spec.name, description: spec.description, mode: spec.mode, values }),
        sourceText: outputText(),
        outputFormat: 'Return one complete video tool result. Depending on the tool, include a detailed video prompt, scene plan, script, storyboard, shot list, captions/SRT text, SEO copy, negative prompt, settings, and next steps. Text only; do not claim an actual video file was rendered.',
        language,
        aiCapability: aiConfig?.aiCapability,
        userRole: superAdminTestBypassActive ? 'super_admin' : premiumActive ? 'premium' : 'free',
      });
      setAiProvider(aiProviderLabel(res.provider, res.model));
      if (res.configured === false) {
        setMessage(res.warning || res.text || 'Backend AI is not configured.');
        return;
      }
      setAiText(res.text);
      setMessage(`AI result generated by ${aiProviderLabel(res.provider, res.model)}.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'AI endpoint tak request nahi pahunchi.');
    } finally {
      setAiBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-5">
        <div className={`mb-2 inline-flex items-center gap-2 rounded-lg px-3 py-1 text-xs font-black uppercase ${darkMode ? 'bg-violet-400/15 text-violet-100' : 'bg-violet-50 text-violet-700'}`}>
          <Sparkles className="h-4 w-4" /> Video Generation & Editing Tools
        </div>
        <p className={`max-w-3xl text-sm leading-6 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{spec.description}</p>
      </div>

      <div className="mb-5">
        <ApiRequiredNotice spec={spec} />
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(420px,0.96fr)]">
        <section className={`rounded-lg border p-4 sm:p-5 ${darkMode ? 'border-white/10 bg-white/[0.055]' : 'border-slate-200 bg-white'}`}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>Tool inputs</h2>
            <span className={`text-xs font-semibold ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{spec.estimatedTime}</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {spec.fields.map(field => (
              <ToolInput key={field.name} spec={spec} field={field} value={values[field.name] || ''} onChange={value => update(field.name, value)} />
            ))}
          </div>
          {spec.mode === 'calendar' && <p className={`mt-3 text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Calendar drafts are saved in this browser only when you press Save.</p>}
        </section>

        <VideoPreviewCard
          spec={spec}
          result={displayResult}
          empty={empty}
          errors={errors}
          message={message}
          activeTable={activeTable}
          checkedItems={checkedItems}
          onCellChange={changeCell}
          onToggleCheck={toggleCheck}
          onCopyRow={copyRow}
          onCopyResult={copyResult}
          onCopyNegative={copyNegative}
          onDownloadTxt={downloadTxt}
          onDownloadCsv={downloadCsv}
          onDownloadHtml={downloadHtml}
          onDownloadSrt={downloadSrt}
          onPrint={printResult}
          onSave={saveDraft}
          onReset={reset}
          onGenerateAI={generateWithAI}
          aiBusy={aiBusy}
          aiProvider={aiProvider}
        />
      </div>

      <InfoBlocks spec={spec} notes={displayResult.notes} />
    </div>
  );
}

export function VideoGenerationTool() {
  const { activeToolId, darkMode, navigateToTool } = useApp();
  const spec = getVideoGenerationSpec(activeToolId) || getVideoGenerationSpec('ai-video-prompt-generator');

  if (!spec) return null;

  return (
    <div>
      <VideoToolBody spec={spec} />
      {spec.id !== 'ai-video-prompt-generator' && (
        <div className="mx-auto max-w-7xl px-4 pb-6">
          <button
            type="button"
            onClick={() => navigateToTool('ai-video-prompt-generator')}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-bold ${
              darkMode ? 'border-white/10 bg-white/[0.055] text-violet-100 hover:bg-white/[0.09]' : 'border-violet-200 bg-violet-50 text-violet-700 hover:bg-violet-100'
            }`}
          >
            Open general AI video prompt generator <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
      <div className="mx-auto max-w-7xl px-4 pb-10">
        <div className={`rounded-lg border p-4 text-sm ${darkMode ? 'border-white/10 bg-white/[0.055] text-slate-300' : 'border-slate-200 bg-white text-slate-600'}`}>
          <div className="mb-2 flex items-center gap-2 font-bold">
            <CheckCircle2 className="h-4 w-4 text-violet-500" /> Honest capability boundary
          </div>
          These tools create professional prompts, scripts, storyboards, subtitles, checklists, and calculations. They do not generate, edit, transcribe, compress, or render real videos unless a backend/API is connected.
        </div>
      </div>
    </div>
  );
}
