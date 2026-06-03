import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Copy, Download, RotateCcw, Search, Sparkles, Star, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  imageGenerationApiNotice,
  imageGenerationPromptOnlyNotice,
  promptLibraryData,
  type ImageGenerationField,
  type ImageGenerationToolSpec,
} from '../data/imageGenerationData';
import {
  buildBulkRows,
  buildResultForSpec,
  bulkRowsToCsv,
  bulkRowsToText,
  getImageApiStatus,
  getImageGenerationSpec,
  searchPromptLibrary,
  slugifyImageText,
  validateImageTool,
  type GeneratedPromptResult,
  type ImageToolValues,
} from '../utils/imageGeneration';
import { downloadBlobNow } from '../utils/download';
import { aiProviderLabel, generateAIResult } from '../utils/ai';
import { getToolAiConfig } from '../config/toolAiRegistry';

const FAVORITES_KEY = 'image_prompt_library_favorites';

function safeReadFavorites() {
  try {
    return JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]') as string[];
  } catch {
    return [];
  }
}

function downloadText(filename: string, content: string, type = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type });
  downloadBlobNow(blob, filename);
}

async function copyText(content: string) {
  await navigator.clipboard.writeText(content);
}

function formHasContent(spec: ImageGenerationToolSpec, values: ImageToolValues) {
  if (spec.mode === 'aspect' || spec.mode === 'size' || spec.mode === 'library') return true;
  if (spec.mode === 'bulk') return Boolean(values.bulkItems?.trim());
  return spec.requiredFields.every(field => values[field]?.trim());
}

function ToolInput({ spec, field, value, onChange }: { spec: ImageGenerationToolSpec; field: ImageGenerationField; value: string; onChange: (value: string) => void }) {
  const { darkMode } = useApp();
  const id = `${spec.id}-${field.name}`;
  const common = `w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-cyan-500 ${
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
          className={`${common} min-h-[104px] resize-y`}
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

function ApiRequiredNotice({ spec }: { spec: ImageGenerationToolSpec }) {
  const { darkMode } = useApp();
  const isApi = Boolean(spec.requiresApi);
  const message = isApi ? (spec.apiNote || imageGenerationApiNotice) : imageGenerationPromptOnlyNotice;
  const status = getImageApiStatus(spec);
  return (
    <div className={`rounded-lg border p-3 text-sm ${
      isApi
        ? darkMode ? 'border-amber-400/30 bg-amber-400/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-900'
        : darkMode ? 'border-cyan-300/20 bg-cyan-300/10 text-cyan-100' : 'border-cyan-200 bg-cyan-50 text-cyan-900'
    }`}>
      <div className="font-semibold">{message}</div>
      <div className={`mt-1 text-xs ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{status}</div>
    </div>
  );
}

function ActionButton({ children, onClick, variant = 'secondary', disabled = false }: { children: React.ReactNode; onClick: () => void; variant?: 'primary' | 'secondary'; disabled?: boolean }) {
  const { darkMode } = useApp();
  const className = variant === 'primary'
    ? 'inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 px-3 py-2 text-sm font-bold text-white hover:from-cyan-500 hover:to-blue-500'
    : `inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-bold ${
      darkMode ? 'bg-gray-950 text-slate-200 hover:bg-gray-800' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
    }`;
  return <button type="button" onClick={onClick} disabled={disabled} className={`${className} disabled:cursor-not-allowed disabled:opacity-60`}>{children}</button>;
}

function Badge({ children }: { children: React.ReactNode }) {
  const { darkMode } = useApp();
  return (
    <span className={`rounded-md border px-2 py-1 text-xs font-bold ${
      darkMode ? 'border-cyan-300/20 bg-cyan-300/10 text-cyan-100' : 'border-cyan-200 bg-cyan-50 text-cyan-700'
    }`}>
      {children}
    </span>
  );
}

function NegativePromptBox({ text, onCopy }: { text: string; onCopy: () => void }) {
  const { darkMode } = useApp();
  if (!text) return null;
  return (
    <div className={`mt-4 rounded-lg border p-3 ${darkMode ? 'border-red-300/20 bg-red-400/10' : 'border-red-100 bg-red-50'}`}>
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 className={`text-sm font-bold ${darkMode ? 'text-red-100' : 'text-red-700'}`}>Negative prompt</h3>
        <button type="button" onClick={onCopy} className={`rounded-md px-2 py-1 text-xs font-bold ${darkMode ? 'bg-gray-950 text-slate-200' : 'bg-white text-slate-700'}`}>
          Copy
        </button>
      </div>
      <p className={`text-sm leading-6 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>{text}</p>
    </div>
  );
}

function PromptPreviewCard({
  spec,
  result,
  empty,
  errors,
  message,
  onCopyPrompt,
  onCopyNegative,
  onDownload,
  onReset,
  onGenerateAI,
  aiBusy,
  aiProvider,
}: {
  spec: ImageGenerationToolSpec;
  result: GeneratedPromptResult;
  empty: boolean;
  errors: string[];
  message: string;
  onCopyPrompt: () => void;
  onCopyNegative: () => void;
  onDownload: () => void;
  onReset: () => void;
  onGenerateAI: () => void;
  aiBusy: boolean;
  aiProvider: string;
}) {
  const { darkMode } = useApp();
  return (
    <aside className={`rounded-lg border p-4 lg:sticky lg:top-24 lg:self-start ${
      darkMode ? 'border-white/10 bg-white/[0.055]' : 'border-slate-200 bg-white'
    }`}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-black uppercase text-cyan-500">
            <Sparkles className="h-4 w-4" /> Live preview
          </div>
          <h2 className={`mt-1 text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>{result.primaryLabel || spec.name}</h2>
        </div>
        <span className={`rounded-md px-2 py-1 text-xs font-bold ${darkMode ? 'bg-gray-950 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
          {spec.requiresApi ? 'API-ready' : 'Prompt-only'}
        </span>
      </div>

      {empty ? (
        <div className={`rounded-lg border border-dashed p-6 text-center text-sm ${darkMode ? 'border-white/10 text-slate-400' : 'border-slate-300 text-slate-500'}`}>
          Enter details to generate your prompt.
        </div>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap gap-2">
            {result.badges.slice(0, 6).map(badge => <Badge key={badge}>{badge}</Badge>)}
          </div>
          <textarea
            value={result.prompt}
            readOnly
            aria-label={`${spec.name} prompt preview`}
            className={`min-h-[260px] w-full rounded-lg border p-3 text-sm leading-6 outline-none ${
              darkMode ? 'border-white/10 bg-gray-950 text-slate-100' : 'border-slate-200 bg-slate-50 text-slate-800'
            }`}
          />
          <NegativePromptBox text={result.negativePrompt} onCopy={onCopyNegative} />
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
          {errors.slice(0, 4).map(error => <div key={error}>{error}</div>)}
        </div>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2">
        <ActionButton onClick={onGenerateAI} variant="primary" disabled={aiBusy}>
          <Sparkles className="h-4 w-4" />{aiBusy ? 'Generating...' : 'Generate with AI'}
        </ActionButton>
        {aiProvider && <div className={`flex items-center justify-center rounded-lg px-3 py-2 text-center text-xs font-bold ${darkMode ? 'bg-cyan-400/10 text-cyan-100' : 'bg-cyan-50 text-cyan-700'}`}>{aiProvider}</div>}
        <ActionButton onClick={onCopyPrompt} variant="primary"><Copy className="h-4 w-4" />Copy prompt</ActionButton>
        <ActionButton onClick={onDownload}><Download className="h-4 w-4" />Download TXT</ActionButton>
        <ActionButton onClick={onCopyNegative}><Copy className="h-4 w-4" />Copy negative</ActionButton>
        <ActionButton onClick={onReset}><RotateCcw className="h-4 w-4" />Reset</ActionButton>
      </div>
      {message && <p className={`mt-3 text-sm font-semibold ${darkMode ? 'text-cyan-200' : 'text-cyan-700'}`}>{message}</p>}
    </aside>
  );
}

function InfoBlocks({ spec, result }: { spec: ImageGenerationToolSpec; result: GeneratedPromptResult }) {
  const { darkMode } = useApp();
  const tips = result.notes.length ? result.notes : ['Use specific subject details.', 'Keep final text edits outside image generation when possible.', 'Review results before publishing.'];
  const blocks = [
    { title: 'How to use', items: ['Enter the key details in the form.', 'Review the live prompt preview and negative prompt.', 'Copy the prompt into your image platform or download it as TXT.'] },
    { title: 'Prompt tips', items: tips.slice(0, 4) },
    { title: 'Backend-ready notes', items: [spec.requiresApi ? 'Real processing needs a backend endpoint and provider integration.' : 'This prompt tool works locally without an API.', 'Keep provider API keys on the server, not in VITE frontend variables.', 'Saved prompt history, galleries, and credits can be added later through backend storage.'] },
  ];
  return (
    <div className="mt-6 grid gap-4 md:grid-cols-3">
      {blocks.map(block => (
        <section key={block.title} className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-white/[0.055]' : 'border-slate-200 bg-white'}`}>
          <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>{block.title}</h2>
          <ul className={`mt-3 space-y-2 text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
            {block.items.map(item => <li key={item} className="flex gap-2"><span className="text-cyan-500">-</span><span>{item}</span></li>)}
          </ul>
        </section>
      ))}
    </div>
  );
}

function StandardPromptTool({ spec }: { spec: ImageGenerationToolSpec }) {
  const { darkMode, language, premiumActive, superAdminTestBypassActive } = useApp();
  const aiConfig = getToolAiConfig({
    id: spec.id,
    slug: spec.id,
    name: spec.name,
    description: spec.description,
    category: 'image-generation-tools',
    categorySlug: 'image-generation-tools',
    icon: spec.icon,
    tags: spec.tags,
    component: 'ImageGenerationTool',
    requiresApi: spec.requiresApi,
  });
  const [values, setValues] = useState<ImageToolValues>(spec.initialValues);
  const [message, setMessage] = useState('');
  const [aiText, setAiText] = useState('');
  const [aiProvider, setAiProvider] = useState('');
  const [aiBusy, setAiBusy] = useState(false);

  useEffect(() => {
    setValues(spec.initialValues);
    setMessage('');
    setAiText('');
    setAiProvider('');
  }, [spec]);

  const result = useMemo(() => buildResultForSpec(spec, values), [spec, values]);
  const previewResult = useMemo<GeneratedPromptResult>(() => {
    if (!aiText) return result;
    return {
      ...result,
      primaryLabel: `${spec.name} - AI result`,
      prompt: aiText,
      shortPrompt: aiText.slice(0, 220),
      negativePrompt: '',
      badges: [aiProvider || 'Backend AI', ...result.badges].filter(Boolean),
      sections: [],
      notes: ['Generated by the configured backend AI provider.', ...result.notes],
    };
  }, [aiProvider, aiText, result, spec.name]);
  const errors = useMemo(() => validateImageTool(spec, values), [spec, values]);
  const empty = !formHasContent(spec, values);
  const outputText = `${previewResult.primaryLabel}\n${previewResult.prompt}\n\nShort prompt\n${previewResult.shortPrompt}\n\nNegative prompt\n${previewResult.negativePrompt || 'Not required'}\n\n${previewResult.sections.map(section => `${section.label}\n${section.text}`).join('\n\n')}`;

  const update = (name: string, value: string) => {
    setValues(current => ({ ...current, [name]: value }));
    setMessage('');
    setAiText('');
    setAiProvider('');
  };
  const guard = () => {
    if (errors.length > 0 || empty) {
      setMessage(errors[0] || 'Enter details to generate your prompt.');
      return false;
    }
    return true;
  };
  const copyPrompt = async () => {
    if (!guard()) return;
    try {
      await copyText(previewResult.prompt);
      setMessage('Prompt copied.');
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
  const download = () => {
    if (!guard()) return;
    try {
      downloadText(`${slugifyImageText(spec.name)}.txt`, outputText);
      setMessage('TXT downloaded.');
    } catch {
      setMessage('Download failed. Copy the result manually.');
    }
  };
  const reset = () => {
    setValues(spec.initialValues);
    setAiText('');
    setAiProvider('');
    setMessage('Form reset.');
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
        category: 'image-generation-tools',
        tags: spec.tags || [],
        intent: spec.requiresApi ? 'image-generation-api-workflow' : 'image-prompt-generator',
        userInput: JSON.stringify({ tool: spec.name, description: spec.description, values }),
        sourceText: outputText,
        outputFormat: 'Return one complete image-generation prompt package with a detailed prompt, negative prompt, style/camera/lighting notes, aspect ratio guidance, platform tips, and copy-ready variations. Text only; do not claim an actual image file was rendered.',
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
        <div className={`mb-2 inline-flex items-center gap-2 rounded-lg px-3 py-1 text-xs font-black uppercase ${darkMode ? 'bg-cyan-400/15 text-cyan-100' : 'bg-cyan-50 text-cyan-700'}`}>
          <Sparkles className="h-4 w-4" /> Image Generation Tools
        </div>
        <p className={`max-w-3xl text-sm leading-6 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{spec.description}</p>
      </div>

      <div className="mb-5">
        <ApiRequiredNotice spec={spec} />
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(380px,0.92fr)]">
        <section className={`rounded-lg border p-4 sm:p-5 ${darkMode ? 'border-white/10 bg-white/[0.055]' : 'border-slate-200 bg-white'}`}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>Prompt inputs</h2>
            <span className={`text-xs font-semibold ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{spec.estimatedTime}</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {spec.fields.map(field => (
              <ToolInput key={field.name} spec={spec} field={field} value={values[field.name] || ''} onChange={value => update(field.name, value)} />
            ))}
          </div>
        </section>

        <PromptPreviewCard
          spec={spec}
          result={previewResult}
          empty={empty}
          errors={errors}
          message={message}
          onCopyPrompt={copyPrompt}
          onCopyNegative={copyNegative}
          onDownload={download}
          onReset={reset}
          onGenerateAI={generateWithAI}
          aiBusy={aiBusy}
          aiProvider={aiProvider}
        />
      </div>

      <InfoBlocks spec={spec} result={previewResult} />
    </div>
  );
}

function BulkPromptTable({ spec }: { spec: ImageGenerationToolSpec }) {
  const { darkMode, language, premiumActive, superAdminTestBypassActive } = useApp();
  const aiConfig = getToolAiConfig({
    id: spec.id,
    slug: spec.id,
    name: spec.name,
    description: spec.description,
    category: 'image-generation-tools',
    categorySlug: 'image-generation-tools',
    icon: spec.icon,
    tags: spec.tags,
    component: 'ImageGenerationTool',
    requiresApi: spec.requiresApi,
  });
  const [values, setValues] = useState<ImageToolValues>(spec.initialValues);
  const [message, setMessage] = useState('');
  const [aiText, setAiText] = useState('');
  const [aiProvider, setAiProvider] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const rows = useMemo(() => buildBulkRows(values), [values]);
  const errors = useMemo(() => validateImageTool(spec, values), [spec, values]);
  const hasRows = rows.length > 0;

  const update = (name: string, value: string) => {
    setValues(current => ({ ...current, [name]: value }));
    setMessage('');
    setAiText('');
    setAiProvider('');
  };
  const copyAll = async () => {
    if (!hasRows) {
      setMessage('Please enter at least one bulk item.');
      return;
    }
    try {
      await copyText(bulkRowsToText(rows));
      setMessage('All prompts copied.');
    } catch {
      setMessage('Copy failed. Select the table text and copy manually.');
    }
  };
  const downloadCsv = () => {
    if (!hasRows) {
      setMessage('Please enter at least one bulk item.');
      return;
    }
    try {
      downloadText('bulk-image-prompts.csv', bulkRowsToCsv(rows), 'text/csv;charset=utf-8');
      setMessage('CSV downloaded.');
    } catch {
      setMessage('CSV download failed.');
    }
  };
  const downloadTxt = () => {
    if (!hasRows) {
      setMessage('Please enter at least one bulk item.');
      return;
    }
    try {
      downloadText('bulk-image-prompts.txt', bulkRowsToText(rows));
      setMessage('TXT downloaded.');
    } catch {
      setMessage('TXT download failed.');
    }
  };
  const copyOne = async (prompt: string) => {
    try {
      await copyText(prompt);
      setMessage('Prompt copied.');
    } catch {
      setMessage('Copy failed.');
    }
  };
  const generateBulkWithAI = async () => {
    if (!hasRows || aiBusy) {
      setMessage('Please enter at least one bulk item.');
      return;
    }
    setAiBusy(true);
    setMessage('Generating bulk prompts with backend AI...');
    try {
      const res = await generateAIResult({
        backendRoute: aiConfig?.backendRoute,
        toolId: spec.id,
        toolSlug: spec.id,
        toolName: spec.name,
        category: 'image-generation-tools',
        tags: spec.tags || [],
        intent: 'bulk-image-prompt-generator',
        userInput: JSON.stringify({ tool: spec.name, values, rowCount: rows.length }),
        sourceText: bulkRowsToText(rows),
        outputFormat: 'Return a complete bulk prompt pack. For every item, include a numbered detailed image prompt and a shared negative prompt. Text only; do not claim images were rendered.',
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
      setMessage(`AI bulk prompts generated by ${aiProviderLabel(res.provider, res.model)}.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'AI endpoint tak request nahi pahunchi.');
    } finally {
      setAiBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-5">
        <div className={`mb-2 inline-flex items-center gap-2 rounded-lg px-3 py-1 text-xs font-black uppercase ${darkMode ? 'bg-cyan-400/15 text-cyan-100' : 'bg-cyan-50 text-cyan-700'}`}>
          <Zap className="h-4 w-4" /> Bulk prompt workflow
        </div>
        <ApiRequiredNotice spec={spec} />
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <section className={`rounded-lg border p-4 sm:p-5 ${darkMode ? 'border-white/10 bg-white/[0.055]' : 'border-slate-200 bg-white'}`}>
          <h2 className={`mb-4 text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>Bulk inputs</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {spec.fields.map(field => (
              <ToolInput key={field.name} spec={spec} field={field} value={values[field.name] || ''} onChange={value => update(field.name, value)} />
            ))}
          </div>
          {errors.length > 0 && (
            <div className={`mt-4 rounded-lg border p-3 text-sm ${darkMode ? 'border-red-400/30 bg-red-400/10 text-red-100' : 'border-red-200 bg-red-50 text-red-700'}`}>
              {errors.map(error => <div key={error}>{error}</div>)}
            </div>
          )}
          <div className="mt-4 grid grid-cols-2 gap-2">
            <ActionButton onClick={generateBulkWithAI} variant="primary" disabled={aiBusy}><Sparkles className="h-4 w-4" />{aiBusy ? 'Generating...' : 'Generate with AI'}</ActionButton>
            <ActionButton onClick={copyAll} variant="primary"><Copy className="h-4 w-4" />Copy all</ActionButton>
            <ActionButton onClick={downloadCsv}><Download className="h-4 w-4" />CSV</ActionButton>
            <ActionButton onClick={downloadTxt}><Download className="h-4 w-4" />TXT</ActionButton>
            <ActionButton onClick={() => { setValues(spec.initialValues); setAiText(''); setAiProvider(''); setMessage('Form reset.'); }}><RotateCcw className="h-4 w-4" />Reset</ActionButton>
          </div>
          {message && <p className={`mt-3 text-sm font-semibold ${darkMode ? 'text-cyan-200' : 'text-cyan-700'}`}>{message}</p>}
        </section>

        <section className={`rounded-lg border p-4 sm:p-5 ${darkMode ? 'border-white/10 bg-white/[0.055]' : 'border-slate-200 bg-white'}`}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>Prompt table</h2>
            <Badge>{rows.length} prompts</Badge>
          </div>
          {!hasRows ? (
            <div className={`rounded-lg border border-dashed p-8 text-center text-sm ${darkMode ? 'border-white/10 text-slate-400' : 'border-slate-300 text-slate-500'}`}>
              Enter details to generate your prompt.
            </div>
          ) : aiText ? (
            <div>
              <div className="mb-3 flex flex-wrap gap-2">
                <Badge>{aiProvider || 'Backend AI'}</Badge>
                <Badge>{rows.length} prompts</Badge>
              </div>
              <textarea
                readOnly
                value={aiText}
                aria-label="AI bulk image prompt result"
                className={`min-h-[420px] w-full rounded-lg border p-3 text-sm leading-6 ${darkMode ? 'border-white/10 bg-gray-950 text-slate-100' : 'border-slate-200 bg-slate-50 text-slate-800'}`}
              />
              <div className="mt-3 grid grid-cols-2 gap-2">
                <ActionButton onClick={() => copyText(aiText).then(() => setMessage('AI result copied.')).catch(() => setMessage('Copy failed.'))} variant="primary"><Copy className="h-4 w-4" />Copy AI result</ActionButton>
                <ActionButton onClick={() => downloadText('ai-bulk-image-prompts.txt', aiText)}><Download className="h-4 w-4" />AI TXT</ActionButton>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className={darkMode ? 'text-slate-300' : 'text-slate-600'}>
                  <tr>
                    <th className="px-3 py-2">Item</th>
                    <th className="px-3 py-2">Generated prompt</th>
                    <th className="px-3 py-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(row => (
                    <tr key={row.item} className={darkMode ? 'border-t border-white/10' : 'border-t border-slate-200'}>
                      <td className={`px-3 py-3 font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{row.item}</td>
                      <td className={`max-w-xl px-3 py-3 leading-6 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>{row.prompt}</td>
                      <td className="px-3 py-3">
                        <button type="button" onClick={() => copyOne(row.prompt)} className="rounded-md bg-cyan-600 px-3 py-2 text-xs font-bold text-white">Copy</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function PromptLibraryTool({ spec }: { spec: ImageGenerationToolSpec }) {
  const { darkMode } = useApp();
  const [values, setValues] = useState<ImageToolValues>(spec.initialValues);
  const [selectedId, setSelectedId] = useState(promptLibraryData[0]?.id || '');
  const [favorites, setFavorites] = useState<string[]>(safeReadFavorites);
  const [message, setMessage] = useState('');
  const results = useMemo(() => searchPromptLibrary(values.search || '', values.category || 'all'), [values]);
  const selected = results.find(item => item.id === selectedId) || results[0] || promptLibraryData[0];

  useEffect(() => {
    if (results.length && !results.some(item => item.id === selectedId)) setSelectedId(results[0].id);
  }, [results, selectedId]);

  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }, [favorites]);

  const update = (name: string, value: string) => {
    setValues(current => ({ ...current, [name]: value }));
    setMessage('');
  };
  const copyPrompt = async () => {
    if (!selected) {
      setMessage('No prompt selected.');
      return;
    }
    try {
      await copyText(selected.prompt);
      setMessage('Prompt copied.');
    } catch {
      setMessage('Copy failed. Select the prompt and copy manually.');
    }
  };
  const downloadSelected = () => {
    if (!selected) {
      setMessage('No prompt selected.');
      return;
    }
    try {
      downloadText(`${slugifyImageText(selected.title)}.txt`, `${selected.title}\n\nPrompt:\n${selected.prompt}\n\nNegative prompt:\n${selected.negative}`);
      setMessage('Selected prompt downloaded.');
    } catch {
      setMessage('Download failed.');
    }
  };
  const toggleFavorite = () => {
    if (!selected) return;
    setFavorites(current => current.includes(selected.id) ? current.filter(id => id !== selected.id) : [...current, selected.id]);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-5">
        <ApiRequiredNotice spec={spec} />
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.72fr)]">
        <section className={`rounded-lg border p-4 sm:p-5 ${darkMode ? 'border-white/10 bg-white/[0.055]' : 'border-slate-200 bg-white'}`}>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row">
            <label className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg border px-3 py-2 ${darkMode ? 'border-white/10 bg-gray-950' : 'border-slate-200 bg-slate-50'}`}>
              <Search className="h-4 w-4 text-cyan-500" />
              <input
                value={values.search || ''}
                onChange={event => update('search', event.target.value)}
                placeholder="Search prompt templates"
                className="min-w-0 flex-1 bg-transparent text-sm outline-none"
              />
            </label>
            <select
              value={values.category || 'all'}
              onChange={event => update('category', event.target.value)}
              className={`rounded-lg border px-3 py-2 text-sm outline-none ${darkMode ? 'border-white/10 bg-gray-950 text-white' : 'border-slate-200 bg-white text-slate-950'}`}
            >
              {(spec.fields.find(field => field.name === 'category')?.options || ['all']).map(option => <option key={option} value={option}>{option}</option>)}
            </select>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {results.map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`rounded-lg border p-4 text-left transition hover:-translate-y-0.5 ${
                  selected?.id === item.id
                    ? darkMode ? 'border-cyan-300/40 bg-cyan-300/10' : 'border-cyan-300 bg-cyan-50'
                    : darkMode ? 'border-white/10 bg-gray-950/60 hover:border-cyan-300/25' : 'border-slate-200 bg-slate-50 hover:border-cyan-200'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className={`text-xs font-bold uppercase ${darkMode ? 'text-cyan-200' : 'text-cyan-700'}`}>{item.category}</span>
                  {favorites.includes(item.id) && <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />}
                </div>
                <h3 className={`mt-2 font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>{item.title}</h3>
                <p className={`mt-2 line-clamp-3 text-xs leading-5 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>{item.prompt}</p>
              </button>
            ))}
          </div>
          {results.length === 0 && (
            <div className={`rounded-lg border border-dashed p-8 text-center text-sm ${darkMode ? 'border-white/10 text-slate-400' : 'border-slate-300 text-slate-500'}`}>
              No prompt templates match that search.
            </div>
          )}
        </section>

        <aside className={`rounded-lg border p-4 lg:sticky lg:top-24 lg:self-start ${darkMode ? 'border-white/10 bg-white/[0.055]' : 'border-slate-200 bg-white'}`}>
          {selected ? (
            <>
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <Badge>{selected.category}</Badge>
                  <h2 className={`mt-3 text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>{selected.title}</h2>
                </div>
                <button type="button" onClick={toggleFavorite} className={`rounded-lg p-2 ${darkMode ? 'bg-gray-950 text-yellow-300' : 'bg-slate-100 text-yellow-600'}`} aria-label="Toggle prompt favorite">
                  <Star className={`h-5 w-5 ${favorites.includes(selected.id) ? 'fill-current' : ''}`} />
                </button>
              </div>
              <textarea
                readOnly
                value={selected.prompt}
                aria-label="Selected prompt"
                className={`min-h-[220px] w-full rounded-lg border p-3 text-sm leading-6 ${darkMode ? 'border-white/10 bg-gray-950 text-slate-100' : 'border-slate-200 bg-slate-50 text-slate-800'}`}
              />
              <NegativePromptBox text={selected.negative} onCopy={() => copyText(selected.negative).then(() => setMessage('Negative prompt copied.')).catch(() => setMessage('Copy failed.'))} />
              <div className="mt-4 grid grid-cols-2 gap-2">
                <ActionButton onClick={copyPrompt} variant="primary"><Copy className="h-4 w-4" />Copy prompt</ActionButton>
                <ActionButton onClick={downloadSelected}><Download className="h-4 w-4" />Download</ActionButton>
                <ActionButton onClick={toggleFavorite}><Star className="h-4 w-4" />Favorite</ActionButton>
                <ActionButton onClick={() => { setValues(spec.initialValues); setMessage('Search reset.'); }}><RotateCcw className="h-4 w-4" />Reset</ActionButton>
              </div>
              {message && <p className={`mt-3 text-sm font-semibold ${darkMode ? 'text-cyan-200' : 'text-cyan-700'}`}>{message}</p>}
            </>
          ) : (
            <div className={`rounded-lg border border-dashed p-8 text-center text-sm ${darkMode ? 'border-white/10 text-slate-400' : 'border-slate-300 text-slate-500'}`}>
              Enter details to generate your prompt.
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export function ImageGenerationTool() {
  const { activeToolId, darkMode, navigateToTool } = useApp();
  const spec = getImageGenerationSpec(activeToolId) || getImageGenerationSpec('ai-image-prompt-generator');

  if (!spec) return null;

  if (spec.mode === 'bulk') return <BulkPromptTable spec={spec} />;
  if (spec.mode === 'library') return <PromptLibraryTool spec={spec} />;

  return (
    <div>
      <StandardPromptTool spec={spec} />
      {spec.id !== 'ai-image-prompt-generator' && (
        <div className="mx-auto max-w-7xl px-4 pb-6">
          <button
            type="button"
            onClick={() => navigateToTool('ai-image-prompt-generator')}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-bold ${
              darkMode ? 'border-white/10 bg-white/[0.055] text-cyan-100 hover:bg-white/[0.09]' : 'border-cyan-200 bg-cyan-50 text-cyan-700 hover:bg-cyan-100'
            }`}
          >
            Open general AI prompt generator <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
