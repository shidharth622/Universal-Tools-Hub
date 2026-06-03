import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Crown,
  Download,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import AiImageAdSlot from '../components/ai/AiImageAdSlot';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import {
  aiImageAspectRatios,
  aiImageQualities,
  aiImageStyles,
  getAiImageStudioToolSpec,
  type AiImageStudioField,
  type AiImageStudioToolSpec,
} from '../data/aiImageStudioData';
import { apiGet, apiPost } from '../utils/api';

type AiImageSettings = {
  enabled?: boolean;
  provider?: string;
  model?: string;
  advancedModel?: string;
  freeDailyLimit?: number;
  premiumDailyLimit?: number;
  adminDailyLimit?: number;
  adsEnabled?: boolean;
  freeAdSlots?: number;
  watermarkFreeImages?: boolean;
  guestGenerationEnabled?: boolean;
  faceSwapEnabled?: boolean;
  preGenerationAdCode?: string;
  progressGenerationAdCode?: string;
  resultAreaAdCode?: string;
};

type AiImageUsage = {
  allowed?: boolean;
  remaining?: number;
  used?: number;
  limit?: number;
  role?: string;
};

type AiImageResult = {
  id?: string;
  status?: string;
  text?: string;
  media?: { url?: string; mimeType?: string; width?: number; height?: number };
  fallbackMode?: string;
  provider?: string;
  model?: string;
  usage?: AiImageUsage;
  logId?: string;
  createdAt?: string;
  promptPreview?: string;
  toolId?: string;
};

const defaultSettings: AiImageSettings = {
  enabled: true,
  provider: 'gemini',
  model: 'gemini-2.5-flash-image',
  advancedModel: 'imagen-4.0-generate-preview',
  freeDailyLimit: 5,
  premiumDailyLimit: 100,
  adminDailyLimit: -1,
  adsEnabled: true,
  freeAdSlots: 3,
  watermarkFreeImages: false,
  guestGenerationEnabled: false,
  faceSwapEnabled: false,
};

function getInitialValues(spec: AiImageStudioToolSpec) {
  return Object.fromEntries(spec.fields.map(field => [field.name, field.options?.[0] || field.placeholder || ''])) as Record<string, string>;
}

function dataUrlToDownload(dataUrl: string, fileName: string) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function downloadText(text: string, fileName: string) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  dataUrlToDownload(url, fileName);
  URL.revokeObjectURL(url);
}

function readImageFile(file: File) {
  return new Promise<string>((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Only image files are allowed.'));
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      reject(new Error('Image file must be 8 MB or smaller.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Image upload could not be read.'));
    reader.readAsDataURL(file);
  });
}

function FieldInput({ field, value, darkMode, onChange }: { field: AiImageStudioField; value: string; darkMode: boolean; onChange: (value: string) => void }) {
  const baseClass = `w-full rounded-xl border px-3 py-2.5 text-sm outline-none transition ${
    darkMode ? 'border-white/10 bg-slate-950/60 text-white focus:border-cyan-300' : 'border-slate-200 bg-white text-slate-950 focus:border-blue-400'
  }`;

  return (
    <label className="block">
      <span className={`mb-1.5 block text-xs font-black uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
        {field.label}{field.required ? ' *' : ''}
      </span>
      {field.type === 'textarea' ? (
        <textarea value={value} onChange={event => onChange(event.target.value)} rows={3} placeholder={field.placeholder} className={baseClass} />
      ) : field.type === 'select' ? (
        <select value={value} onChange={event => onChange(event.target.value)} className={baseClass}>
          {(field.options || []).map(option => <option key={option} value={option}>{option}</option>)}
        </select>
      ) : field.type === 'color' ? (
        <div className="flex items-center gap-2">
          <input type="color" value={value || field.placeholder || '#2563eb'} onChange={event => onChange(event.target.value)} className="h-11 w-14 rounded-xl border border-white/10 bg-transparent p-1" />
          <input value={value} onChange={event => onChange(event.target.value)} placeholder={field.placeholder} className={baseClass} />
        </div>
      ) : (
        <input value={value} onChange={event => onChange(event.target.value)} placeholder={field.placeholder} className={baseClass} />
      )}
    </label>
  );
}

function UploadBox({
  label,
  value,
  darkMode,
  onChange,
}: {
  label: string;
  value: string;
  darkMode: boolean;
  onChange: (value: string) => void;
}) {
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');

  return (
    <div className={`rounded-2xl border p-4 ${darkMode ? 'border-white/10 bg-white/[0.04]' : 'border-slate-200 bg-slate-50'}`}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className={`text-sm font-black ${darkMode ? 'text-white' : 'text-slate-950'}`}>{label}</div>
        {value && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
      </div>
      <label className={`flex min-h-[108px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-5 text-center text-sm transition ${
        darkMode ? 'border-white/15 bg-slate-950/40 text-slate-300 hover:border-cyan-300/60' : 'border-slate-300 bg-white text-slate-600 hover:border-blue-400'
      }`}>
        <Upload className="mb-2 h-5 w-5" />
        <span className="font-bold">{fileName || 'Choose image'}</span>
        <span className="mt-1 text-xs opacity-70">PNG, JPG, or WEBP up to 8 MB</span>
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={async event => {
            const file = event.target.files?.[0];
            if (!file) return;
            setError('');
            try {
              onChange(await readImageFile(file));
              setFileName(file.name);
            } catch (err) {
              setError(err instanceof Error ? err.message : 'Upload failed.');
            }
          }}
        />
      </label>
      {value && <img src={value} alt={`${label} preview`} className="mt-3 max-h-40 w-full rounded-xl object-contain" />}
      {error && <div className="mt-2 text-xs font-semibold text-red-500">{error}</div>}
    </div>
  );
}

function PlanCards({ darkMode }: { darkMode: boolean }) {
  const cards = [
    ['Free', '5 images/day', 'Ads during generation'],
    ['Pro', '100 images/day', 'No ads, higher limit'],
    ['Business', 'Custom limit', 'For heavy image workflows'],
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {cards.map(([title, limit, note]) => (
        <div key={title} className={`rounded-2xl border p-4 ${darkMode ? 'border-white/10 bg-white/[0.04]' : 'border-slate-200 bg-white'}`}>
          <div className={`text-sm font-black ${title === 'Pro' ? 'text-cyan-500' : darkMode ? 'text-white' : 'text-slate-950'}`}>{title}</div>
          <div className={`mt-1 text-lg font-black ${darkMode ? 'text-white' : 'text-slate-950'}`}>{limit}</div>
          <div className={`mt-1 text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{note}</div>
        </div>
      ))}
    </div>
  );
}

export function AIImageStudioTool() {
  const { activeToolId, darkMode, premiumActive, superAdminTestBypassActive, navigateToPage } = useApp();
  const { user, role, plan, isAdmin, isSuperAdmin, authConfigured } = useAuth();
  const spec = useMemo(() => getAiImageStudioToolSpec(activeToolId) || getAiImageStudioToolSpec('text-to-image-generator')!, [activeToolId]);
  const [settings, setSettings] = useState<AiImageSettings>(defaultSettings);
  const [prompt, setPrompt] = useState('');
  const [values, setValues] = useState<Record<string, string>>(() => getInitialValues(spec));
  const [aspectRatio, setAspectRatio] = useState(spec.defaultAspectRatio);
  const [style, setStyle] = useState(spec.defaultStyle);
  const [quality, setQuality] = useState('standard');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [inputImage, setInputImage] = useState('');
  const [secondImage, setSecondImage] = useState('');
  const [consent, setConsent] = useState(false);
  const [usage, setUsage] = useState<AiImageUsage>({ used: 0, remaining: defaultSettings.freeDailyLimit, limit: defaultSettings.freeDailyLimit });
  const [history, setHistory] = useState<AiImageResult[]>([]);
  const [result, setResult] = useState<AiImageResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [flowStarted, setFlowStarted] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setValues(getInitialValues(spec));
    setAspectRatio(spec.defaultAspectRatio);
    setStyle(spec.defaultStyle);
    setQuality('standard');
    setInputImage('');
    setSecondImage('');
    setConsent(false);
    setResult(null);
    setError('');
    setNotice('');
  }, [spec]);

  const userRole = isSuperAdmin || superAdminTestBypassActive
    ? 'super_admin'
    : isAdmin || role === 'admin'
      ? 'admin'
      : premiumActive || plan === 'premium' || plan === 'pro' || plan === 'lifetime'
        ? 'premium'
        : 'free';

  const userPayload = useMemo(() => ({
    userId: user?.uid || 'anonymous',
    userEmail: user?.email || '',
    userRole,
  }), [user?.email, user?.uid, userRole]);

  const isFreeUser = userRole === 'free';
  const adEnabled = Boolean(settings.adsEnabled && isFreeUser);
  const faceSwapLocked = spec.capability === 'face_swap' && !settings.faceSwapEnabled && !superAdminTestBypassActive;

  const refreshUsage = async () => {
    try {
      const data = await apiPost<{ usage: AiImageUsage }>('/api/ai/image/usage', {
        ...userPayload,
        toolId: spec.id,
        toolSlug: spec.id,
        category: 'ai-image-studio',
        aiCapability: spec.capability,
      });
      setUsage(data.usage || {});
    } catch {
      setUsage({ used: 0, remaining: settings.freeDailyLimit, limit: settings.freeDailyLimit });
    }
  };

  const loadHistory = async () => {
    try {
      const data = await apiPost<{ history: AiImageResult[] }>('/api/ai/image/history', {
        ...userPayload,
        toolId: spec.id,
        toolSlug: spec.id,
      });
      setHistory(data.history || []);
    } catch {
      setHistory([]);
    }
  };

  useEffect(() => {
    apiGet<{ settings: AiImageSettings }>('/api/ai/image/settings')
      .then(data => setSettings({ ...defaultSettings, ...(data.settings || {}) }))
      .catch(() => setSettings(defaultSettings));
  }, []);

  useEffect(() => {
    void refreshUsage();
    void loadHistory();
  }, [spec.id, userPayload.userId, userPayload.userRole]);

  const updateField = (name: string, value: string) => {
    setValues(prev => ({ ...prev, [name]: value }));
  };

  const buildPrompt = () => {
    const fieldText = spec.fields
      .map(field => `${field.label}: ${values[field.name] || ''}`)
      .filter(line => line.split(':').slice(1).join(':').trim())
      .join('\n');
    return [prompt.trim(), fieldText].filter(Boolean).join('\n');
  };

  const validate = () => {
    if (!settings.enabled) return 'AI Image Studio is disabled by admin.';
    if (!user && authConfigured && !settings.guestGenerationEnabled && !superAdminTestBypassActive) {
      return 'Sign in required. Guest image generation is disabled by owner settings.';
    }
    if (faceSwapLocked) return 'Face swap is disabled by admin until safety and consent settings are enabled.';
    if (spec.premiumRequired && !premiumActive && !superAdminTestBypassActive) {
      return 'This tool is premium-gated. Upgrade to test it without free-plan restrictions.';
    }
    if (spec.requiresUpload && !inputImage) return `${spec.uploadLabel || 'Image'} is required.`;
    if (spec.requiresSecondUpload && !secondImage) return `${spec.secondUploadLabel || 'Second image'} is required.`;
    if (spec.requiresConsent && !consent) return 'Consent confirmation is required for this face-related tool.';
    const missing = spec.fields.find(field => field.required && !String(values[field.name] || '').trim());
    if (missing) return `${missing.label} is required.`;
    if (!buildPrompt().trim()) return 'Prompt is required.';
    if (isFreeUser && usage.limit !== undefined && usage.limit >= 0 && (usage.remaining || 0) <= 0) {
      return 'You used your 5 free images today. Upgrade to Pro for more image generations.';
    }
    return '';
  };

  const runGenerate = async () => {
    const nextError = validate();
    if (nextError) {
      setError(nextError);
      return;
    }

    setLoading(true);
    setFlowStarted(true);
    setError('');
    setNotice('');
    setResult(null);

    try {
      const payload = {
        ...userPayload,
        toolId: spec.id,
        toolSlug: spec.id,
        category: 'ai-image-studio',
        aiCapability: spec.capability,
        operation: spec.capability,
        prompt: buildPrompt(),
        negativePrompt,
        aspectRatio,
        style,
        quality,
        options: values,
        inputImage,
        sourceFaceImage: inputImage,
        targetFaceImage: secondImage,
        consent,
        requiresUpload: Boolean(spec.requiresUpload),
      };
      const data = await apiPost<AiImageResult>(spec.backendRoute, payload);
      setResult(data);
      if (data.status === 'rate_limited') setError(data.text || 'You used your 5 free images today. Upgrade to Pro for more image generations.');
      else if (data.status === 'blocked' || data.status === 'failed' || data.status === 'missing_key') setError(data.text || 'AI image generation is temporarily unavailable. Please try again later.');
      else if (data.fallbackMode) setNotice('Provider returned prompt-only fallback. Check Gemini image model access, billing, and regional model availability if a real image is expected.');
      await refreshUsage();
      await loadHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI image generation is temporarily unavailable. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    const text = result?.text || buildPrompt();
    await navigator.clipboard.writeText(text);
    setNotice('Prompt copied.');
  };

  const handleDownload = () => {
    if (result?.media?.url) {
      dataUrlToDownload(result.media.url, `${spec.id}.png`);
      return;
    }
    downloadText(result?.text || buildPrompt(), `${spec.id}-prompt.txt`);
  };

  const handleSave = async () => {
    if (!result) return;
    try {
      await apiPost('/api/ai/image/history', {
        ...userPayload,
        action: 'save',
        generation: {
          ...result,
          toolId: spec.id,
          promptPreview: buildPrompt().slice(0, 180),
          media: result.media,
        },
      });
      setNotice('Saved to My AI Images history.');
      await loadHistory();
    } catch {
      setNotice('History save is unavailable right now.');
    }
  };

  const handleDeleteHistory = async (id?: string) => {
    if (!id) return;
    await apiPost('/api/ai/image/delete', { ...userPayload, id });
    await loadHistory();
  };

  return (
    <div className={`space-y-6 rounded-3xl border p-4 sm:p-6 ${darkMode ? 'border-white/10 bg-slate-950/60 text-white' : 'border-slate-200 bg-white text-slate-950'}`}>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-black uppercase text-cyan-500">
            <Sparkles className="h-4 w-4" />
            Backend Gemini image provider
          </div>
          <h2 className="text-2xl font-black">{spec.name}</h2>
          <p className={`mt-2 max-w-3xl text-sm leading-6 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>{spec.description}</p>
        </div>
        <div className={`rounded-2xl border px-4 py-3 text-sm ${darkMode ? 'border-white/10 bg-white/[0.04]' : 'border-slate-200 bg-slate-50'}`}>
          <div className="font-black">{userRole === 'free' ? `You have ${usage.remaining ?? 0}/${usage.limit ?? settings.freeDailyLimit} free images left today.` : 'Premium/admin image limit active.'}</div>
          <div className={`mt-1 text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Provider: {settings.provider || 'gemini'} | Model: {settings.model || 'not set'}
          </div>
        </div>
      </div>

      <PlanCards darkMode={darkMode} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]">
        <section className="space-y-4">
          {adEnabled && <AiImageAdSlot position="pre_generation_ad" enabled={adEnabled} show={flowStarted || isFreeUser} html={settings.preGenerationAdCode} darkMode={darkMode} />}

          <label className="block">
            <span className={`mb-1.5 block text-xs font-black uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{spec.promptLabel}</span>
            <textarea
              value={prompt}
              onChange={event => setPrompt(event.target.value)}
              rows={5}
              placeholder={spec.promptPlaceholder}
              className={`w-full rounded-2xl border px-4 py-3 text-sm outline-none transition ${
                darkMode ? 'border-white/10 bg-slate-950/60 text-white focus:border-cyan-300' : 'border-slate-200 bg-white text-slate-950 focus:border-blue-400'
              }`}
            />
          </label>

          <div className="grid gap-4 md:grid-cols-2">
            {spec.requiresUpload && <UploadBox label={spec.uploadLabel || 'Input image'} value={inputImage} onChange={setInputImage} darkMode={darkMode} />}
            {spec.requiresSecondUpload && <UploadBox label={spec.secondUploadLabel || 'Second image'} value={secondImage} onChange={setSecondImage} darkMode={darkMode} />}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {spec.fields.map(field => (
              <FieldInput key={field.name} field={field} value={values[field.name] || ''} onChange={value => updateField(field.name, value)} darkMode={darkMode} />
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <label className="block">
              <span className={`mb-1.5 block text-xs font-black uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Aspect ratio</span>
              <select value={aspectRatio} onChange={event => setAspectRatio(event.target.value)} className={`w-full rounded-xl border px-3 py-2.5 text-sm ${darkMode ? 'border-white/10 bg-slate-950/60 text-white' : 'border-slate-200 bg-white'}`}>
                {aiImageAspectRatios.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </label>
            <label className="block">
              <span className={`mb-1.5 block text-xs font-black uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Style</span>
              <select value={style} onChange={event => setStyle(event.target.value)} className={`w-full rounded-xl border px-3 py-2.5 text-sm ${darkMode ? 'border-white/10 bg-slate-950/60 text-white' : 'border-slate-200 bg-white'}`}>
                {aiImageStyles.map(item => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label className="block">
              <span className={`mb-1.5 block text-xs font-black uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Quality</span>
              <select value={quality} onChange={event => setQuality(event.target.value)} className={`w-full rounded-xl border px-3 py-2.5 text-sm ${darkMode ? 'border-white/10 bg-slate-950/60 text-white' : 'border-slate-200 bg-white'}`}>
                {aiImageQualities.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </label>
          </div>

          <label className="block">
            <span className={`mb-1.5 block text-xs font-black uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Negative prompt optional</span>
            <textarea
              value={negativePrompt}
              onChange={event => setNegativePrompt(event.target.value)}
              rows={2}
              placeholder="Things to avoid: blurry, watermark, distorted hands, text errors..."
              className={`w-full rounded-xl border px-3 py-2.5 text-sm ${darkMode ? 'border-white/10 bg-slate-950/60 text-white' : 'border-slate-200 bg-white'}`}
            />
          </label>

          {spec.requiresConsent && (
            <label className={`flex items-start gap-3 rounded-2xl border p-4 text-sm ${darkMode ? 'border-cyan-300/20 bg-cyan-300/10 text-cyan-100' : 'border-cyan-200 bg-cyan-50 text-cyan-900'}`}>
              <input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} className="mt-1 h-4 w-4 accent-cyan-500" />
              <span>I confirm I have permission to use these faces/images, and this request is not celebrity impersonation, adult/sexual, deceptive identity use, or harmful deepfake use.</span>
            </label>
          )}

          {error && (
            <div className={`rounded-2xl border p-4 text-sm font-semibold ${darkMode ? 'border-red-400/30 bg-red-500/10 text-red-100' : 'border-red-200 bg-red-50 text-red-700'}`}>
              <AlertTriangle className="mr-2 inline h-4 w-4" />
              {error}
              {error.includes('Upgrade') && (
                <button type="button" onClick={() => navigateToPage('premium')} className="ml-3 rounded-lg bg-purple-600 px-3 py-1.5 text-xs font-black text-white">
                  Upgrade
                </button>
              )}
            </div>
          )}

          {notice && (
            <div className={`rounded-2xl border p-4 text-sm ${darkMode ? 'border-cyan-300/20 bg-cyan-300/10 text-cyan-100' : 'border-cyan-200 bg-cyan-50 text-cyan-900'}`}>
              {notice}
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={runGenerate}
              disabled={loading || faceSwapLocked}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-3 text-sm font-black text-white shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
              Generate with AI
            </button>
            <button type="button" onClick={() => setPrompt('')} className={`rounded-2xl border px-4 py-3 text-sm font-bold ${darkMode ? 'border-white/10 text-slate-200' : 'border-slate-200 text-slate-700'}`}>
              Clear
            </button>
          </div>
        </section>

        <aside className="space-y-4">
          {loading && <AiImageAdSlot position="progress_generation_ad" enabled={adEnabled} show={adEnabled} html={settings.progressGenerationAdCode} darkMode={darkMode} />}

          <div className={`rounded-3xl border p-4 ${darkMode ? 'border-white/10 bg-white/[0.04]' : 'border-slate-200 bg-slate-50'}`}>
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-black">
                <ImageIcon className="h-5 w-5 text-cyan-500" />
                Preview
              </div>
              {result?.fallbackMode && <span className="rounded-full bg-amber-500/15 px-2 py-1 text-[11px] font-black text-amber-500">Fallback</span>}
            </div>

            {loading ? (
              <div className={`flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed ${darkMode ? 'border-white/10 bg-slate-950/40' : 'border-slate-300 bg-white'}`}>
                <Loader2 className="mb-3 h-8 w-8 animate-spin text-cyan-500" />
                <div className="font-black">Generating image...</div>
                <div className={`mt-1 text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Server checks limits, safety, provider key, and model access.</div>
              </div>
            ) : result?.media?.url ? (
              <>
                {adEnabled && <AiImageAdSlot position="result_area_ad" enabled={adEnabled} show html={settings.resultAreaAdCode} darkMode={darkMode} />}
                <img src={result.media.url} alt={`${spec.name} result`} className="max-h-[420px] w-full rounded-2xl object-contain" />
              </>
            ) : (
              <>
                {result && adEnabled && <AiImageAdSlot position="result_area_ad" enabled={adEnabled} show html={settings.resultAreaAdCode} darkMode={darkMode} />}
                <div className={`min-h-[280px] rounded-2xl border border-dashed p-4 text-sm ${darkMode ? 'border-white/10 bg-slate-950/40 text-slate-300' : 'border-slate-300 bg-white text-slate-600'}`}>
                  {result?.text ? (
                    <pre className="whitespace-pre-wrap font-sans leading-6">{result.text}</pre>
                  ) : (
                    <div className="flex h-full min-h-[240px] flex-col items-center justify-center text-center">
                      <Sparkles className="mb-3 h-8 w-8 text-cyan-500" />
                      <div className="font-black">Result preview will appear here</div>
                      <div className="mt-1 text-xs opacity-70">If the provider cannot return media, prompt-only fallback appears here.</div>
                    </div>
                  )}
                </div>
              </>
            )}

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" onClick={handleDownload} disabled={!result} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-black text-white disabled:opacity-50">
                <Download className="h-4 w-4" /> Download
              </button>
              <button type="button" onClick={runGenerate} disabled={loading || !result} className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-black disabled:opacity-50 ${darkMode ? 'border-white/10 text-slate-200' : 'border-slate-200 text-slate-700'}`}>
                <RefreshCw className="h-4 w-4" /> Regenerate
              </button>
              <button type="button" onClick={handleCopy} disabled={!result && !buildPrompt()} className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-black disabled:opacity-50 ${darkMode ? 'border-white/10 text-slate-200' : 'border-slate-200 text-slate-700'}`}>
                <Copy className="h-4 w-4" /> Copy prompt
              </button>
              <button type="button" onClick={handleSave} disabled={!result} className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-black disabled:opacity-50 ${darkMode ? 'border-white/10 text-slate-200' : 'border-slate-200 text-slate-700'}`}>
                <Save className="h-4 w-4" /> Save
              </button>
            </div>
          </div>

          <div className={`rounded-3xl border p-4 ${darkMode ? 'border-white/10 bg-white/[0.04]' : 'border-slate-200 bg-white'}`}>
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-black">
                <ShieldCheck className="h-5 w-5 text-cyan-500" />
                Safety and plan
              </div>
              {premiumActive || superAdminTestBypassActive ? <Crown className="h-5 w-5 text-amber-500" /> : null}
            </div>
            <ul className={`space-y-2 text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              <li>Free: 5 images/day with separated ad slots.</li>
              <li>Premium: 100 images/day and no ads.</li>
              <li>Admin/super admin: unlimited test mode.</li>
              <li>Face swap is disabled until admin enables it.</li>
            </ul>
          </div>
        </aside>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg font-black">My AI Images</h3>
          <button type="button" onClick={loadHistory} className={`rounded-xl border px-3 py-2 text-xs font-black ${darkMode ? 'border-white/10 text-slate-200' : 'border-slate-200 text-slate-700'}`}>Refresh</button>
        </div>
        {history.length === 0 ? (
          <div className={`rounded-2xl border p-4 text-sm ${darkMode ? 'border-white/10 bg-white/[0.04] text-slate-400' : 'border-slate-200 bg-slate-50 text-slate-600'}`}>Saved generations will appear here after successful runs.</div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {history.map(item => (
              <div key={item.id || item.logId} className={`rounded-2xl border p-3 ${darkMode ? 'border-white/10 bg-white/[0.04]' : 'border-slate-200 bg-white'}`}>
                {item.media?.url ? <img src={item.media.url} alt="Saved AI generation" className="h-36 w-full rounded-xl object-cover" /> : <div className={`flex h-36 items-center justify-center rounded-xl text-center text-xs ${darkMode ? 'bg-slate-950 text-slate-400' : 'bg-slate-100 text-slate-600'}`}>Prompt-only fallback</div>}
                <div className="mt-2 line-clamp-2 text-xs">{item.promptPreview || item.text || 'AI image generation'}</div>
                <button type="button" onClick={() => handleDeleteHistory(item.id || item.logId)} className="mt-3 inline-flex items-center gap-1 rounded-lg border border-red-400/30 px-2 py-1 text-xs font-bold text-red-500">
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
