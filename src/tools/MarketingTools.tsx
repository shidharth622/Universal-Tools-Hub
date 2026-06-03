import { useEffect, useMemo, useState } from 'react';
import { Copy, Download, Megaphone, Printer, RotateCcw, Save, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { currentStoredCurrency, formatStoredMoney } from '../utils/currency/localizedMoney';
import {
  contentIdeas,
  copywritingFrameworks,
  marketingChannels,
  marketingCurrencies,
  marketingDisclaimer,
  moneySymbol,
  safeReadStorage,
  safeWriteStorage,
  slugify,
  splitList,
  toNumber,
} from '../data/marketingData';

type FieldType = 'text' | 'email' | 'url' | 'number' | 'date' | 'textarea' | 'select';
type Values = Record<string, string>;
type Field = { name: string; label: string; type?: FieldType; options?: string[]; required?: boolean; placeholder?: string };
type ToolConfig = {
  title: string;
  subtitle: string;
  fields: Field[];
  initial: Values;
  required?: string[];
  storageKey?: string;
  note?: string;
  tips?: string[];
  render: (values: Values) => string;
  csv?: (values: Values) => string;
  html?: (values: Values, output: string) => string;
};

const currencyCodes = marketingCurrencies.map(item => item.code);
const currencyField: Field = { name: 'currency', label: 'Currency', type: 'select', options: currencyCodes };
const t = (value?: string, fallback = '') => (value || '').trim() || fallback;
const n = (value?: string | number, fallback = 0) => toNumber(value, fallback);
const pct = (value?: string) => Math.max(0, n(value));
const fmt = (value: number, currency = currentStoredCurrency()) => formatStoredMoney(value, currency);
const rows = (value?: string) => (value || '').split('\n').map(line => line.split('|').map(cell => cell.trim())).filter(row => row.some(Boolean));
const escapeHtml = (input: string) => input.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function downloadFile(name: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function asHtml(title: string, output: string) {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>body{font-family:Arial,sans-serif;max-width:920px;margin:32px auto;padding:0 24px;line-height:1.6;color:#111827}pre{white-space:pre-wrap;font-family:inherit}.box{border:1px solid #ddd;border-radius:12px;padding:20px}</style></head><body><h1>${escapeHtml(title)}</h1><div class="box"><pre>${escapeHtml(output)}</pre></div></body></html>`;
}

function csvFromRows(tableRows: string[][]) {
  return tableRows.map(row => row.map(cell => `"${String(cell || '').replace(/"/g, '""')}"`).join(',')).join('\n');
}

function MarketingTool({ config }: { config: ToolConfig }) {
  const { currency, darkMode } = useApp();
  const initialValues = config.initial.currency ? { ...config.initial, currency } : config.initial;
  const [values, setValues] = useState<Values>(() => config.storageKey ? safeReadStorage(config.storageKey, initialValues) : initialValues);
  const output = useMemo(() => config.render(values), [config, values]);
  const [edited, setEdited] = useState(output);
  const [message, setMessage] = useState('');

  useEffect(() => setEdited(output), [output]);

  const errors = useMemo(() => {
    const next: string[] = [];
    (config.required || []).forEach(key => {
      if (!t(values[key])) next.push(`Please enter ${config.fields.find(field => field.name === key)?.label.toLowerCase() || key}.`);
    });
    config.fields.forEach(field => {
      const value = values[field.name];
      if (field.type === 'url' && value && !/^https?:\/\/.+\..+/i.test(value)) next.push('Please enter a valid URL.');
      if (field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) next.push('Please enter a valid email address.');
      if (field.type === 'number' && value && Number(value) < 0) next.push(`${field.label} cannot be negative.`);
    });
    return next;
  }, [config.fields, config.required, values]);

  const update = (name: string, value: string) => setValues(current => ({ ...current, [name]: value }));
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(edited);
      setMessage('Copied.');
    } catch {
      setMessage('Copy failed. Select the preview text and copy manually.');
    }
  };
  const print = () => {
    const popup = window.open('', '_blank');
    if (!popup) {
      window.print();
      return;
    }
    popup.document.write(config.html ? config.html(values, edited) : asHtml(config.title, edited));
    popup.document.close();
    popup.focus();
    popup.print();
  };
  const save = () => {
    if (!config.storageKey) return;
    setMessage(safeWriteStorage(config.storageKey, values) ? 'Draft saved in this browser only.' : 'Could not save in this browser.');
  };
  const clear = () => {
    if (config.storageKey) localStorage.removeItem(config.storageKey);
    setValues(initialValues);
    setMessage('Saved draft cleared.');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-6">
        <div className={`mb-2 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold uppercase ${darkMode ? 'bg-fuchsia-500/20 text-fuchsia-200' : 'bg-fuchsia-50 text-fuchsia-700'}`}>
          <Megaphone className="h-4 w-4" /> Marketing Tools
        </div>
        <h1 className={`text-3xl font-extrabold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{config.title}</h1>
        <p className={`mt-2 max-w-3xl text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{config.subtitle}</p>
        <p className={`mt-3 rounded-2xl border p-3 text-sm ${darkMode ? 'border-amber-500/30 bg-amber-500/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>{config.note || marketingDisclaimer}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.9fr)]">
        <section className={`rounded-2xl border p-4 sm:p-5 ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Campaign inputs</h2>
            {config.storageKey && <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Saved in this browser only.</span>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {config.fields.map(field => (
              <label key={field.name} className={field.type === 'textarea' ? 'sm:col-span-2' : ''}>
                <span className={`mb-1 block text-sm font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{field.label}{field.required ? ' *' : ''}</span>
                {field.type === 'textarea' ? (
                  <textarea value={values[field.name] || ''} onChange={event => update(field.name, event.target.value)} placeholder={field.placeholder} className={`min-h-[96px] w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-fuchsia-500 ${darkMode ? 'border-gray-700 bg-gray-900 text-white' : 'border-gray-300 bg-white text-gray-900'}`} />
                ) : field.type === 'select' ? (
                  <select value={values[field.name] || ''} onChange={event => update(field.name, event.target.value)} className={`w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-fuchsia-500 ${darkMode ? 'border-gray-700 bg-gray-900 text-white' : 'border-gray-300 bg-white text-gray-900'}`}>
                    {(field.options || []).map(option => <option key={option} value={option}>{option}</option>)}
                  </select>
                ) : (
                  <input type={field.type || 'text'} value={values[field.name] || ''} onChange={event => update(field.name, event.target.value)} placeholder={field.placeholder} className={`w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-fuchsia-500 ${darkMode ? 'border-gray-700 bg-gray-900 text-white' : 'border-gray-300 bg-white text-gray-900'}`} />
                )}
              </label>
            ))}
          </div>
          {errors.length > 0 && (
            <div className={`mt-4 rounded-xl border p-3 text-sm ${darkMode ? 'border-red-500/30 bg-red-500/10 text-red-100' : 'border-red-200 bg-red-50 text-red-700'}`}>
              {errors.slice(0, 4).map(error => <div key={error}>{error}</div>)}
            </div>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            {config.storageKey && (
              <>
                <button type="button" onClick={save} className="inline-flex items-center gap-2 rounded-xl bg-fuchsia-600 px-4 py-2 text-sm font-bold text-white hover:bg-fuchsia-700"><Save className="h-4 w-4" />Save draft</button>
                <button type="button" onClick={clear} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><Trash2 className="h-4 w-4" />Clear saved</button>
              </>
            )}
            <button type="button" onClick={() => { setValues(initialValues); setMessage('Form reset.'); }} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><RotateCcw className="h-4 w-4" />Reset</button>
          </div>
        </section>

        <aside className={`rounded-2xl border p-4 sm:p-5 lg:sticky lg:top-24 lg:self-start ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Live preview</h2>
            <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{edited.length} chars</span>
          </div>
          <textarea aria-label={`${config.title} editable result`} value={edited} onChange={event => setEdited(event.target.value)} className={`min-h-[420px] w-full rounded-2xl border p-4 text-sm leading-6 outline-none focus:ring-2 focus:ring-fuchsia-500 ${darkMode ? 'border-gray-700 bg-gray-950 text-gray-100' : 'border-gray-200 bg-gray-50 text-gray-800'}`} />
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" onClick={copy} className="inline-flex items-center justify-center gap-2 rounded-xl bg-fuchsia-600 px-3 py-2 text-sm font-bold text-white hover:bg-fuchsia-700"><Copy className="h-4 w-4" />Copy</button>
            <button type="button" onClick={() => downloadFile(`${slugify(config.title)}.txt`, edited, 'text/plain')} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><Download className="h-4 w-4" />TXT</button>
            {config.csv ? (
              <button type="button" onClick={() => downloadFile(`${slugify(config.title)}.csv`, config.csv?.(values) || '', 'text/csv')} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><Download className="h-4 w-4" />CSV</button>
            ) : (
              <button type="button" onClick={() => downloadFile(`${slugify(config.title)}.html`, config.html ? config.html(values, edited) : asHtml(config.title, edited), 'text/html')} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><Download className="h-4 w-4" />HTML</button>
            )}
            <button type="button" onClick={print} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><Printer className="h-4 w-4" />Print</button>
          </div>
          {message && <p className={`mt-3 text-sm ${darkMode ? 'text-fuchsia-200' : 'text-fuchsia-700'}`}>{message}</p>}
        </aside>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <InfoCard title="How to use" items={['Enter your campaign, audience, offer, or metric details.', 'Review the live preview and edit the result if needed.', 'Copy, download, export, print, or save supported drafts locally.']} />
        <InfoCard title="Logic used" items={config.tips || ['Uses local templates, copywriting frameworks, and transparent formulas.', 'No live ad platform, keyword, CPC, CPM, CTR, or competitor data is claimed.', 'Connect backend APIs later for real ad account data and AI optimization.']} />
        <InfoCard title="Marketing tips" items={['Pair each message with one clear audience, pain point, offer, and CTA.', 'Use UTM links consistently so campaigns can be measured later.', 'Treat calculator results as planning estimates from your assumptions.']} />
      </div>
      <FAQ title={config.title} />
    </div>
  );
}

function InfoCard({ title, items }: { title: string; items: string[] }) {
  const { darkMode } = useApp();
  return (
    <div className={`rounded-2xl border p-5 ${darkMode ? 'border-gray-700 bg-gray-800 text-gray-300' : 'border-gray-200 bg-white text-gray-700'}`}>
      <h2 className={`mb-3 text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{title}</h2>
      <ul className="space-y-2 text-sm">{items.map(item => <li key={item} className="flex gap-2"><span className="text-fuchsia-500">-</span><span>{item}</span></li>)}</ul>
    </div>
  );
}

function FAQ({ title }: { title: string }) {
  const { darkMode } = useApp();
  const faqs = [
    ['Are these AI generated?', 'No. These tools use local templates and formulas unless a real AI/backend integration is added later.'],
    ['Are ad metrics live?', 'No. Calculators use user-entered values and transparent formulas. Live ad data requires platform APIs.'],
    ['Can I download results?', 'Yes. Results support copy and TXT download. Calendars support CSV, and plans or press releases support HTML/print.'],
    ['Is my data saved?', 'Only selected tools use browser localStorage. Cloud saving requires backend and login support.'],
  ];
  return (
    <section className={`mt-8 rounded-2xl border p-5 ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
      <h2 className={`mb-4 text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{title} FAQ</h2>
      <div className="grid gap-3 md:grid-cols-2">
        {faqs.map(([q, a]) => (
          <div key={q} className={`rounded-xl border p-4 ${darkMode ? 'border-gray-700 bg-gray-900/60 text-gray-300' : 'border-gray-200 bg-gray-50 text-gray-700'}`}>
            <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{q}</h3>
            <p className="mt-1 text-sm">{a}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const make = (title: string, subtitle: string, fields: Field[], initial: Values, required: string[], render: (values: Values) => string, extra: Partial<ToolConfig> = {}): ToolConfig => ({
  title,
  subtitle,
  fields,
  initial,
  required,
  render,
  ...extra,
});

const frameworkCopy = (v: Values, framework: string, index: number) => {
  const product = t(v.product, 'your offer');
  const audience = t(v.audience, 'your audience');
  const benefit = t(v.benefit, 'a better result');
  const pain = t(v.pain, 'the current problem');
  const offer = t(v.offer, 'a clear offer');
  const cta = t(v.cta, 'Get started');
  const map: Record<string, string> = {
    AIDA: `Headline: ${benefit} for ${audience}\nPrimary text: Struggling with ${pain}? ${product} helps you get ${benefit}. ${offer}.\nCTA: ${cta}`,
    PAS: `Headline: Stop ${pain}\nPrimary text: ${pain} slows ${audience} down. ${product} solves it with ${benefit}. Claim ${offer} today.\nCTA: ${cta}`,
    BAB: `Headline: From ${pain} to ${benefit}\nPrimary text: Before: ${pain}. After: ${benefit}. Bridge: ${product} plus ${offer}.\nCTA: ${cta}`,
    '4U': `Headline: Useful ${benefit}\nPrimary text: Get an urgent, unique, ultra-specific way to achieve ${benefit} with ${product}. ${offer}.\nCTA: ${cta}`,
  };
  return `Variation ${index + 1} - ${framework}\n${map[framework] || `Headline: ${product} for ${audience}\nPrimary text: ${product} helps with ${pain} so you can get ${benefit}. ${offer}.\nCTA: ${cta}`}\nShort version: ${product}: ${benefit}. ${cta}.`;
};

const generatorConfigs: Record<string, ToolConfig> = {
  plan: make('Marketing Plan Generator', 'Generate a structured marketing plan for a business, product, service, or campaign.', [
    { name: 'business', label: 'Business name', required: true },
    { name: 'industry', label: 'Industry/niche' },
    { name: 'product', label: 'Product/service', required: true },
    { name: 'audience', label: 'Target audience', required: true },
    { name: 'goal', label: 'Marketing goal', type: 'select', options: ['brand awareness', 'leads', 'sales', 'app installs', 'website traffic', 'local customers', 'community growth'] },
    { name: 'budget', label: 'Monthly budget', type: 'number' },
    { name: 'timeline', label: 'Timeline', type: 'select', options: ['7 days', '30 days', '60 days', '90 days'] },
    { name: 'channels', label: 'Channels', type: 'textarea', placeholder: marketingChannels.join(', ') },
    { name: 'tone', label: 'Tone', type: 'select', options: ['simple', 'professional', 'aggressive growth', 'premium', 'startup-style'] },
    currencyField,
  ], { goal: 'leads', timeline: '30 days', tone: 'professional', currency: 'INR', channels: 'SEO\nGoogle Ads\nInstagram\nEmail' }, ['business', 'product', 'audience'], v => {
    const channels = splitList(v.channels || 'SEO, Email, Instagram');
    const split = channels.map((channel, i) => `- ${channel}: ${Math.round(100 / Math.max(channels.length, 1))}% focus, ${fmt(n(v.budget) / Math.max(channels.length, 1), v.currency)} budget`).join('\n');
    return `Marketing Plan for ${t(v.business)}\n\nObjective:\nGrow ${t(v.goal)} for ${t(v.product)} over ${t(v.timeline)}.\n\nTarget audience:\n${t(v.audience)} in ${t(v.industry, 'your niche')}.\n\nPositioning:\nA ${t(v.tone)} message that frames ${t(v.product)} as the practical solution for ${t(v.audience)}.\n\nChannel strategy:\n${channels.map(channel => `- ${channel}: publish focused campaigns for ${t(v.goal)}.`).join('\n')}\n\nContent strategy:\n- Educational posts that explain the problem.\n- Proof posts that show outcomes.\n- Offer posts with a clear CTA.\n\nPaid ads strategy:\nStart with small tests, compare CTR, CPA, and conversion rate, then scale winners.\n\nBudget split:\n${split}\n\nWeekly action plan:\n- Week 1: audience research, offer, landing page, tracking.\n- Week 2: publish content and launch initial tests.\n- Week 3: optimize creatives, landing page, and audiences.\n- Week 4: scale winning channels and document learnings.\n\nKPIs:\nTraffic, leads, conversion rate, CPA, ROAS, email signups, sales.\n\nTools needed:\nUTM links, analytics, landing page, email tool, creative tracker.\n\nRisk and optimization plan:\nReview low CTR creatives, weak landing page conversion, high CPA, and unclear offer messaging.`;
  }, { storageKey: 'marketing-plan-draft' }),
  adCopy: make('Ad Copy Generator', 'Generate ad copy variations using local copywriting frameworks.', [
    { name: 'product', label: 'Product/service', required: true },
    { name: 'audience', label: 'Target audience', required: true },
    { name: 'benefit', label: 'Main benefit' },
    { name: 'pain', label: 'Pain point' },
    { name: 'offer', label: 'Offer/discount' },
    { name: 'platform', label: 'Platform', type: 'select', options: ['Google Ads', 'Facebook Ads', 'Instagram Ads', 'TikTok Ads', 'YouTube Ads', 'LinkedIn Ads', 'WhatsApp', 'General'] },
    { name: 'tone', label: 'Tone', type: 'select', options: ['professional', 'friendly', 'premium', 'urgent', 'emotional', 'direct'] },
    { name: 'length', label: 'Copy length', type: 'select', options: ['short', 'medium', 'detailed'] },
  ], { platform: 'General', tone: 'professional', length: 'medium' }, ['product', 'audience'], v => copywritingFrameworks.slice(0, 5).map((fw, i) => frameworkCopy(v, fw, i)).join('\n\n')),
  google: make('Google Ads Headline Generator', 'Generate PPC headlines and descriptions with character counts.', [
    { name: 'product', label: 'Product/service', required: true },
    { name: 'keyword', label: 'Main keyword', required: true },
    { name: 'location', label: 'Location optional' },
    { name: 'offer', label: 'Offer' },
    { name: 'benefit', label: 'Benefit' },
    { name: 'brand', label: 'Brand name' },
    { name: 'tone', label: 'Tone', type: 'select', options: ['direct', 'professional', 'urgent', 'local', 'premium'] },
  ], { tone: 'direct' }, ['product', 'keyword'], v => {
    const base = [t(v.keyword), t(v.product), t(v.offer), t(v.benefit), t(v.location), t(v.brand)].filter(Boolean);
    const headlines = Array.from({ length: 15 }, (_, i) => `${base[i % base.length] || t(v.product)} ${['Now', 'Online', 'Today', 'Deals', 'Experts'][i % 5]}`.trim().slice(0, 38));
    const desc = Array.from({ length: 6 }, (_, i) => `${t(v.product)} helps ${t(v.keyword)} buyers get ${t(v.benefit, 'better results')}. ${t(v.offer, 'Start today')}.`.slice(0, 110));
    return `Headlines (target up to 30 characters):\n${headlines.map(h => `- ${h} (${h.length}/30)${h.length > 30 ? ' - too long, shorten before publishing' : ''}`).join('\n')}\n\nDescriptions (target up to 90 characters):\n${desc.map(d => `- ${d} (${d.length}/90)${d.length > 90 ? ' - too long, shorten before publishing' : ''}`).join('\n')}\n\nCTA options:\n- Learn More\n- Get Quote\n- Shop Now\n- Book Today\n\nReview ad platform policies before publishing.`;
  }),
  facebook: make('Facebook Ads Copy Generator', 'Generate Meta/Facebook ad copy variations.', [
    { name: 'product', label: 'Product/service', required: true },
    { name: 'audience', label: 'Audience', required: true },
    { name: 'problem', label: 'Problem' },
    { name: 'benefit', label: 'Benefit' },
    { name: 'offer', label: 'Offer' },
    { name: 'cta', label: 'CTA' },
    { name: 'tone', label: 'Tone', type: 'select', options: ['friendly', 'emotional', 'direct', 'premium', 'storytelling'] },
    { name: 'objective', label: 'Objective', type: 'select', options: ['traffic', 'leads', 'sales', 'engagement', 'awareness'] },
  ], { tone: 'friendly', objective: 'leads' }, ['product', 'audience'], v => `Primary text:\n${t(v.audience)}: tired of ${t(v.problem, 'slow results')}? ${t(v.product)} helps you get ${t(v.benefit, 'a better outcome')}. ${t(v.offer, 'Try it today')}.\n\nHeadline: ${t(v.product)} for ${t(v.audience)}\nDescription: Built for ${t(v.objective)} with a ${t(v.tone)} tone.\nCTA: ${t(v.cta, 'Learn More')}\n\n5 variations:\n${Array.from({ length: 5 }, (_, i) => `- ${frameworkCopy({ ...v, pain: v.problem }, copywritingFrameworks[i], i).replace(/\n/g, ' ')}`).join('\n')}`),
  instagram: make('Instagram Ad Caption Generator', 'Generate Instagram ad captions and hashtag sets.', [
    { name: 'product', label: 'Product/service', required: true },
    { name: 'audience', label: 'Audience', required: true },
    { name: 'benefit', label: 'Benefit' },
    { name: 'offer', label: 'Offer' },
    { name: 'voice', label: 'Brand voice' },
    { name: 'style', label: 'Caption style', type: 'select', options: ['short', 'storytelling', 'emoji-rich', 'luxury', 'direct response'] },
    { name: 'hashtags', label: 'Hashtags yes/no', type: 'select', options: ['yes', 'no'] },
  ], { style: 'direct response', hashtags: 'yes' }, ['product', 'audience'], v => {
    const tags = `#${slugify(t(v.product)).replace(/-/g, '')} #marketing #${slugify(t(v.audience)).replace(/-/g, '')}`;
    return `10 caption options:\n${Array.from({ length: 10 }, (_, i) => `- ${t(v.product)} helps ${t(v.audience)} get ${t(v.benefit, 'better results')}. ${t(v.offer, 'Tap to learn more')}. (${t(v.style)} #${i + 1})`).join('\n')}\n\nCTA line: Tap now to ${t(v.offer, 'get started')}.\nHashtag set: ${v.hashtags === 'yes' ? tags : 'Hashtags disabled'}\nShort ad caption: ${t(v.product)} for ${t(v.audience)}. ${t(v.benefit)}.\nLong caption: If ${t(v.audience)} wants ${t(v.benefit, 'a better outcome')}, ${t(v.product)} is built to help. ${t(v.offer, '')}`;
  }),
  tiktok: make('TikTok Ad Script Generator', 'Generate short video ad scripts for TikTok-style campaigns.', [
    { name: 'product', label: 'Product/service', required: true },
    { name: 'audience', label: 'Target audience', required: true },
    { name: 'hook', label: 'Hook angle', type: 'select', options: ['problem', 'curiosity', 'transformation', 'testimonial', 'offer', 'comparison'] },
    { name: 'length', label: 'Video length', type: 'select', options: ['15 seconds', '30 seconds', '60 seconds'] },
    { name: 'cta', label: 'CTA' },
    { name: 'tone', label: 'Tone', type: 'select', options: ['funny', 'direct', 'trendy', 'educational', 'UGC style'] },
  ], { hook: 'problem', length: '30 seconds', tone: 'UGC style' }, ['product', 'audience'], v => `Hook: ${t(v.audience)}, stop ignoring this ${t(v.hook)}.\n\nScene-by-scene script:\n1. Open with the problem in the first 2 seconds.\n2. Show ${t(v.product)} solving it visually.\n3. Add proof, quick benefit, or comparison.\n4. End with ${t(v.cta, 'try it today')}.\n\nVoiceover:\n"If you are ${t(v.audience)} and want a better way, ${t(v.product)} helps you move faster."\n\nOn-screen text:\n- Problem\n- Simple fix\n- Result\n- ${t(v.cta, 'Start now')}\n\nShot ideas:\nBefore/after, screen recording, customer POV, quick demo, offer frame.`),
  youtube: make('YouTube Ad Script Generator', 'Generate YouTube ad scripts for skippable, non-skippable, bumper, or demo ads.', [
    { name: 'product', label: 'Product/service', required: true },
    { name: 'audience', label: 'Audience' },
    { name: 'problem', label: 'Problem' },
    { name: 'solution', label: 'Solution' },
    { name: 'proof', label: 'Proof/benefit' },
    { name: 'offer', label: 'Offer' },
    { name: 'length', label: 'Video length', type: 'select', options: ['15 seconds', '30 seconds', '60 seconds', '2 minutes'] },
    { name: 'type', label: 'Ad type', type: 'select', options: ['skippable', 'non-skippable', 'bumper', 'product demo'] },
  ], { length: '30 seconds', type: 'skippable' }, ['product'], v => `Opening hook:\n${t(v.problem, 'Need a better way')}? Do not skip this.\n\nScript:\n${t(v.audience, 'Customers')} often face ${t(v.problem, 'this problem')}. ${t(v.product)} gives them ${t(v.solution, 'a clear solution')}. ${t(v.proof, 'It is simple to use and easy to test')}. ${t(v.offer, 'Start today')}.\n\nVisual direction:\nProblem shot -> product demo -> benefit proof -> offer screen.\n\nCTA: Click to learn more.\nEnd screen text: ${t(v.product)} - ${t(v.offer, 'Get started')}`),
  landing: make('Landing Page Copy Generator', 'Generate landing page sections with hero, benefits, proof, FAQs, and final CTA.', [
    { name: 'product', label: 'Product/service', required: true },
    { name: 'audience', label: 'Target audience', required: true },
    { name: 'problem', label: 'Main problem' },
    { name: 'benefit', label: 'Main benefit' },
    { name: 'features', label: 'Features', type: 'textarea' },
    { name: 'proof', label: 'Proof/testimonials optional', type: 'textarea' },
    { name: 'offer', label: 'Offer' },
    { name: 'cta', label: 'CTA' },
    { name: 'tone', label: 'Tone', type: 'select', options: ['SaaS', 'e-commerce', 'agency', 'local business', 'premium', 'simple'] },
  ], { tone: 'SaaS' }, ['product', 'audience'], v => `Hero headline:\n${t(v.benefit, 'Get better results')} with ${t(v.product)}\n\nSubheadline:\nBuilt for ${t(v.audience)} who want to solve ${t(v.problem, 'their biggest growth problem')} without extra complexity.\n\nCTA: ${t(v.cta, 'Start now')}\n\nBenefits:\n${splitList(v.features).map(feature => `- ${feature}: helps deliver ${t(v.benefit, 'better outcomes')}`).join('\n') || '- Add features to generate benefit bullets'}\n\nHow it works:\n1. Choose your goal.\n2. Use ${t(v.product)}.\n3. Track results and improve.\n\nSocial proof block:\n${t(v.proof, 'Add customer proof, testimonials, metrics, or trust badges here.')}\n\nFAQ ideas:\n- Who is this for?\n- How fast can I start?\n- What results should I track?\n\nFinal CTA:\n${t(v.offer, 'Try it today')} - ${t(v.cta, 'Get started')}.`),
};

const emailCtaConfigs: Record<string, ToolConfig> = {
  subject: make('Email Subject Line Generator', 'Generate email subject lines, preview text ideas, and spam-risk tips.', [
    { name: 'purpose', label: 'Email purpose', type: 'select', options: ['sale', 'newsletter', 'launch', 'abandoned cart', 'welcome', 'follow-up', 'webinar', 'cold outreach'] },
    { name: 'product', label: 'Product/service', required: true },
    { name: 'audience', label: 'Audience' },
    { name: 'offer', label: 'Offer' },
    { name: 'tone', label: 'Tone', type: 'select', options: ['curiosity', 'urgent', 'professional', 'friendly', 'premium', 'short'] },
    { name: 'count', label: 'Number of lines', type: 'select', options: ['10', '20', '30'] },
  ], { purpose: 'sale', tone: 'curiosity', count: '10' }, ['product'], v => {
    const subjects = Array.from({ length: n(v.count, 10) }, (_, i) => `${['Quick idea:', 'For you:', 'New:', 'Last chance:', 'Simple fix:'][i % 5]} ${t(v.product)} ${t(v.offer, '').slice(0, 24)}`.trim());
    return `Subject lines:\n${subjects.map(s => `- ${s} (${s.length} chars)`).join('\n')}\n\nPreview text ideas:\n- A quick update for ${t(v.audience, 'your audience')}.\n- See how ${t(v.product)} can help.\n\nSpam-risk tips:\nAvoid all-caps, too many symbols, misleading urgency, and unsupported claims.`;
  }),
  emailCampaign: make('Email Campaign Generator', 'Generate a multi-email campaign sequence.', [
    { name: 'goal', label: 'Campaign goal', type: 'select', options: ['welcome', 'product launch', 'abandoned cart', 'lead nurture', 'reactivation', 'sale', 'webinar'] },
    { name: 'product', label: 'Product/service', required: true },
    { name: 'audience', label: 'Audience' },
    { name: 'offer', label: 'Offer' },
    { name: 'count', label: 'Number of emails', type: 'select', options: ['3', '5', '7'] },
    { name: 'tone', label: 'Tone' },
  ], { goal: 'lead nurture', count: '5', tone: 'professional' }, ['product'], v => Array.from({ length: n(v.count, 5) }, (_, i) => `Email ${i + 1}\nSubject: ${t(v.goal)} email ${i + 1} for ${t(v.product)}\nPreview text: A useful next step for ${t(v.audience, 'your audience')}.\nBody: Share one clear idea, explain why it matters, connect it to ${t(v.product)}, and mention ${t(v.offer, 'the next step')}.\nCTA: Learn more`).join('\n\n')),
  cta: make('CTA Generator', 'Generate call-to-action text for buttons, emails, landing pages, and social posts.', [
    { name: 'goal', label: 'Goal', type: 'select', options: ['buy now', 'sign up', 'download', 'book call', 'learn more', 'get quote', 'subscribe', 'contact us'] },
    { name: 'product', label: 'Product/service', required: true },
    { name: 'audience', label: 'Audience' },
    { name: 'tone', label: 'Tone', type: 'select', options: ['urgent', 'friendly', 'premium', 'simple', 'bold'] },
    { name: 'length', label: 'CTA length', type: 'select', options: ['short', 'medium', 'button text', 'full sentence'] },
  ], { goal: 'sign up', tone: 'simple', length: 'button text' }, ['product'], v => {
    const verbs = ['Start', 'Get', 'Try', 'Claim', 'Book', 'See', 'Unlock', 'Join', 'Download', 'Create'];
    return `30 CTA options:\n${Array.from({ length: 30 }, (_, i) => `- ${verbs[i % verbs.length]} ${t(v.goal)} for ${t(v.product)}`).join('\n')}\n\nButton CTA: ${verbs[0]} Now\nEmail CTA: Click here to ${t(v.goal)}.\nLanding page CTA: ${verbs[1]} ${t(v.product)} today.\nSocial CTA: DM us to ${t(v.goal)}.`;
  }),
  campaignName: make('Campaign Name Generator', 'Generate campaign name ideas, hashtag-style names, and internal names.', [
    { name: 'brand', label: 'Brand/business name', required: true },
    { name: 'goal', label: 'Campaign goal' },
    { name: 'season', label: 'Season/event optional' },
    { name: 'product', label: 'Product/service' },
    { name: 'style', label: 'Style', type: 'select', options: ['professional', 'creative', 'festive', 'premium', 'startup', 'short'] },
  ], { style: 'creative' }, ['brand'], v => `25 campaign name ideas:\n${Array.from({ length: 25 }, (_, i) => `- ${t(v.brand)} ${t(v.season, t(v.goal, 'Growth'))} ${['Sprint', 'Boost', 'Wave', 'Launch', 'Drive'][i % 5]}`).join('\n')}\n\nHashtag style names:\n#${slugify(`${t(v.brand)} ${t(v.goal)}`).replace(/-/g, '')}\n#${slugify(`${t(v.product)} ${t(v.season)}`).replace(/-/g, '')}\n\nInternal campaign names:\n${slugify(`${t(v.brand)}-${t(v.goal)}-${t(v.season, 'campaign')}`).toUpperCase()}`),
};

const strategyConfigs: Record<string, ToolConfig> = {
  persona: make('Buyer Persona Generator', 'Create a detailed buyer persona card for marketing and messaging.', [
    { name: 'product', label: 'Product/service', required: true },
    { name: 'age', label: 'Target age' },
    { name: 'location', label: 'Location' },
    { name: 'income', label: 'Income level' },
    { name: 'profession', label: 'Profession' },
    { name: 'goals', label: 'Goals', type: 'textarea' },
    { name: 'pains', label: 'Pain points', type: 'textarea' },
    { name: 'motivation', label: 'Buying motivation' },
    { name: 'objections', label: 'Objections', type: 'textarea' },
    { name: 'channels', label: 'Favorite channels' },
    { name: 'decision', label: 'Decision maker', type: 'select', options: ['self', 'family', 'manager', 'business owner'] },
  ], { decision: 'self' }, ['product'], v => `Persona name: ${t(v.profession, 'Growth-minded Buyer')} ${t(v.age, '')}\n\nDemographics:\nLocation: ${t(v.location)}\nIncome: ${t(v.income)}\nProfession: ${t(v.profession)}\nDecision maker: ${t(v.decision)}\n\nGoals:\n${splitList(v.goals).map(item => `- ${item}`).join('\n')}\n\nPain points:\n${splitList(v.pains).map(item => `- ${item}`).join('\n')}\n\nMotivations: ${t(v.motivation)}\nObjections:\n${splitList(v.objections).map(item => `- ${item}`).join('\n')}\n\nMessaging angle:\nShow how ${t(v.product)} solves their pains and helps reach their goals.\n\nBest channels: ${t(v.channels)}\nContent ideas: comparison, checklist, proof, FAQ, demo.`),
  avatar: make('Customer Avatar Generator', 'Create an ideal customer avatar with story, triggers, and offer angle.', [
    { name: 'business', label: 'Business type' },
    { name: 'product', label: 'Product/service', required: true },
    { name: 'traits', label: 'Best customer traits', type: 'textarea' },
    { name: 'problems', label: 'Customer problems', type: 'textarea' },
    { name: 'budget', label: 'Budget level' },
    { name: 'trigger', label: 'Purchase trigger' },
    { name: 'fears', label: 'Customer fears', type: 'textarea' },
    { name: 'outcome', label: 'Desired outcome' },
  ], {}, ['product'], v => `Avatar summary:\nBest-fit customers for ${t(v.product)} are ${t(v.traits, 'motivated buyers')} with ${t(v.budget, 'a defined budget')}.\n\nCustomer story:\nThey currently face ${t(v.problems)} and want ${t(v.outcome, 'a better result')}.\n\nBuying triggers:\n${t(v.trigger, 'clear pain, urgent need, and visible value')}\n\nMarketing message:\n${t(v.product)} helps you move from ${t(v.problems, 'friction')} to ${t(v.outcome, 'confidence')}.\n\nOffer angle:\nReduce risk, show proof, and make the first step easy.`),
  leadMagnet: make('Lead Magnet Idea Generator', 'Generate lead magnet ideas with value promises and opt-in CTAs.', [
    { name: 'niche', label: 'Niche', required: true },
    { name: 'audience', label: 'Target audience', required: true },
    { name: 'problem', label: 'Problem' },
    { name: 'outcome', label: 'Desired outcome' },
    { name: 'format', label: 'Format', type: 'select', options: ['ebook', 'checklist', 'template', 'calculator', 'webinar', 'email course', 'free trial', 'coupon'] },
    { name: 'stage', label: 'Funnel stage', type: 'select', options: ['awareness', 'consideration', 'conversion'] },
  ], { format: 'checklist', stage: 'awareness' }, ['niche', 'audience'], v => `20 lead magnet ideas:\n${Array.from({ length: 20 }, (_, i) => `- ${t(v.format)}: ${['Checklist', 'Guide', 'Template', 'Planner', 'Swipe File'][i % 5]} for ${t(v.audience)} to solve ${t(v.problem, 'a key problem')} and get ${t(v.outcome, 'a better result')}`).join('\n')}\n\nOpt-in CTA: Get the free ${t(v.format)}\nDelivery format: ${t(v.format)} for ${t(v.stage)} stage leads.`),
  funnel: make('Sales Funnel Generator', 'Create a sales funnel plan with stages, offers, requirements, and KPIs.', [
    { name: 'product', label: 'Product/service', required: true },
    { name: 'price', label: 'Price range' },
    { name: 'audience', label: 'Target audience' },
    { name: 'traffic', label: 'Traffic source' },
    { name: 'goal', label: 'Funnel goal', type: 'select', options: ['leads', 'sales', 'consultation booking', 'webinar', 'subscription'] },
    { name: 'type', label: 'Funnel type', type: 'select', options: ['simple', 'lead magnet', 'webinar', 'tripwire', 'e-commerce', 'SaaS trial'] },
  ], { goal: 'leads', type: 'lead magnet' }, ['product'], v => `Sales funnel for ${t(v.product)}\n\nStage 1 - Traffic:\nSource: ${t(v.traffic, 'organic and paid traffic')}\nOffer: useful content for ${t(v.audience, 'target buyers')}\nKPI: CTR and landing page visits\n\nStage 2 - Capture:\nOffer: ${t(v.type)} entry offer\nRequirements: landing page, form, UTM tracking\nKPI: conversion rate and CPL\n\nStage 3 - Nurture:\nOffer: emails, retargeting, proof, FAQs\nKPI: reply rate, email clicks, demo bookings\n\nStage 4 - Conversion:\nOffer: ${t(v.price, 'clear price')} package for ${t(v.product)}\nCTA: Buy, book, subscribe, or request quote\nKPI: CPA, ROAS, revenue\n\nOptimization tips:\nTest headline, offer, CTA, proof block, and audience targeting.`),
  abTest: make('A/B Test Idea Generator', 'Generate A/B testing ideas with hypothesis, variants, metric, and priority.', [
    { name: 'area', label: 'Test area', type: 'select', options: ['ad copy', 'landing page', 'email subject', 'pricing', 'CTA', 'checkout', 'product page'] },
    { name: 'goal', label: 'Goal', type: 'select', options: ['CTR', 'conversion', 'leads', 'sales', 'retention'] },
    { name: 'problem', label: 'Current problem', type: 'textarea' },
    { name: 'audience', label: 'Audience' },
  ], { area: 'landing page', goal: 'conversion' }, [], v => `15 A/B test ideas:\n${Array.from({ length: 15 }, (_, i) => `- Test ${t(v.area)} idea ${i + 1}\n  Hypothesis: Changing the ${t(v.area)} will improve ${t(v.goal)} for ${t(v.audience, 'the audience')}.\n  Variant A: Current version addressing ${t(v.problem, 'current message')}.\n  Variant B: New version with clearer benefit, proof, or CTA.\n  Metric to track: ${t(v.goal)}\n  Priority: ${i < 5 ? 'High' : i < 10 ? 'Medium' : 'Low'}`).join('\n')}`, { csv: v => csvFromRows([['Idea', 'Hypothesis', 'Variant A', 'Variant B', 'Metric', 'Priority'], ...Array.from({ length: 15 }, (_, i) => [`Test ${v.area} ${i + 1}`, `Improve ${v.goal}`, 'Current', 'New clearer version', v.goal, i < 5 ? 'High' : 'Medium'])]) }),
};

const calendarConfigs: Record<string, ToolConfig> = {
  marketingCalendar: make('Marketing Calendar Generator', 'Create a date-wise campaign calendar with tasks and channel plans.', [
    { name: 'business', label: 'Business type', required: true },
    { name: 'goal', label: 'Campaign goal' },
    { name: 'platforms', label: 'Platforms', type: 'textarea' },
    { name: 'timeline', label: 'Timeline', type: 'select', options: ['7 days', '14 days', '30 days', '90 days'] },
    { name: 'frequency', label: 'Posting frequency' },
    { name: 'types', label: 'Content types', type: 'textarea' },
  ], { timeline: '30 days', platforms: 'Instagram\nEmail\nGoogle Ads', types: 'blog\nreels\nemail\noffers' }, ['business'], v => {
    const days = n(v.timeline?.split(' ')[0], 30);
    const platforms = splitList(v.platforms || 'Instagram, Email');
    const types = splitList(v.types || 'post, email');
    return Array.from({ length: days }, (_, i) => `Day ${i + 1}: ${platforms[i % platforms.length]} - ${types[i % types.length]} - ${contentIdeas[i % contentIdeas.length]} for ${t(v.goal, 'campaign growth')}`).join('\n');
  }, { storageKey: 'marketing-calendar-draft', csv: v => {
    const days = n(v.timeline?.split(' ')[0], 30);
    const platforms = splitList(v.platforms || 'Instagram, Email');
    const types = splitList(v.types || 'post, email');
    return csvFromRows([['Day', 'Platform', 'Content Type', 'Idea'], ...Array.from({ length: days }, (_, i) => [`Day ${i + 1}`, platforms[i % platforms.length], types[i % types.length], contentIdeas[i % contentIdeas.length]])]);
  } }),
  contentCalendar: make('Content Calendar Generator', 'Generate a social and content calendar with hooks, CTAs, and hashtag angles.', [
    { name: 'niche', label: 'Niche', required: true },
    { name: 'platforms', label: 'Platforms', type: 'textarea' },
    { name: 'goal', label: 'Content goal' },
    { name: 'days', label: 'Number of days', type: 'number' },
    { name: 'frequency', label: 'Posting frequency' },
    { name: 'style', label: 'Content style', type: 'select', options: ['educational', 'entertaining', 'promotional', 'storytelling', 'mixed'] },
  ], { days: '14', style: 'mixed', platforms: 'Instagram\nLinkedIn\nBlog' }, ['niche'], v => {
    const platforms = splitList(v.platforms || 'Instagram');
    return Array.from({ length: n(v.days, 14) }, (_, i) => `Day ${i + 1}\nPlatform: ${platforms[i % platforms.length]}\nPost title: ${contentIdeas[i % contentIdeas.length]} for ${t(v.niche)}\nCaption idea: Share a ${t(v.style)} angle tied to ${t(v.goal, 'growth')}.\nHook: Most ${t(v.niche)} brands miss this.\nCTA: Save this and take action.\nHashtag angle: #${slugify(t(v.niche)).replace(/-/g, '')}`).join('\n\n');
  }, { storageKey: 'content-calendar-draft', csv: v => csvFromRows([['Day', 'Platform', 'Post Title', 'Hook', 'CTA'], ...Array.from({ length: n(v.days, 14) }, (_, i) => [`Day ${i + 1}`, splitList(v.platforms || 'Instagram')[i % splitList(v.platforms || 'Instagram').length], `${contentIdeas[i % contentIdeas.length]} for ${t(v.niche)}`, `Most ${t(v.niche)} brands miss this`, 'Save this and take action'])]) }),
  socialPlanner: make('Social Media Campaign Planner', 'Plan a social media campaign across platforms.', [
    { name: 'campaign', label: 'Campaign name', required: true },
    { name: 'goal', label: 'Goal' },
    { name: 'platforms', label: 'Platforms', type: 'textarea' },
    { name: 'audience', label: 'Audience' },
    { name: 'offer', label: 'Offer' },
    { name: 'timeline', label: 'Timeline' },
    { name: 'pillars', label: 'Content pillars', type: 'textarea' },
    { name: 'budget', label: 'Budget optional', type: 'number' },
    currencyField,
  ], { currency: 'INR' }, ['campaign'], v => `Campaign: ${t(v.campaign)}\nGoal: ${t(v.goal)}\nAudience: ${t(v.audience)}\nOffer: ${t(v.offer)}\nBudget: ${fmt(n(v.budget), v.currency)}\n\nPlatform-wise plan:\n${splitList(v.platforms).map(platform => `- ${platform}: publish pillar content, retarget engaged users, track CTR and conversion.`).join('\n')}\n\nContent schedule:\n${splitList(v.pillars).map((pillar, i) => `Day ${i + 1}: ${pillar}`).join('\n')}\n\nKPI checklist:\nReach, clicks, CTR, leads, CPA, conversion rate.\n\nLaunch tasks:\nTracking, creatives, approvals, landing page, reporting sheet.`, { storageKey: 'social-media-campaign-draft' }),
};

const trackingMetricConfigs: Record<string, ToolConfig> = {
  utm: make('UTM Builder', 'Build properly encoded campaign tracking URLs.', [
    { name: 'url', label: 'Website URL', type: 'url', required: true },
    { name: 'source', label: 'Campaign source', required: true },
    { name: 'medium', label: 'Campaign medium', required: true },
    { name: 'campaign', label: 'Campaign name', required: true },
    { name: 'term', label: 'Campaign term optional' },
    { name: 'content', label: 'Campaign content optional' },
  ], {}, ['url', 'source', 'medium', 'campaign'], v => {
    try {
      const url = new URL(v.url);
      url.searchParams.set('utm_source', v.source);
      url.searchParams.set('utm_medium', v.medium);
      url.searchParams.set('utm_campaign', v.campaign);
      if (v.term) url.searchParams.set('utm_term', v.term);
      if (v.content) url.searchParams.set('utm_content', v.content);
      return `Final UTM URL:\n${url.toString()}\n\nBreakdown:\nsource=${v.source}\nmedium=${v.medium}\ncampaign=${v.campaign}\nterm=${t(v.term, 'not set')}\ncontent=${t(v.content, 'not set')}`;
    } catch {
      return 'Please enter a valid URL.';
    }
  }, { storageKey: 'marketing-utm-draft' }),
  roas: make('ROAS Calculator', 'Calculate return on ad spend from ad spend and revenue.', [
    { name: 'spend', label: 'Ad spend', type: 'number', required: true },
    { name: 'revenue', label: 'Revenue generated', type: 'number', required: true },
    { name: 'cost', label: 'Product cost optional', type: 'number' },
    currencyField,
  ], { currency: 'INR' }, ['spend', 'revenue'], v => {
    if (n(v.spend) <= 0) return 'Ad spend must be greater than 0.';
    const roas = n(v.revenue) / n(v.spend);
    const profit = n(v.revenue) - n(v.spend) - n(v.cost);
    return `ROAS ratio: ${roas.toFixed(2)}x\nROAS percentage: ${(roas * 100).toFixed(2)}%\nProfit before other costs: ${fmt(profit, v.currency)}\nStatus: ${roas >= 2 ? 'profitable' : roas >= 1 ? 'break-even' : 'low ROAS'}\nExplanation: ROAS = revenue / ad spend.`;
  }),
  cpa: make('CPA Calculator', 'Calculate cost per acquisition.', [
    { name: 'spend', label: 'Ad spend', type: 'number', required: true },
    { name: 'conversions', label: 'Number of conversions/acquisitions', type: 'number', required: true },
    currencyField,
  ], { currency: 'INR' }, ['spend', 'conversions'], v => n(v.conversions) <= 0 ? 'Conversions must be greater than 0.' : `Cost per acquisition: ${fmt(n(v.spend) / n(v.conversions), v.currency)}\nTotal conversions: ${n(v.conversions)}\nExplanation: CPA = ad spend / conversions.`),
  cpm: make('CPM Calculator', 'Calculate cost per 1000 impressions.', [
    { name: 'spend', label: 'Ad spend', type: 'number', required: true },
    { name: 'impressions', label: 'Impressions', type: 'number', required: true },
    currencyField,
  ], { currency: 'INR' }, ['spend', 'impressions'], v => n(v.impressions) <= 0 ? 'Impressions must be greater than 0.' : `CPM: ${fmt(n(v.spend) / n(v.impressions) * 1000, v.currency)}\nCost per impression: ${fmt(n(v.spend) / n(v.impressions), v.currency)}\nFormula: CPM = ad spend / impressions x 1000.`),
  ctr: make('CTR Calculator', 'Calculate click-through rate.', [
    { name: 'clicks', label: 'Clicks', type: 'number', required: true },
    { name: 'impressions', label: 'Impressions', type: 'number', required: true },
    { name: 'benchmark', label: 'Benchmark % optional', type: 'number' },
  ], {}, ['clicks', 'impressions'], v => n(v.impressions) <= 0 ? 'Impressions must be greater than 0.' : `CTR: ${(n(v.clicks) / n(v.impressions) * 100).toFixed(2)}%\nStatus: ${n(v.benchmark) ? (n(v.clicks) / n(v.impressions) * 100 >= n(v.benchmark) ? 'Above benchmark' : 'Below benchmark') : 'Benchmark not set'}\nFormula: CTR = clicks / impressions x 100.`),
  conversion: make('Conversion Rate Calculator', 'Calculate website or ad conversion rate.', [
    { name: 'visitors', label: 'Visitors/clicks', type: 'number', required: true },
    { name: 'conversions', label: 'Conversions', type: 'number', required: true },
  ], {}, ['visitors', 'conversions'], v => n(v.visitors) <= 0 ? 'Visitors must be greater than 0.' : `Conversion rate: ${(n(v.conversions) / n(v.visitors) * 100).toFixed(2)}%\nExplanation: conversion rate = conversions / visitors x 100.`),
  leadConversion: make('Lead Conversion Calculator', 'Calculate lead-to-customer conversion rate and revenue per lead.', [
    { name: 'leads', label: 'Total leads', type: 'number', required: true },
    { name: 'qualified', label: 'Qualified leads optional', type: 'number' },
    { name: 'customers', label: 'Customers', type: 'number' },
    { name: 'revenue', label: 'Revenue optional', type: 'number' },
    currencyField,
  ], { currency: 'INR' }, ['leads'], v => n(v.leads) <= 0 ? 'Total leads must be greater than 0.' : `Lead conversion rate: ${(n(v.customers) / n(v.leads) * 100).toFixed(2)}%\nQualified lead rate: ${(n(v.qualified) / n(v.leads) * 100).toFixed(2)}%\nRevenue per lead: ${fmt(n(v.revenue) / n(v.leads), v.currency)}`),
  budget: make('Ad Budget Calculator', 'Estimate ad budget needed for clicks, leads, sales, or impressions.', [
    { name: 'goal', label: 'Goal type', type: 'select', options: ['clicks', 'leads', 'sales', 'impressions'] },
    { name: 'target', label: 'Target result count', type: 'number', required: true },
    { name: 'cpc', label: 'Estimated CPC', type: 'number' },
    { name: 'cpa', label: 'Estimated CPA', type: 'number' },
    { name: 'cpm', label: 'Estimated CPM', type: 'number' },
    { name: 'conversion', label: 'Conversion rate %', type: 'number' },
    currencyField,
  ], { goal: 'leads', currency: 'INR' }, ['target'], v => {
    let budget = 0;
    let required = '';
    if (v.goal === 'clicks') budget = n(v.target) * n(v.cpc);
    if (v.goal === 'impressions') budget = n(v.target) / 1000 * n(v.cpm);
    if (v.goal === 'leads' || v.goal === 'sales') {
      if (n(v.cpa) > 0) budget = n(v.target) * n(v.cpa);
      else {
        const clicks = n(v.conversion) ? n(v.target) / (n(v.conversion) / 100) : 0;
        budget = clicks * n(v.cpc);
        required = `Required clicks: ${clicks.toFixed(0)}\n`;
      }
    }
    return `Estimated budget: ${fmt(budget, v.currency)}\n${required}Assumptions used:\nGoal: ${v.goal}\nTarget: ${n(v.target)}\nCPC: ${fmt(n(v.cpc), v.currency)}\nCPA: ${fmt(n(v.cpa), v.currency)}\nCPM: ${fmt(n(v.cpm), v.currency)}\nConversion rate: ${n(v.conversion)}%`;
  }),
  roi: make('Marketing ROI Calculator', 'Calculate marketing return on investment.', [
    { name: 'spend', label: 'Marketing spend', type: 'number', required: true },
    { name: 'revenue', label: 'Revenue generated', type: 'number', required: true },
    { name: 'cost', label: 'Cost of goods/services optional', type: 'number' },
    currencyField,
  ], { currency: 'INR' }, ['spend', 'revenue'], v => {
    if (n(v.spend) <= 0) return 'Marketing spend must be greater than 0.';
    const gross = n(v.revenue) - n(v.cost);
    const netReturn = gross - n(v.spend);
    return `Revenue: ${fmt(n(v.revenue), v.currency)}\nSpend: ${fmt(n(v.spend), v.currency)}\nCost of goods/services: ${fmt(n(v.cost), v.currency)}\nNet return: ${fmt(netReturn, v.currency)}\nMarketing ROI: ${(netReturn / n(v.spend) * 100).toFixed(2)}%`;
  }),
  influencer: make('Influencer Campaign Calculator', 'Estimate influencer campaign engagements, clicks, conversions, revenue, profit, and ROI.', [
    { name: 'fee', label: 'Influencer fee', type: 'number', required: true },
    { name: 'reach', label: 'Estimated reach', type: 'number', required: true },
    { name: 'engagement', label: 'Estimated engagement rate %', type: 'number' },
    { name: 'click', label: 'Estimated click rate %', type: 'number' },
    { name: 'conversion', label: 'Conversion rate %', type: 'number' },
    { name: 'aov', label: 'Average order value', type: 'number' },
    { name: 'cost', label: 'Product cost optional', type: 'number' },
    currencyField,
  ], { currency: 'INR' }, ['fee', 'reach'], v => {
    const engagements = n(v.reach) * pct(v.engagement) / 100;
    const clicks = n(v.reach) * pct(v.click) / 100;
    const conversions = clicks * pct(v.conversion) / 100;
    const revenue = conversions * n(v.aov);
    const profit = revenue - n(v.fee) - n(v.cost) * conversions;
    return `Estimated engagements: ${engagements.toFixed(0)}\nEstimated clicks: ${clicks.toFixed(0)}\nEstimated conversions: ${conversions.toFixed(2)}\nRevenue: ${fmt(revenue, v.currency)}\nProfit: ${fmt(profit, v.currency)}\nROI: ${n(v.fee) ? (profit / n(v.fee) * 100).toFixed(2) : '0.00'}%\n\nEstimate only. Actual influencer performance varies.`;
  }),
};

const brandConfigs: Record<string, ToolConfig> = {
  brandVoice: make('Brand Voice Generator', 'Generate brand voice guidelines and sample messaging.', [
    { name: 'brand', label: 'Brand name', required: true },
    { name: 'industry', label: 'Industry' },
    { name: 'audience', label: 'Target audience' },
    { name: 'personality', label: 'Brand personality', type: 'select', options: ['friendly', 'premium', 'bold', 'professional', 'playful', 'trustworthy', 'luxury'] },
    { name: 'use', label: 'Words to use', type: 'textarea' },
    { name: 'avoid', label: 'Words to avoid', type: 'textarea' },
    { name: 'channels', label: 'Communication channels' },
  ], { personality: 'professional' }, ['brand'], v => `Brand voice statement:\n${t(v.brand)} speaks in a ${t(v.personality)} voice for ${t(v.audience, 'its audience')} in ${t(v.industry, 'the market')}.\n\nTone guidelines:\n- Be clear, useful, and consistent.\n- Use: ${t(v.use, 'simple benefit-led language')}.\n- Avoid: ${t(v.avoid, 'unsupported claims and confusing jargon')}.\n\nDo/don't examples:\nDo: "Here is the simple next step."\nDon't: "Revolutionary magic solution."\n\nSample social post:\n${t(v.brand)} helps ${t(v.audience, 'customers')} move faster with confidence.\n\nSample email line:\nHere is a practical update from ${t(v.brand)}.\n\nSample CTA:\nStart with ${t(v.brand)} today.`, { storageKey: 'marketing-brand-voice-draft' }),
  valueProp: make('Value Proposition Generator', 'Generate value proposition statements for website, ads, and email.', [
    { name: 'product', label: 'Product/service', required: true },
    { name: 'customer', label: 'Target customer', required: true },
    { name: 'problem', label: 'Main problem' },
    { name: 'benefit', label: 'Main benefit' },
    { name: 'different', label: 'Unique differentiator' },
    { name: 'proof', label: 'Proof/result optional' },
  ], {}, ['product', 'customer'], v => `One-line value proposition:\n${t(v.product)} helps ${t(v.customer)} solve ${t(v.problem, 'their key problem')} and get ${t(v.benefit, 'a better outcome')} with ${t(v.different, 'a clearer approach')}.\n\nWebsite hero version:\n${t(v.benefit, 'Better results')} for ${t(v.customer)}.\n\nShort pitch version:\nWe help ${t(v.customer)} move from ${t(v.problem, 'friction')} to ${t(v.benefit, 'results')}.\n\nAd version:\nStop ${t(v.problem, 'struggling')}. Try ${t(v.product)}.\n\nEmail version:\nHere is how ${t(v.product)} can help you get ${t(v.benefit, 'a better outcome')}. ${t(v.proof)}`),
  offer: make('Offer Generator', 'Generate marketing offer ideas, value stacks, urgency angles, and CTAs.', [
    { name: 'product', label: 'Product/service', required: true },
    { name: 'price', label: 'Price' },
    { name: 'audience', label: 'Audience' },
    { name: 'goal', label: 'Goal', type: 'select', options: ['increase sales', 'get leads', 'launch product', 'clear inventory', 'upsell', 'subscription'] },
    { name: 'type', label: 'Offer type', type: 'select', options: ['discount', 'bundle', 'bonus', 'free trial', 'limited time', 'buy one get one', 'payment plan'] },
  ], { goal: 'increase sales', type: 'bonus' }, ['product'], v => `15 offer ideas:\n${Array.from({ length: 15 }, (_, i) => `- ${t(v.type)} offer for ${t(v.product)}: ${['Bonus pack', 'Starter deal', 'Limited window', 'Bundle upgrade', 'Risk reducer'][i % 5]} for ${t(v.audience, 'buyers')}`).join('\n')}\n\nOffer headline:\nGet ${t(v.product)} with a ${t(v.type)} advantage.\n\nValue stack:\nCore product, bonus, support, fast-start guide, clear terms.\n\nUrgency/scarcity angle:\nAvailable for a limited campaign window.\n\nCTA: Claim the offer\nTerms note: Mention eligibility, dates, refund/cancellation rules, and exclusions clearly.`),
  promo: make('Promo Message Generator', 'Generate promotional messages for WhatsApp, SMS, email, social, and push.', [
    { name: 'product', label: 'Product/service', required: true },
    { name: 'offer', label: 'Offer', required: true },
    { name: 'audience', label: 'Audience' },
    { name: 'platform', label: 'Platform', type: 'select', options: ['WhatsApp', 'SMS', 'Email', 'Instagram', 'Facebook', 'Push notification'] },
    { name: 'tone', label: 'Tone', type: 'select', options: ['urgent', 'friendly', 'premium', 'short', 'festive'] },
    { name: 'cta', label: 'CTA' },
  ], { platform: 'WhatsApp', tone: 'friendly' }, ['product', 'offer'], v => `WhatsApp message:\nHi! ${t(v.offer)} is now available for ${t(v.product)}. ${t(v.cta, 'Reply to know more')}.\n\nSMS version:\n${t(v.offer)} on ${t(v.product)}. ${t(v.cta, 'Shop now')}.\n\nSocial caption:\n${t(v.audience, 'Customers')}, this is for you: ${t(v.offer)} on ${t(v.product)}. ${t(v.cta, 'Tap to learn more')}.\n\nEmail promo copy:\nSubject: ${t(v.offer)} for ${t(v.product)}\nBody: A quick offer for ${t(v.audience, 'you')}. ${t(v.cta, 'Get started')}.\n\nPush notification:\n${t(v.offer)} live now.`),
  press: make('Press Release Generator', 'Create a professional press release draft.', [
    { name: 'company', label: 'Company name', required: true },
    { name: 'type', label: 'Announcement type', type: 'select', options: ['product launch', 'funding', 'partnership', 'event', 'milestone', 'award', 'expansion'] },
    { name: 'headline', label: 'Headline', required: true },
    { name: 'location', label: 'Location' },
    { name: 'date', label: 'Date', type: 'date' },
    { name: 'announcement', label: 'Key announcement', type: 'textarea', required: true },
    { name: 'quote', label: 'Quote from founder/leader', type: 'textarea' },
    { name: 'boilerplate', label: 'Company boilerplate', type: 'textarea' },
    { name: 'email', label: 'Contact email', type: 'email' },
  ], { type: 'product launch' }, ['company', 'headline', 'announcement'], v => `Press Release Headline:\n${t(v.headline)}\n\nSubheadline:\n${t(v.company)} announces ${t(v.type)} to support customers and market growth.\n\nDateline:\n${t(v.location, 'City')}, ${t(v.date, 'Date')}\n\nBody:\n${t(v.company)} today announced ${t(v.announcement)}. The announcement is designed to help customers, partners, and the broader market understand the company's next step.\n\nQuote:\n"${t(v.quote, 'This announcement reflects our continued commitment to solving meaningful customer problems.')}"\n\nBoilerplate:\n${t(v.boilerplate, `${t(v.company)} is a company focused on helping customers achieve better outcomes.`)}\n\nMedia contact:\n${t(v.email, 'media@example.com')}`, { html: (_, output) => asHtml('Press Release', output) }),
};

const configs = { ...generatorConfigs, ...emailCtaConfigs, ...strategyConfigs, ...calendarConfigs, ...trackingMetricConfigs, ...brandConfigs };

export const MarketingPlanGeneratorMarketing = () => <MarketingTool config={configs.plan} />;
export const AdCopyGenerator = () => <MarketingTool config={configs.adCopy} />;
export const GoogleAdsHeadlineGenerator = () => <MarketingTool config={configs.google} />;
export const FacebookAdsCopyGenerator = () => <MarketingTool config={configs.facebook} />;
export const InstagramAdCaptionGenerator = () => <MarketingTool config={configs.instagram} />;
export const TikTokAdScriptGenerator = () => <MarketingTool config={configs.tiktok} />;
export const YouTubeAdScriptGenerator = () => <MarketingTool config={configs.youtube} />;
export const LandingPageCopyGenerator = () => <MarketingTool config={configs.landing} />;
export const EmailSubjectLineGenerator = () => <MarketingTool config={configs.subject} />;
export const EmailCampaignGenerator = () => <MarketingTool config={configs.emailCampaign} />;
export const CTAGenerator = () => <MarketingTool config={configs.cta} />;
export const CampaignNameGenerator = () => <MarketingTool config={configs.campaignName} />;
export const BuyerPersonaGeneratorMarketing = () => <MarketingTool config={configs.persona} />;
export const CustomerAvatarGenerator = () => <MarketingTool config={configs.avatar} />;
export const MarketingCalendarGenerator = () => <MarketingTool config={configs.marketingCalendar} />;
export const ContentCalendarGenerator = () => <MarketingTool config={configs.contentCalendar} />;
export const SocialMediaCampaignPlanner = () => <MarketingTool config={configs.socialPlanner} />;
export const LeadMagnetIdeaGenerator = () => <MarketingTool config={configs.leadMagnet} />;
export const SalesFunnelGenerator = () => <MarketingTool config={configs.funnel} />;
export const ABTestIdeaGenerator = () => <MarketingTool config={configs.abTest} />;
export const UTMBuilder = () => <MarketingTool config={configs.utm} />;
export const ROASCalculator = () => <MarketingTool config={configs.roas} />;
export const CPACalculator = () => <MarketingTool config={configs.cpa} />;
export const CPMCalculator = () => <MarketingTool config={configs.cpm} />;
export const CTRCalculator = () => <MarketingTool config={configs.ctr} />;
export const ConversionRateCalculator = () => <MarketingTool config={configs.conversion} />;
export const LeadConversionCalculator = () => <MarketingTool config={configs.leadConversion} />;
export const AdBudgetCalculator = () => <MarketingTool config={configs.budget} />;
export const MarketingROICalculator = () => <MarketingTool config={configs.roi} />;
export const InfluencerCampaignCalculator = () => <MarketingTool config={configs.influencer} />;
export const BrandVoiceGenerator = () => <MarketingTool config={configs.brandVoice} />;
export const ValuePropositionGenerator = () => <MarketingTool config={configs.valueProp} />;
export const OfferGenerator = () => <MarketingTool config={configs.offer} />;
export const PromoMessageGenerator = () => <MarketingTool config={configs.promo} />;
export const PressReleaseGenerator = () => <MarketingTool config={configs.press} />;



