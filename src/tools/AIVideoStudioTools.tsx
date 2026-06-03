import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Crown,
  Download,
  Film,
  Loader2,
  PlayCircle,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import AiVideoAdSlot from '../components/ai/AiVideoAdSlot';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import {
  aiVideoAspectRatios,
  aiVideoDurations,
  aiVideoMotions,
  aiVideoQualities,
  aiVideoStyles,
  getAiVideoStudioToolSpec,
  type AiVideoField,
  type AiVideoToolSpec,
} from '../data/aiVideoStudioData';
import { apiGet, apiPost } from '../utils/api';

type AiVideoSettings = {
  enabled?: boolean;
  provider?: string;
  model?: string;
  fastModel?: string;
  freeDailyLimit?: number;
  premiumDailyLimit?: number;
  businessDailyLimit?: number;
  adminDailyLimit?: number;
  adsEnabled?: boolean;
  freeAdSlots?: number;
  watermarkFreeVideos?: boolean;
  guestGenerationEnabled?: boolean;
  maxFreeDurationSeconds?: number;
  maxPremiumDurationSeconds?: number;
  faceSwapEnabled?: boolean;
  talkingAvatarEnabled?: boolean;
  lipSyncEnabled?: boolean;
  adProvider?: string;
  videoToolTopAdCode?: string;
  videoPreGenerationAdCode?: string;
  videoProgressAdCode?: string;
  videoDesktopSideAdCode?: string;
  videoResultAreaAdCode?: string;
  videoRelatedToolsAdCode?: string;
  videoFooterAdCode?: string;
};

type AiVideoUsage = {
  allowed?: boolean;
  remaining?: number;
  used?: number;
  limit?: number;
  role?: string;
};

type AiVideoJob = {
  id?: string;
  jobId?: string;
  status?: string;
  progressPercent?: number;
  text?: string;
  outputVideoUrl?: string;
  thumbnailUrl?: string;
  fallbackMode?: string;
  provider?: string;
  model?: string;
  promptPreview?: string;
  toolId?: string;
  createdAt?: string;
  durationSeconds?: number;
  aspectRatio?: string;
  watermarkApplied?: boolean;
  usage?: AiVideoUsage;
};

const defaultSettings: AiVideoSettings = {
  enabled: true,
  provider: 'gemini',
  model: 'veo-3.1-generate-preview',
  fastModel: 'veo-3.1-fast-generate-preview',
  freeDailyLimit: 2,
  premiumDailyLimit: 20,
  businessDailyLimit: 100,
  adminDailyLimit: -1,
  adsEnabled: true,
  freeAdSlots: 7,
  watermarkFreeVideos: true,
  guestGenerationEnabled: false,
  maxFreeDurationSeconds: 5,
  maxPremiumDurationSeconds: 30,
  faceSwapEnabled: false,
  talkingAvatarEnabled: false,
  lipSyncEnabled: false,
};

function getInitialValues(spec: AiVideoToolSpec) {
  return Object.fromEntries(spec.fields.map(field => [field.name, field.options?.[0] || field.placeholder || ''])) as Record<string, string>;
}

function downloadDataUrl(dataUrl: string, fileName: string) {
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
  downloadDataUrl(url, fileName);
  URL.revokeObjectURL(url);
}

function readMediaFile(file: File, kind: 'image' | 'video' | 'audio') {
  return new Promise<string>((resolve, reject) => {
    const accept = {
      image: /^image\/(png|jpeg|jpg|webp)$/i,
      video: /^video\/(mp4|webm|quicktime)$/i,
      audio: /^audio\/(mpeg|mp3|wav|webm|mp4|aac)$/i,
    }[kind];
    const maxBytes = kind === 'image' ? 8 * 1024 * 1024 : kind === 'audio' ? 20 * 1024 * 1024 : 80 * 1024 * 1024;
    if (!accept.test(file.type)) {
      reject(new Error(kind === 'image' ? 'Use PNG, JPG, or WEBP.' : kind === 'audio' ? 'Use MP3, WAV, AAC, or WEBM audio.' : 'Use MP4, WEBM, or MOV video.'));
      return;
    }
    if (file.size > maxBytes) {
      reject(new Error(`${kind === 'image' ? 'Image' : kind === 'audio' ? 'Audio' : 'Video'} file is too large.`));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Upload could not be read.'));
    reader.readAsDataURL(file);
  });
}

function FieldInput({ field, value, darkMode, onChange }: { field: AiVideoField; value: string; darkMode: boolean; onChange: (value: string) => void }) {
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
      ) : (
        <input value={value} onChange={event => onChange(event.target.value)} placeholder={field.placeholder} className={baseClass} />
      )}
    </label>
  );
}

function UploadBox({
  label,
  kind,
  value,
  darkMode,
  onChange,
}: {
  label: string;
  kind: 'image' | 'video' | 'audio';
  value: string;
  darkMode: boolean;
  onChange: (value: string) => void;
}) {
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const accept = kind === 'image' ? 'image/png,image/jpeg,image/webp' : kind === 'audio' ? 'audio/mpeg,audio/wav,audio/webm,audio/mp4,audio/aac' : 'video/mp4,video/webm,video/quicktime';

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
        <span className="font-bold">{fileName || `Choose ${kind}`}</span>
        <span className="mt-1 text-xs opacity-70">{kind === 'image' ? 'PNG, JPG, WEBP up to 8 MB' : kind === 'audio' ? 'MP3, WAV, AAC, WEBM up to 20 MB' : 'MP4, WEBM, MOV up to 80 MB'}</span>
        <input
          type="file"
          accept={accept}
          className="hidden"
          onChange={async event => {
            const file = event.target.files?.[0];
            if (!file) return;
            setError('');
            try {
              onChange(await readMediaFile(file, kind));
              setFileName(file.name);
            } catch (err) {
              setError(err instanceof Error ? err.message : 'Upload failed.');
            }
          }}
        />
      </label>
      {value && kind === 'image' && <img src={value} alt={`${label} preview`} className="mt-3 max-h-40 w-full rounded-xl object-contain" />}
      {value && kind === 'video' && <video src={value} className="mt-3 max-h-40 w-full rounded-xl" controls />}
      {value && kind === 'audio' && <audio src={value} className="mt-3 w-full" controls />}
      {error && <div className="mt-2 text-xs font-semibold text-red-500">{error}</div>}
    </div>
  );
}

function PlanCards({ darkMode }: { darkMode: boolean }) {
  const cards = [
    ['Free', '2 videos/day', 'Ads, 5 seconds, watermark'],
    ['Pro', '20 videos/day', 'No ads, longer videos'],
    ['Business', '100 videos/day', 'Commercial video workflows'],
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

function statusLabel(status?: string) {
  const normalized = String(status || 'idle').replace(/_/g, ' ');
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

export function AIVideoStudioTool() {
  const { activeToolId, darkMode, premiumActive, superAdminTestBypassActive, navigateToPage } = useApp();
  const { user, role, plan, isAdmin, isSuperAdmin, authConfigured } = useAuth();
  const spec = useMemo(() => getAiVideoStudioToolSpec(activeToolId) || getAiVideoStudioToolSpec('text-to-video-generator')!, [activeToolId]);
  const [settings, setSettings] = useState<AiVideoSettings>(defaultSettings);
  const [prompt, setPrompt] = useState('');
  const [values, setValues] = useState<Record<string, string>>(() => getInitialValues(spec));
  const [aspectRatio, setAspectRatio] = useState(spec.defaultAspectRatio);
  const [durationSeconds, setDurationSeconds] = useState(spec.defaultDuration);
  const [quality, setQuality] = useState('standard');
  const [style, setStyle] = useState(spec.defaultStyle);
  const [motion, setMotion] = useState(spec.defaultMotion);
  const [negativePrompt, setNegativePrompt] = useState('');
  const [inputImage, setInputImage] = useState('');
  const [inputVideo, setInputVideo] = useState('');
  const [inputAudio, setInputAudio] = useState('');
  const [secondImage, setSecondImage] = useState('');
  const [consent, setConsent] = useState(false);
  const [usage, setUsage] = useState<AiVideoUsage>({ used: 0, remaining: defaultSettings.freeDailyLimit, limit: defaultSettings.freeDailyLimit });
  const [history, setHistory] = useState<AiVideoJob[]>([]);
  const [job, setJob] = useState<AiVideoJob | null>(null);
  const [loading, setLoading] = useState(false);
  const [flowStarted, setFlowStarted] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setValues(getInitialValues(spec));
    setAspectRatio(spec.defaultAspectRatio);
    setDurationSeconds(spec.defaultDuration);
    setQuality('standard');
    setStyle(spec.defaultStyle);
    setMotion(spec.defaultMotion);
    setInputImage('');
    setInputVideo('');
    setInputAudio('');
    setSecondImage('');
    setConsent(false);
    setJob(null);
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
  const maxDuration = isFreeUser ? settings.maxFreeDurationSeconds || 5 : settings.maxPremiumDurationSeconds || 30;
  const identityToolLocked = (
    (spec.capability === 'video_face_swap' && !settings.faceSwapEnabled)
    || (['talking_avatar', 'talking_photo'].includes(spec.capability) && !settings.talkingAvatarEnabled)
    || (spec.capability === 'lip_sync' && !settings.lipSyncEnabled)
  ) && !superAdminTestBypassActive;

  const refreshUsage = async () => {
    try {
      const data = await apiPost<{ usage: AiVideoUsage }>('/api/ai/video/usage', {
        ...userPayload,
        toolId: spec.id,
        toolSlug: spec.slug,
        capability: spec.capability,
      });
      setUsage(data.usage || {});
    } catch {
      setUsage({ used: 0, remaining: settings.freeDailyLimit, limit: settings.freeDailyLimit });
    }
  };

  const loadHistory = async () => {
    try {
      const data = await apiPost<{ history: AiVideoJob[] }>('/api/ai/video/history', {
        ...userPayload,
        toolId: spec.id,
        toolSlug: spec.slug,
        limit: 60,
      });
      setHistory(data.history || []);
    } catch {
      setHistory([]);
    }
  };

  useEffect(() => {
    apiGet<{ settings: AiVideoSettings }>('/api/ai/video/settings')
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
    return [spec.defaultPromptTemplate, prompt.trim(), fieldText].filter(Boolean).join('\n');
  };

  const validate = () => {
    if (!settings.enabled) return 'AI Video Studio is disabled by admin.';
    if (!user && authConfigured && !settings.guestGenerationEnabled && !superAdminTestBypassActive) {
      return 'Sign in required. Guest video generation is disabled by owner settings.';
    }
    if (identityToolLocked) return 'This identity-sensitive video tool is disabled by admin until safety settings are enabled.';
    if (spec.premiumRequired && !premiumActive && !superAdminTestBypassActive) return 'This video tool is premium-gated. Upgrade to Pro to use it.';
    if (spec.requiresImageUpload && !inputImage && spec.capability !== 'video_face_swap') return `${spec.uploadLabel || 'Image'} is required.`;
    if (spec.requiresVideoUpload && !inputVideo && spec.capability !== 'talking_photo') return `${spec.uploadLabel || 'Video'} is required.`;
    if (spec.requiresAudioUpload && !inputAudio) return 'Audio upload is required for this tool.';
    if (spec.requiresSecondUpload && !secondImage) return `${spec.secondUploadLabel || 'Second image'} is required.`;
    if (spec.requiresConsent && !consent) return 'Consent confirmation is required for this face/avatar/lip-sync tool.';
    const missing = spec.fields.find(field => field.required && !String(values[field.name] || '').trim());
    if (missing) return `${missing.label} is required.`;
    if (!buildPrompt().trim()) return 'Prompt is required.';
    if (durationSeconds > maxDuration) return `Your current plan supports max ${maxDuration} seconds.`;
    if (isFreeUser && usage.limit !== undefined && usage.limit >= 0 && (usage.remaining || 0) <= 0) {
      return 'You used your 2 free videos today. Upgrade to Pro for more AI video generations.';
    }
    return '';
  };

  const pollJob = async (jobId: string) => {
    for (let index = 0; index < 45; index += 1) {
      await new Promise(resolve => setTimeout(resolve, index < 2 ? 1200 : 2200));
      const data = await apiPost<AiVideoJob>('/api/ai/video/status', { ...userPayload, jobId });
      setJob(data);
      if (['success', 'failed', 'blocked', 'rate_limited', 'quota_exceeded', 'cancelled'].includes(String(data.status || ''))) return data;
    }
    return null;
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
    setJob({ status: 'queued', progressPercent: 8 });

    try {
      const payload = {
        ...userPayload,
        toolId: spec.id,
        toolSlug: spec.slug,
        category: 'ai-video-studio',
        capability: spec.capability,
        prompt: buildPrompt(),
        negativePrompt,
        aspectRatio,
        durationSeconds,
        quality,
        style,
        motion,
        options: values,
        inputImage,
        inputVideo,
        inputAudio,
        sourceFaceImage: secondImage || inputImage,
        consent,
        requiresImageUpload: Boolean(spec.requiresImageUpload),
        requiresVideoUpload: Boolean(spec.requiresVideoUpload),
        requiresAudioUpload: Boolean(spec.requiresAudioUpload),
        requiresConsent: Boolean(spec.requiresConsent),
        adsShownCount: adEnabled ? Number(settings.freeAdSlots || 0) : 0,
      };
      const created = await apiPost<AiVideoJob>(spec.backendRoute, payload);
      setJob(created);
      const jobId = created.jobId || created.id;
      const finalJob = jobId && !['success', 'failed', 'blocked', 'rate_limited', 'quota_exceeded'].includes(String(created.status || ''))
        ? await pollJob(jobId)
        : created;
      const resolved = finalJob || created;
      setJob(resolved);
      if (resolved.status === 'rate_limited') setError(resolved.text || 'You used your 2 free videos today. Upgrade to Pro for more AI video generations.');
      else if (['blocked', 'failed', 'quota_exceeded'].includes(String(resolved.status || ''))) setError(resolved.text || 'Video generation failed. Please try again with a simpler prompt.');
      else if (resolved.fallbackMode) setNotice('This video model is not available right now. You can still create a professional video prompt.');
      await refreshUsage();
      await loadHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI video generation is temporarily unavailable. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(job?.text || buildPrompt());
    setNotice('Prompt copied.');
  };

  const handleDownload = () => {
    if (job?.outputVideoUrl) {
      downloadDataUrl(job.outputVideoUrl, `${spec.id}.mp4`);
      return;
    }
    downloadText(job?.text || buildPrompt(), `${spec.id}-video-prompt.txt`);
  };

  const handleSave = async () => {
    if (!job) return;
    try {
      await apiPost('/api/ai/video/history', {
        ...userPayload,
        action: 'save',
        generation: {
          ...job,
          toolId: spec.id,
          promptPreview: buildPrompt().slice(0, 180),
        },
      });
      setNotice('Saved to My AI Videos history.');
      await loadHistory();
    } catch {
      setNotice('History save is unavailable right now.');
    }
  };

  const handleDeleteHistory = async (id?: string) => {
    if (!id) return;
    await apiPost('/api/ai/video/delete', { ...userPayload, id });
    await loadHistory();
  };

  const handleCancel = async () => {
    const id = job?.jobId || job?.id;
    if (!id) return;
    const cancelled = await apiPost<AiVideoJob>('/api/ai/video/cancel', { ...userPayload, jobId: id });
    setJob(cancelled);
    setLoading(false);
  };

  return (
    <div className={`space-y-6 rounded-3xl border p-4 sm:p-6 ${darkMode ? 'border-white/10 bg-slate-950/60 text-white' : 'border-slate-200 bg-white text-slate-950'}`}>
      {adEnabled && <AiVideoAdSlot position="video_tool_top_ad" enabled={adEnabled} show html={settings.videoToolTopAdCode} darkMode={darkMode} />}

      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-black uppercase text-cyan-500">
            <Film className="h-4 w-4" />
            AI Video Studio
          </div>
          <h2 className="text-2xl font-black">{spec.name}</h2>
          <p className={`mt-2 max-w-3xl text-sm leading-6 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>{spec.description}</p>
        </div>
        <div className={`rounded-2xl border px-4 py-3 text-sm ${darkMode ? 'border-white/10 bg-white/[0.04]' : 'border-slate-200 bg-slate-50'}`}>
          <div className="font-black">{isFreeUser ? `You have ${usage.remaining ?? 0}/${usage.limit ?? settings.freeDailyLimit} free videos left today.` : 'Premium/admin video limit active.'}</div>
          <div className={`mt-1 text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Provider: {settings.provider || 'gemini'} | Model: {settings.model || 'not set'}
          </div>
        </div>
      </div>

      <PlanCards darkMode={darkMode} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(320px,430px)]">
        <section className="space-y-4">
          {adEnabled && <AiVideoAdSlot position="video_pre_generation_ad" enabled={adEnabled} show={flowStarted || isFreeUser} html={settings.videoPreGenerationAdCode} darkMode={darkMode} />}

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
            {spec.requiresImageUpload && spec.capability !== 'video_face_swap' && <UploadBox label={spec.uploadLabel || 'Image'} kind="image" value={inputImage} onChange={setInputImage} darkMode={darkMode} />}
            {spec.requiresVideoUpload && <UploadBox label={spec.uploadLabel || 'Video'} kind="video" value={inputVideo} onChange={setInputVideo} darkMode={darkMode} />}
            {spec.requiresAudioUpload && <UploadBox label="Audio" kind="audio" value={inputAudio} onChange={setInputAudio} darkMode={darkMode} />}
            {spec.requiresSecondUpload && <UploadBox label={spec.secondUploadLabel || 'Second image'} kind="image" value={secondImage} onChange={setSecondImage} darkMode={darkMode} />}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {spec.fields.map(field => (
              <FieldInput key={field.name} field={field} value={values[field.name] || ''} onChange={value => updateField(field.name, value)} darkMode={darkMode} />
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-5">
            <label className="block">
              <span className={`mb-1.5 block text-xs font-black uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Aspect</span>
              <select value={aspectRatio} onChange={event => setAspectRatio(event.target.value)} className={`w-full rounded-xl border px-3 py-2.5 text-sm ${darkMode ? 'border-white/10 bg-slate-950/60 text-white' : 'border-slate-200 bg-white'}`}>
                {aiVideoAspectRatios.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </label>
            <label className="block">
              <span className={`mb-1.5 block text-xs font-black uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Duration</span>
              <select value={durationSeconds} onChange={event => setDurationSeconds(Number(event.target.value))} className={`w-full rounded-xl border px-3 py-2.5 text-sm ${darkMode ? 'border-white/10 bg-slate-950/60 text-white' : 'border-slate-200 bg-white'}`}>
                {aiVideoDurations.filter(item => item <= maxDuration || !isFreeUser).map(item => <option key={item} value={item}>{item}s</option>)}
              </select>
            </label>
            <label className="block">
              <span className={`mb-1.5 block text-xs font-black uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Quality</span>
              <select value={quality} onChange={event => setQuality(event.target.value)} className={`w-full rounded-xl border px-3 py-2.5 text-sm ${darkMode ? 'border-white/10 bg-slate-950/60 text-white' : 'border-slate-200 bg-white'}`}>
                {aiVideoQualities.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </label>
            <label className="block">
              <span className={`mb-1.5 block text-xs font-black uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Style</span>
              <select value={style} onChange={event => setStyle(event.target.value)} className={`w-full rounded-xl border px-3 py-2.5 text-sm ${darkMode ? 'border-white/10 bg-slate-950/60 text-white' : 'border-slate-200 bg-white'}`}>
                {aiVideoStyles.map(item => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label className="block">
              <span className={`mb-1.5 block text-xs font-black uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Motion</span>
              <select value={motion} onChange={event => setMotion(event.target.value)} className={`w-full rounded-xl border px-3 py-2.5 text-sm ${darkMode ? 'border-white/10 bg-slate-950/60 text-white' : 'border-slate-200 bg-white'}`}>
                {aiVideoMotions.map(item => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
          </div>

          <label className="block">
            <span className={`mb-1.5 block text-xs font-black uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Negative prompt optional</span>
            <textarea
              value={negativePrompt}
              onChange={event => setNegativePrompt(event.target.value)}
              rows={2}
              placeholder="Things to avoid: distorted faces, unsafe content, text glitches, watermark, flicker..."
              className={`w-full rounded-xl border px-3 py-2.5 text-sm ${darkMode ? 'border-white/10 bg-slate-950/60 text-white' : 'border-slate-200 bg-white'}`}
            />
          </label>

          {spec.requiresConsent && (
            <label className={`flex items-start gap-3 rounded-2xl border p-4 text-sm ${darkMode ? 'border-cyan-300/20 bg-cyan-300/10 text-cyan-100' : 'border-cyan-200 bg-cyan-50 text-cyan-900'}`}>
              <input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} className="mt-1 h-4 w-4 accent-cyan-500" />
              <span>I confirm I have permission to use these faces/images/videos/audio. This is not celebrity/public figure impersonation, adult/deceptive identity use, scams, political deception, or harmful deepfake use.</span>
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
              disabled={loading || identityToolLocked}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-3 text-sm font-black text-white shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
              Generate video
            </button>
            <button type="button" onClick={() => setPrompt('')} className={`rounded-2xl border px-4 py-3 text-sm font-bold ${darkMode ? 'border-white/10 text-slate-200' : 'border-slate-200 text-slate-700'}`}>
              Clear
            </button>
            {loading && (
              <button type="button" onClick={handleCancel} className="rounded-2xl border border-red-400/40 px-4 py-3 text-sm font-bold text-red-500">
                Cancel
              </button>
            )}
          </div>
        </section>

        <aside className="space-y-4">
          {loading && <AiVideoAdSlot position="video_progress_ad" enabled={adEnabled} show={adEnabled} html={settings.videoProgressAdCode} darkMode={darkMode} />}
          {adEnabled && <AiVideoAdSlot position="video_desktop_side_ad" enabled={adEnabled} show={flowStarted} html={settings.videoDesktopSideAdCode} darkMode={darkMode} compact />}

          <div className={`rounded-3xl border p-4 ${darkMode ? 'border-white/10 bg-white/[0.04]' : 'border-slate-200 bg-slate-50'}`}>
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-black">
                <PlayCircle className="h-5 w-5 text-cyan-500" />
                Video preview
              </div>
              <span className="rounded-full bg-cyan-500/15 px-2 py-1 text-[11px] font-black text-cyan-500">{statusLabel(job?.status)}</span>
            </div>

            {loading ? (
              <div className={`min-h-[300px] rounded-2xl border border-dashed p-5 ${darkMode ? 'border-white/10 bg-slate-950/40' : 'border-slate-300 bg-white'}`}>
                <div className="flex min-h-[210px] flex-col items-center justify-center text-center">
                  <Loader2 className="mb-3 h-8 w-8 animate-spin text-cyan-500" />
                  <div className="font-black">Generating video...</div>
                  <div className={`mt-1 text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{statusLabel(job?.status)} | {job?.progressPercent || 10}%</div>
                  <div className={`mt-4 h-2 w-full overflow-hidden rounded-full ${darkMode ? 'bg-slate-800' : 'bg-slate-200'}`}>
                    <div className="h-full rounded-full bg-cyan-500 transition-all" style={{ width: `${Math.min(100, Math.max(8, job?.progressPercent || 10))}%` }} />
                  </div>
                </div>
              </div>
            ) : job?.outputVideoUrl ? (
              <>
                {adEnabled && <AiVideoAdSlot position="video_result_area_ad" enabled={adEnabled} show html={settings.videoResultAreaAdCode} darkMode={darkMode} />}
                <video src={job.outputVideoUrl} poster={job.thumbnailUrl} controls className="max-h-[420px] w-full rounded-2xl bg-black" />
              </>
            ) : (
              <>
                {job && adEnabled && <AiVideoAdSlot position="video_result_area_ad" enabled={adEnabled} show html={settings.videoResultAreaAdCode} darkMode={darkMode} />}
                <div className={`min-h-[300px] rounded-2xl border border-dashed p-4 text-sm ${darkMode ? 'border-white/10 bg-slate-950/40 text-slate-300' : 'border-slate-300 bg-white text-slate-600'}`}>
                  {job?.text ? (
                    <pre className="whitespace-pre-wrap font-sans leading-6">{job.text}</pre>
                  ) : (
                    <div className="flex h-full min-h-[260px] flex-col items-center justify-center text-center">
                      <Sparkles className="mb-3 h-8 w-8 text-cyan-500" />
                      <div className="font-black">Generated video will appear here</div>
                      <div className="mt-1 text-xs opacity-70">If Veo is unavailable, a professional prompt-only fallback appears here.</div>
                    </div>
                  )}
                </div>
              </>
            )}

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" onClick={handleDownload} disabled={!job} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-black text-white disabled:opacity-50">
                <Download className="h-4 w-4" /> Download
              </button>
              <button type="button" onClick={runGenerate} disabled={loading || !job} className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-black disabled:opacity-50 ${darkMode ? 'border-white/10 text-slate-200' : 'border-slate-200 text-slate-700'}`}>
                <RefreshCw className="h-4 w-4" /> Regenerate
              </button>
              <button type="button" onClick={handleCopy} disabled={!job && !buildPrompt()} className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-black disabled:opacity-50 ${darkMode ? 'border-white/10 text-slate-200' : 'border-slate-200 text-slate-700'}`}>
                <Copy className="h-4 w-4" /> Copy prompt
              </button>
              <button type="button" onClick={handleSave} disabled={!job} className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-black disabled:opacity-50 ${darkMode ? 'border-white/10 text-slate-200' : 'border-slate-200 text-slate-700'}`}>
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
              <li>Free: 2 videos/day, ads, 5 seconds, watermark by default.</li>
              <li>Pro: 20 videos/day, no ads, longer duration options.</li>
              <li>Business: 100 videos/day for commercial workflows.</li>
              <li>Face swap, talking avatar, and lip sync require consent and admin enablement.</li>
            </ul>
          </div>
        </aside>
      </div>

      {adEnabled && <AiVideoAdSlot position="video_related_tools_ad" enabled={adEnabled} show html={settings.videoRelatedToolsAdCode} darkMode={darkMode} />}

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg font-black">My AI Videos</h3>
          <button type="button" onClick={loadHistory} className={`rounded-xl border px-3 py-2 text-xs font-black ${darkMode ? 'border-white/10 text-slate-200' : 'border-slate-200 text-slate-700'}`}>Refresh</button>
        </div>
        {history.length === 0 ? (
          <div className={`rounded-2xl border p-4 text-sm ${darkMode ? 'border-white/10 bg-white/[0.04] text-slate-400' : 'border-slate-200 bg-slate-50 text-slate-600'}`}>Saved video jobs will appear here after successful runs.</div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {history.map(item => (
              <div key={item.id || item.jobId} className={`rounded-2xl border p-3 ${darkMode ? 'border-white/10 bg-white/[0.04]' : 'border-slate-200 bg-white'}`}>
                {item.outputVideoUrl ? <video src={item.outputVideoUrl} poster={item.thumbnailUrl} className="h-36 w-full rounded-xl bg-black object-cover" controls /> : <div className={`flex h-36 items-center justify-center rounded-xl text-center text-xs ${darkMode ? 'bg-slate-950 text-slate-400' : 'bg-slate-100 text-slate-600'}`}>Prompt-only fallback</div>}
                <div className="mt-2 line-clamp-2 text-xs">{item.promptPreview || item.text || 'AI video generation'}</div>
                <div className={`mt-1 text-[11px] ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>{statusLabel(item.status)} | {item.durationSeconds || spec.defaultDuration}s | {item.aspectRatio || spec.defaultAspectRatio}</div>
                <div className="mt-3 flex gap-2">
                  <button type="button" onClick={() => { setJob(item); setNotice('Loaded saved video job.'); }} className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/30 px-2 py-1 text-xs font-bold text-cyan-500">
                    <PlayCircle className="h-3 w-3" /> View
                  </button>
                  <button type="button" onClick={() => handleDeleteHistory(item.id || item.jobId)} className="inline-flex items-center gap-1 rounded-lg border border-red-400/30 px-2 py-1 text-xs font-bold text-red-500">
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {adEnabled && <AiVideoAdSlot position="video_footer_ad" enabled={adEnabled} show html={settings.videoFooterAdCode} darkMode={darkMode} />}
    </div>
  );
}
