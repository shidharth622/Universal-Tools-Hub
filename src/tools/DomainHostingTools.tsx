import { useEffect, useMemo, useState } from 'react';
import { Copy, Download, Globe2, Printer, RotateCcw, Save, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { currentStoredCurrency, formatStoredMoney } from '../utils/currency/localizedMoney';
import {
  apiRequiredNotice,
  browserLookupNotice,
  dnsRecordTypes,
  domainExtensions,
  domainHostingCurrencies,
  hostingTypes,
  isValidDomain,
  isValidIPv4,
  launchChecklistTasks,
  migrationChecklistTasks,
  moneySymbol,
  safeReadStorage,
  safeWriteStorage,
  slugify,
  splitList,
  toNumber,
  wordpressMigrationTasks,
} from '../data/domainHostingData';

type FieldType = 'text' | 'email' | 'url' | 'number' | 'textarea' | 'select';
type Values = Record<string, string>;
type Field = { name: string; label: string; type?: FieldType; options?: string[]; required?: boolean; placeholder?: string };
type ToolConfig = {
  title: string;
  subtitle: string;
  fields: Field[];
  initial: Values;
  required?: string[];
  storageKey?: string;
  apiRequired?: boolean;
  apiEnv?: string;
  note?: string;
  render: (values: Values) => string;
  csv?: (values: Values) => string;
  html?: (values: Values, output: string) => string;
};

const currencyCodes = domainHostingCurrencies.map(item => item.code);
const currencyField: Field = { name: 'currency', label: 'Currency', type: 'select', options: currencyCodes };
const t = (value?: string, fallback = '') => (value || '').trim() || fallback;
const n = (value?: string | number, fallback = 0) => toNumber(value, fallback);
const pct = (value?: string) => Math.max(0, n(value));
const fmt = (value: number, currency = currentStoredCurrency()) => formatStoredMoney(value, currency);
const rows = (value?: string) => (value || '').split('\n').map(line => line.split('|').map(cell => cell.trim())).filter(row => row.some(Boolean));
const escapeHtml = (input: string) => input.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const validUrl = (value = '') => /^https?:\/\/.+\..+/i.test(value.trim());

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

function DomainHostingTool({ config }: { config: ToolConfig }) {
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
      if (field.type === 'url' && value && !validUrl(value)) next.push('Please enter a valid URL.');
      if (field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) next.push('Please enter a valid email address.');
      if (field.type === 'number' && value && Number(value) < 0) next.push(`${field.label} cannot be negative.`);
    });
    if (values.domain && !isValidDomain(values.domain)) next.push('Please enter a valid domain name.');
    if (values.ip && !isValidIPv4(values.ip)) next.push('Please enter a valid IPv4 address.');
    if (values.port && (n(values.port) < 1 || n(values.port) > 65535)) next.push('Port must be between 1 and 65535.');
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
        <div className={`mb-2 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold uppercase ${darkMode ? 'bg-cyan-500/20 text-cyan-200' : 'bg-cyan-50 text-cyan-700'}`}>
          <Globe2 className="h-4 w-4" /> Domain & Hosting Tools
        </div>
        <h1 className={`text-3xl font-extrabold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{config.title}</h1>
        <p className={`mt-2 max-w-3xl text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{config.subtitle}</p>
        <p className={`mt-3 rounded-2xl border p-3 text-sm ${darkMode ? 'border-amber-500/30 bg-amber-500/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>
          {config.apiRequired ? `${apiRequiredNotice} ${browserLookupNotice}` : config.note || 'This tool uses local client-side logic, templates, and formulas. Check official provider settings before making DNS, hosting, or launch decisions.'}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.9fr)]">
        <section className={`rounded-2xl border p-4 sm:p-5 ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Inputs</h2>
            {config.storageKey && <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Saved in this browser only.</span>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {config.fields.map(field => (
              <label key={field.name} className={field.type === 'textarea' ? 'sm:col-span-2' : ''}>
                <span className={`mb-1 block text-sm font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{field.label}{field.required ? ' *' : ''}</span>
                {field.type === 'textarea' ? (
                  <textarea value={values[field.name] || ''} onChange={event => update(field.name, event.target.value)} placeholder={field.placeholder} className={`min-h-[96px] w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-cyan-500 ${darkMode ? 'border-gray-700 bg-gray-900 text-white' : 'border-gray-300 bg-white text-gray-900'}`} />
                ) : field.type === 'select' ? (
                  <select value={values[field.name] || ''} onChange={event => update(field.name, event.target.value)} className={`w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-cyan-500 ${darkMode ? 'border-gray-700 bg-gray-900 text-white' : 'border-gray-300 bg-white text-gray-900'}`}>
                    {(field.options || []).map(option => <option key={option} value={option}>{option}</option>)}
                  </select>
                ) : (
                  <input type={field.type || 'text'} value={values[field.name] || ''} onChange={event => update(field.name, event.target.value)} placeholder={field.placeholder} className={`w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-cyan-500 ${darkMode ? 'border-gray-700 bg-gray-900 text-white' : 'border-gray-300 bg-white text-gray-900'}`} />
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
                <button type="button" onClick={save} className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2 text-sm font-bold text-white hover:bg-cyan-700"><Save className="h-4 w-4" />Save draft</button>
                <button type="button" onClick={clear} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><Trash2 className="h-4 w-4" />Clear saved</button>
              </>
            )}
            <button type="button" onClick={() => { setValues(initialValues); setMessage('Form reset.'); }} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><RotateCcw className="h-4 w-4" />Reset</button>
          </div>
        </section>

        <aside className={`rounded-2xl border p-4 sm:p-5 lg:sticky lg:top-24 lg:self-start ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Live preview</h2>
            {config.apiRequired && <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-bold text-amber-800">API required</span>}
          </div>
          <textarea aria-label={`${config.title} editable result`} value={edited} onChange={event => setEdited(event.target.value)} className={`min-h-[420px] w-full rounded-2xl border p-4 text-sm leading-6 outline-none focus:ring-2 focus:ring-cyan-500 ${darkMode ? 'border-gray-700 bg-gray-950 text-gray-100' : 'border-gray-200 bg-gray-50 text-gray-800'}`} />
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" onClick={copy} className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-600 px-3 py-2 text-sm font-bold text-white hover:bg-cyan-700"><Copy className="h-4 w-4" />Copy</button>
            <button type="button" onClick={() => downloadFile(`${slugify(config.title)}.txt`, edited, 'text/plain')} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><Download className="h-4 w-4" />TXT</button>
            {config.csv ? (
              <button type="button" onClick={() => downloadFile(`${slugify(config.title)}.csv`, config.csv?.(values) || '', 'text/csv')} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><Download className="h-4 w-4" />CSV</button>
            ) : (
              <button type="button" onClick={() => downloadFile(`${slugify(config.title)}.html`, config.html ? config.html(values, edited) : asHtml(config.title, edited), 'text/html')} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><Download className="h-4 w-4" />HTML</button>
            )}
            <button type="button" onClick={print} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><Printer className="h-4 w-4" />Print</button>
          </div>
          {message && <p className={`mt-3 text-sm ${darkMode ? 'text-cyan-200' : 'text-cyan-700'}`}>{message}</p>}
        </aside>
      </div>
      <InfoSections apiRequired={config.apiRequired} apiEnv={config.apiEnv} />
    </div>
  );
}

function InfoSections({ apiRequired, apiEnv }: { apiRequired?: boolean; apiEnv?: string }) {
  const { darkMode } = useApp();
  const cards = [
    ['How to use', 'Enter your domain, DNS, hosting, or website setup details. Review the preview, then copy, download, export, print, or save supported drafts locally.'],
    ['Logic/API', apiRequired ? `Live lookup needs a backend endpoint configured with ${apiEnv || 'the matching VITE_* API URL'}. No fake lookup data is shown.` : 'Uses local formulas, DNS record formatting, validation rules, templates, and checklists.'],
    ['Tips', 'Verify DNS records, provider pricing, SSL, backups, redirects, and launch steps with your registrar, host, or backend monitoring system.'],
  ];
  return (
    <div className="mt-8 grid gap-4 md:grid-cols-3">
      {cards.map(([title, body]) => (
        <div key={title} className={`rounded-2xl border p-5 ${darkMode ? 'border-gray-700 bg-gray-800 text-gray-300' : 'border-gray-200 bg-white text-gray-700'}`}>
          <h2 className={`mb-2 text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{title}</h2>
          <p className="text-sm">{body}</p>
        </div>
      ))}
    </div>
  );
}

function ChecklistTool({ title, subtitle, tasks, storageKey }: { title: string; subtitle: string; tasks: string[]; storageKey: string }) {
  const { darkMode } = useApp();
  const [checked, setChecked] = useState<string[]>(() => safeReadStorage(storageKey, [] as string[]));
  const progress = Math.round((checked.length / tasks.length) * 100);
  const output = `${title}\n\nProgress: ${progress}% (${checked.length}/${tasks.length})\n\nCompleted:\n${checked.map(item => `- ${item}`).join('\n') || '- None yet'}\n\nMissing:\n${tasks.filter(item => !checked.includes(item)).map(item => `- ${item}`).join('\n') || '- All done'}\n\nSaved in this browser only.`;
  const toggle = (task: string) => {
    const next = checked.includes(task) ? checked.filter(item => item !== task) : [...checked, task];
    setChecked(next);
    safeWriteStorage(storageKey, next);
  };
  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <h1 className={`text-3xl font-extrabold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{title}</h1>
      <p className={`mt-2 max-w-3xl text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{subtitle}</p>
      <p className={`mt-3 rounded-2xl border p-3 text-sm ${darkMode ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-100' : 'border-cyan-200 bg-cyan-50 text-cyan-900'}`}>Saved in this browser only.</p>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.82fr)]">
        <section className={`rounded-2xl border p-5 ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
          <div className={`mb-4 h-3 rounded-full ${darkMode ? 'bg-gray-900' : 'bg-gray-100'}`}><div className="h-3 rounded-full bg-cyan-500" style={{ width: `${progress}%` }} /></div>
          <div className={`mb-4 text-sm font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{progress}% complete</div>
          <div className="space-y-2">
            {tasks.map(task => (
              <label key={task} className={`flex items-start gap-3 rounded-xl border p-3 text-sm ${darkMode ? 'border-gray-700 bg-gray-900 text-gray-200' : 'border-gray-200 bg-gray-50 text-gray-700'}`}>
                <input type="checkbox" checked={checked.includes(task)} onChange={() => toggle(task)} className="mt-1" />
                {task}
              </label>
            ))}
          </div>
          <button type="button" onClick={() => { setChecked([]); safeWriteStorage(storageKey, []); }} className={`mt-4 rounded-xl px-4 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200' : 'bg-gray-100 text-gray-700'}`}>Reset checklist</button>
        </section>
        <aside className={`rounded-2xl border p-5 ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
          <textarea readOnly value={output} className={`min-h-[420px] w-full rounded-2xl border p-4 text-sm ${darkMode ? 'border-gray-700 bg-gray-950 text-gray-100' : 'border-gray-200 bg-gray-50 text-gray-800'}`} />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => navigator.clipboard.writeText(output)} className="rounded-xl bg-cyan-600 px-3 py-2 text-sm font-bold text-white">Copy</button>
            <button type="button" onClick={() => downloadFile(`${slugify(title)}.txt`, output, 'text/plain')} className={`rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200' : 'bg-gray-100 text-gray-700'}`}>Download TXT</button>
          </div>
        </aside>
      </div>
    </div>
  );
}

const make = (title: string, subtitle: string, fields: Field[], initial: Values, required: string[], render: (values: Values) => string, extra: Partial<ToolConfig> = {}): ToolConfig => ({ title, subtitle, fields, initial, required, render, ...extra });

const apiTool = (title: string, env: string, fields: Field[], kind: string): ToolConfig => make(title, `${title} frontend and validation are ready. Live lookup requires backend/API integration.`, fields, {}, fields.filter(f => f.required).map(f => f.name), v => `${title}\n\n${apiRequiredNotice}\n${browserLookupNotice}\n\nAPI endpoint: ${env}\n\nInput summary:\n${Object.entries(v).filter(([, value]) => value).map(([key, value]) => `- ${key}: ${value}`).join('\n') || '- Enter details to prepare a lookup.'}\n\nExpected result UI for ${kind}:\n- status / records / checked time\n- error, unknown, timeout, and rate-limit states\n- copy and TXT/CSV export when a real API response exists\n\nNo live data is shown because this tool is not connected to an API yet.`, { apiRequired: true, apiEnv: env });

const configs: Record<string, ToolConfig> = {
  domainName: make('Domain Name Generator', 'Generate brandable domain name ideas from local prefix, suffix, and style templates.', [
    { name: 'keyword', label: 'Main keyword', required: true },
    { name: 'industry', label: 'Industry/niche', type: 'select', options: ['tech', 'tools', 'e-commerce', 'blog', 'finance', 'food', 'travel', 'education', 'health', 'real estate', 'agency', 'SaaS', 'local business'] },
    { name: 'style', label: 'Style', type: 'select', options: ['modern', 'short', 'premium', 'brandable', 'Indian', 'global', 'creative', 'professional'] },
    { name: 'extension', label: 'Extension', type: 'select', options: [...domainExtensions, 'custom'] },
    { name: 'customExt', label: 'Custom extension' },
    { name: 'include', label: 'Include keyword', type: 'select', options: ['yes', 'no'] },
    { name: 'count', label: 'Number of ideas', type: 'select', options: ['10', '20', '50'] },
  ], { industry: 'tools', style: 'brandable', extension: '.com', include: 'yes', count: '20' }, ['keyword'], v => {
    const keyword = slugify(t(v.keyword, 'brand')).replace(/-/g, '');
    const ext = v.extension === 'custom' ? t(v.customExt, '.com') : v.extension;
    const roots = v.include === 'yes' ? [`get${keyword}`, `try${keyword}`, `${keyword}hub`, `${keyword}tools`, `smart${keyword}`, `${keyword}pro`, `use${keyword}`, `my${keyword}`, `${keyword}ly`, `${keyword}mate`, `${keyword}cloud`, `${keyword}base`, `${keyword}stack`, `${keyword}pilot`, `${keyword}works`] : ['novahub', 'brightstack', 'mintcloud', 'launchmate', 'peaktools', 'urbanpilot', 'nexbase', 'foundryly', 'growstack', 'cloudnest'];
    const ideas = Array.from({ length: n(v.count, 20) }, (_, i) => `${roots[i % roots.length]}${i >= roots.length ? i + 1 : ''}${ext.startsWith('.') ? ext : `.${ext}`}`);
    return `Domain name ideas (${t(v.style)} / ${t(v.industry)}):\n${ideas.map(item => `- ${item}`).join('\n')}\n\nExtension: ${ext}\nStyle badge: ${t(v.style)}\n\nImportant: Check availability before buying. This generator does not claim domain availability.`;
  }),
  availability: apiTool('Domain Availability Checker', 'VITE_DOMAIN_AVAILABILITY_API_URL', [{ name: 'domain', label: 'Domain name', required: true }, { name: 'extensions', label: 'Extensions to check', type: 'textarea', placeholder: '.com, .in, .net' }], 'domain availability'),
  whois: apiTool('WHOIS Lookup', 'VITE_WHOIS_API_URL', [{ name: 'domain', label: 'Domain name', required: true }], 'WHOIS'),
  dns: apiTool('DNS Lookup', 'VITE_DNS_LOOKUP_API_URL', [{ name: 'domain', label: 'Domain name', required: true }, { name: 'record', label: 'Record type', type: 'select', options: dnsRecordTypes }], 'DNS records'),
  nameserver: apiTool('Nameserver Checker', 'VITE_DNS_LOOKUP_API_URL', [{ name: 'domain', label: 'Domain name', required: true }], 'NS records'),
  ip: apiTool('IP Lookup', 'VITE_IP_LOOKUP_API_URL', [{ name: 'host', label: 'IP address or domain', required: true }], 'IP information'),
  reverseIp: apiTool('Reverse IP Lookup', 'VITE_IP_LOOKUP_API_URL', [{ name: 'host', label: 'IP address or domain', required: true }], 'reverse IP domains'),
  ssl: apiTool('SSL Certificate Checker', 'VITE_SSL_CHECK_API_URL', [{ name: 'domain', label: 'Domain name', required: true }], 'SSL certificate'),
  sslExpiry: apiTool('SSL Expiry Checker', 'VITE_SSL_CHECK_API_URL', [{ name: 'domain', label: 'Domain name', required: true }], 'SSL expiry'),
  uptime: apiTool('Uptime Checker', 'VITE_UPTIME_CHECK_API_URL', [{ name: 'url', label: 'Website URL', type: 'url', required: true }], 'uptime'),
  websiteStatus: apiTool('Website Status Checker', 'VITE_HTTP_CHECK_API_URL', [{ name: 'url', label: 'Website URL', type: 'url', required: true }], 'HTTP status'),
  headers: apiTool('HTTP Header Checker', 'VITE_HTTP_CHECK_API_URL', [{ name: 'url', label: 'Website URL', type: 'url', required: true }], 'HTTP headers'),
  redirect: apiTool('Redirect Checker', 'VITE_HTTP_CHECK_API_URL', [{ name: 'url', label: 'Website URL', type: 'url', required: true }], 'redirect chain'),
  domainAge: apiTool('Domain Age Checker', 'VITE_WHOIS_API_URL', [{ name: 'domain', label: 'Domain name', required: true }], 'domain age'),
  domainExpiry: apiTool('Domain Expiry Checker', 'VITE_WHOIS_API_URL', [{ name: 'domain', label: 'Domain name', required: true }], 'domain expiry'),
  port: apiTool('Server Port Checker', 'VITE_PORT_CHECK_API_URL', [{ name: 'host', label: 'Host/IP', required: true }, { name: 'port', label: 'Port number', type: 'number', required: true }], 'port status'),
  emailDns: apiTool('Email DNS Checker', 'VITE_EMAIL_DNS_API_URL', [{ name: 'domain', label: 'Domain name', required: true }, { name: 'selector', label: 'DKIM selector optional' }], 'email DNS'),
  mx: apiTool('MX Record Checker', 'VITE_EMAIL_DNS_API_URL', [{ name: 'domain', label: 'Domain name', required: true }], 'MX records'),
  hostingCost: make('Hosting Cost Calculator', 'Estimate website hosting cost with monthly and yearly components.', [
    { name: 'type', label: 'Hosting type', type: 'select', options: hostingTypes }, { name: 'hosting', label: 'Monthly hosting price', type: 'number', required: true }, { name: 'domainYearly', label: 'Domain yearly price', type: 'number' }, { name: 'sslYearly', label: 'SSL yearly price', type: 'number' }, { name: 'cdn', label: 'CDN monthly price', type: 'number' }, { name: 'email', label: 'Email hosting monthly price', type: 'number' }, { name: 'backup', label: 'Backup monthly price', type: 'number' }, { name: 'security', label: 'Security monthly price', type: 'number' }, { name: 'months', label: 'Number of months', type: 'number' }, currencyField,
  ], { type: 'shared hosting', months: '12', currency: 'INR' }, ['hosting'], v => {
    const monthlyExtras = n(v.cdn) + n(v.email) + n(v.backup) + n(v.security);
    const totalMonthly = n(v.hosting) + monthlyExtras;
    const yearly = n(v.domainYearly) + n(v.sslYearly);
    const total = totalMonthly * n(v.months, 12) + yearly * Math.ceil(n(v.months, 12) / 12);
    return `Hosting type: ${v.type}\nMonthly cost: ${fmt(totalMonthly, v.currency)}\nYearly equivalent: ${fmt(totalMonthly * 12 + yearly, v.currency)}\nTotal cost for selected period: ${fmt(total, v.currency)}\n\nBreakdown:\nHosting: ${fmt(n(v.hosting), v.currency)}\nMonthly extras: ${fmt(monthlyExtras, v.currency)}\nDomain + SSL yearly: ${fmt(yearly, v.currency)}`;
  }),
  cloudCost: make('Cloud Hosting Cost Estimator', 'Estimate cloud hosting cost using manual rates.', [
    { name: 'compute', label: 'Compute instance monthly cost', type: 'number' }, { name: 'storage', label: 'Storage GB', type: 'number' }, { name: 'storageRate', label: 'Storage cost per GB', type: 'number' }, { name: 'bandwidth', label: 'Bandwidth GB', type: 'number' }, { name: 'bandwidthRate', label: 'Bandwidth cost per GB', type: 'number' }, { name: 'database', label: 'Database monthly cost', type: 'number' }, { name: 'cdn', label: 'CDN monthly cost', type: 'number' }, { name: 'backup', label: 'Backup monthly cost', type: 'number' }, { name: 'other', label: 'Other services monthly cost', type: 'number' }, currencyField,
  ], { currency: 'INR' }, [], v => {
    const storage = n(v.storage) * n(v.storageRate);
    const bandwidth = n(v.bandwidth) * n(v.bandwidthRate);
    const total = n(v.compute) + storage + bandwidth + n(v.database) + n(v.cdn) + n(v.backup) + n(v.other);
    return `Monthly estimate: ${fmt(total, v.currency)}\nYearly estimate: ${fmt(total * 12, v.currency)}\n\nBreakdown:\nCompute: ${fmt(n(v.compute), v.currency)}\nStorage: ${fmt(storage, v.currency)}\nBandwidth: ${fmt(bandwidth, v.currency)}\nDatabase/CDN/backup/other: ${fmt(n(v.database) + n(v.cdn) + n(v.backup) + n(v.other), v.currency)}\n\nManual estimate only. Verify official provider pricing.`;
  }),
  bandwidth: make('Bandwidth Calculator', 'Estimate monthly website bandwidth requirement.', [
    { name: 'pageSize', label: 'Average page size MB', type: 'number', required: true }, { name: 'visitors', label: 'Monthly visitors', type: 'number', required: true }, { name: 'pages', label: 'Pages per visitor', type: 'number' }, { name: 'files', label: 'File/download traffic GB optional', type: 'number' }, { name: 'media', label: 'Video/media traffic GB optional', type: 'number' }, { name: 'margin', label: 'Safety margin %', type: 'number' },
  ], { pages: '2', margin: '25' }, ['pageSize', 'visitors'], v => {
    const pageBandwidth = n(v.pageSize) * n(v.visitors) * n(v.pages, 1) / 1024;
    const total = pageBandwidth + n(v.files) + n(v.media);
    return `Estimated bandwidth: ${total.toFixed(2)} GB/month\nWith safety margin: ${(total * (1 + pct(v.margin) / 100)).toFixed(2)} GB/month\n\nHosting recommendation note: choose a plan with more bandwidth than the safety-margin estimate.`;
  }),
  storage: make('Storage Calculator', 'Estimate website/app storage requirements.', [
    { name: 'files', label: 'Number of files/images', type: 'number' }, { name: 'avg', label: 'Average file size MB', type: 'number' }, { name: 'database', label: 'Database size GB', type: 'number' }, { name: 'copies', label: 'Backup copies', type: 'number' }, { name: 'growth', label: 'Monthly growth GB', type: 'number' }, { name: 'months', label: 'Months to plan', type: 'number' },
  ], { copies: '2', months: '12' }, [], v => {
    const base = n(v.files) * n(v.avg) / 1024;
    const backup = (base + n(v.database)) * n(v.copies);
    const growth = n(v.growth) * n(v.months);
    return `Total storage required: ${(base + n(v.database) + backup + growth).toFixed(2)} GB\nBackup storage: ${backup.toFixed(2)} GB\nGrowth estimate: ${growth.toFixed(2)} GB\nBase file storage: ${base.toFixed(2)} GB\nDatabase: ${n(v.database).toFixed(2)} GB`;
  }),
  requirement: make('Hosting Requirement Calculator', 'Suggest hosting requirements with rule-based local logic.', [
    { name: 'type', label: 'Website type', type: 'select', options: ['blog', 'portfolio', 'tools website', 'e-commerce', 'SaaS', 'LMS', 'forum/community'] }, { name: 'visitors', label: 'Monthly visitors', type: 'number' }, { name: 'features', label: 'Dynamic features', type: 'textarea', placeholder: 'login, payments, file uploads, video, API, database' }, { name: 'storage', label: 'Storage requirement GB', type: 'number' }, { name: 'budget', label: 'Budget level', type: 'select', options: ['low', 'medium', 'high'] }, { name: 'spike', label: 'Traffic spike risk', type: 'select', options: ['low', 'medium', 'high'] },
  ], { type: 'blog', budget: 'medium', spike: 'low' }, [], v => {
    const features = splitList(v.features);
    const dynamic = features.length + (['e-commerce', 'SaaS', 'LMS', 'forum/community'].includes(v.type) ? 2 : 0);
    const hosting = n(v.visitors) > 100000 || v.spike === 'high' ? 'cloud hosting or VPS' : dynamic > 3 ? 'VPS or managed cloud' : v.type === 'blog' && v.budget === 'low' ? 'shared hosting or managed WordPress' : 'VPS or managed WordPress';
    return `Suggested hosting type: ${hosting}\nSuggested RAM range: ${dynamic > 3 ? '4-8 GB' : '1-4 GB'}\nSuggested storage range: ${Math.max(n(v.storage), 20)}-${Math.max(n(v.storage), 20) * 2} GB\nCDN recommendation: ${v.spike === 'high' || n(v.visitors) > 50000 ? 'Recommended' : 'Optional'}\nBackup recommendation: daily for dynamic sites, weekly for static sites\nWhen to upgrade: high CPU, slow response, storage over 80%, traffic spikes, or frequent downtime\n\nRule-based recommendation only, not live provider advice.`;
  }),
  spf: make('SPF Record Generator', 'Generate SPF TXT record for email authentication.', [
    { name: 'domain', label: 'Domain', required: true }, { name: 'google', label: 'Allow Google Workspace', type: 'select', options: ['yes', 'no'] }, { name: 'microsoft', label: 'Allow Microsoft 365', type: 'select', options: ['yes', 'no'] }, { name: 'ips', label: 'IP addresses', type: 'textarea' }, { name: 'includes', label: 'Include domains', type: 'textarea' }, { name: 'policy', label: 'Policy', type: 'select', options: ['~all', '-all', '?all'] },
  ], { google: 'yes', microsoft: 'no', policy: '~all' }, ['domain'], v => {
    const ipParts = splitList(v.ips).filter(isValidIPv4).map(ip => `ip4:${ip}`);
    const invalid = splitList(v.ips).filter(ip => !isValidIPv4(ip));
    const includeParts = splitList(v.includes).filter(isValidDomain).map(domain => `include:${domain}`);
    const parts = ['v=spf1', v.google === 'yes' ? 'include:_spf.google.com' : '', v.microsoft === 'yes' ? 'include:spf.protection.outlook.com' : '', ...ipParts, ...includeParts, v.policy].filter(Boolean);
    return `DNS host/name: ${t(v.domain)}\nSPF TXT record:\n${parts.join(' ')}\n\nExplanation:\nThis authorizes selected providers and IP addresses to send mail for the domain.\n${invalid.length ? `\nInvalid IPs skipped: ${invalid.join(', ')}` : ''}\nWarning: Too many include mechanisms can exceed DNS lookup limits.`;
  }),
  dkim: make('DKIM Record Guide', 'Create DKIM DNS record instructions from a provider public key.', [
    { name: 'domain', label: 'Domain', required: true }, { name: 'selector', label: 'Selector name', required: true }, { name: 'key', label: 'Public key text', type: 'textarea', required: true }, { name: 'provider', label: 'Email provider', type: 'select', options: ['Google Workspace', 'Microsoft 365', 'Zoho', 'SendGrid', 'Mailgun', 'custom'] },
  ], { provider: 'Google Workspace' }, ['domain', 'selector', 'key'], v => `DKIM host/name:\n${t(v.selector)}._domainkey.${t(v.domain)}\n\nDKIM TXT value:\nv=DKIM1; k=rsa; p=${t(v.key).replace(/\s+/g, '')}\n\nSetup instructions:\n1. Copy the host/name into DNS.\n2. Add the TXT value from your provider.\n3. Save DNS and verify in ${t(v.provider)}.\n\nDo not generate private keys in this browser tool. Paste the public key from your email provider.`),
  dmarc: make('DMARC Record Generator', 'Generate DMARC TXT record.', [
    { name: 'domain', label: 'Domain', required: true }, { name: 'policy', label: 'Policy', type: 'select', options: ['none', 'quarantine', 'reject'] }, { name: 'pct', label: 'Percentage pct', type: 'number' }, { name: 'rua', label: 'Aggregate report email', type: 'email', required: true }, { name: 'ruf', label: 'Forensic report email optional', type: 'email' }, { name: 'alignment', label: 'Alignment', type: 'select', options: ['relaxed', 'strict'] }, { name: 'subdomain', label: 'Subdomain policy optional', type: 'select', options: ['', 'none', 'quarantine', 'reject'] },
  ], { policy: 'none', pct: '100', alignment: 'relaxed' }, ['domain', 'rua'], v => {
    const align = v.alignment === 'strict' ? 's' : 'r';
    const parts = [`v=DMARC1`, `p=${v.policy}`, `rua=mailto:${v.rua}`, `pct=${Math.min(100, Math.max(0, n(v.pct, 100)))}`, `adkim=${align}`, `aspf=${align}`, v.ruf ? `ruf=mailto:${v.ruf}` : '', v.subdomain ? `sp=${v.subdomain}` : ''].filter(Boolean);
    return `DNS host:\n_dmarc.${t(v.domain)}\n\nDMARC TXT record:\n${parts.join('; ')}\n\nExplanation:\nPolicy ${v.policy} tells receivers how to handle mail that fails authentication. Start with p=none for monitoring, then move carefully.`;
  }),
  cname: make('CNAME Record Generator', 'Generate CNAME DNS record instructions.', [
    { name: 'host', label: 'Subdomain/host', required: true }, { name: 'target', label: 'Target domain', required: true }, { name: 'ttl', label: 'TTL optional', type: 'number' },
  ], { ttl: '3600' }, ['host', 'target'], v => `Type: CNAME\nHost/name: ${t(v.host)}\nValue/target: ${t(v.target)}\nTTL: ${n(v.ttl, 3600)}\n\nDNS setup notes:\nUse CNAME for aliases such as www, app, docs, or help. Warning: CNAME usually cannot be used at the root/apex domain.`,
  ),
  aRecord: make('A Record Guide', 'Generate A record setup instructions.', [
    { name: 'host', label: 'Domain/subdomain', required: true }, { name: 'ip', label: 'IPv4 address', required: true }, { name: 'ttl', label: 'TTL optional', type: 'number' }, { name: 'purpose', label: 'Purpose', type: 'select', options: ['website hosting', 'app server', 'subdomain', 'custom'] },
  ], { ttl: '3600', purpose: 'website hosting' }, ['host', 'ip'], v => `Type: A\nHost/name: ${t(v.host)}\nValue/IP: ${t(v.ip)}\nTTL: ${n(v.ttl, 3600)}\nPurpose: ${t(v.purpose)}\n\nNotes:\nA records point a host to an IPv4 address. Verify the IP with your hosting provider before saving DNS.`,
  ),
  subdomain: make('Subdomain Planner', 'Plan subdomains for a website or app.', [
    { name: 'domain', label: 'Main domain', required: true }, { name: 'type', label: 'Website type', type: 'select', options: ['business website', 'SaaS', 'e-commerce', 'blog', 'agency', 'tools website', 'app'] }, { name: 'sections', label: 'Needed sections', type: 'textarea', placeholder: 'blog, app, API, docs, help, shop, status, CDN/assets' },
  ], { type: 'business website', sections: 'blog\napp\napi\ndocs\nhelp\nstatus' }, ['domain'], v => {
    const sectionRows = splitList(v.sections).map(section => {
      const key = section.toLowerCase().replace(/[^a-z0-9]+/g, '');
      const host = key.includes('cdn') || key.includes('asset') ? `assets.${t(v.domain)}` : `${key}.${t(v.domain)}`;
      return [host, section, key === 'api' ? 'A or CNAME' : 'CNAME'];
    });
    return `Suggested subdomains:\n${sectionRows.map(row => `- ${row[0]} | Purpose: ${row[1]} | DNS: ${row[2]}`).join('\n')}\n\nDefault:\n- www.${t(v.domain)} | main website | CNAME or A\n\nCopy table ready.`;
  }, { csv: v => csvFromRows([['Subdomain', 'Purpose', 'DNS suggestion'], ['www.' + t(v.domain), 'main website', 'CNAME or A'], ...splitList(v.sections).map(section => [`${section.toLowerCase().replace(/[^a-z0-9]+/g, '')}.${t(v.domain)}`, section, 'CNAME'])]) }),
  renewal: make('Domain Renewal Cost Calculator', 'Calculate domain renewal costs.', [
    { name: 'domains', label: 'Number of domains', type: 'number', required: true }, { name: 'renewal', label: 'Renewal price per domain/year', type: 'number', required: true }, { name: 'privacy', label: 'Privacy protection price per domain/year', type: 'number' }, { name: 'addons', label: 'Email forwarding/domain add-ons', type: 'number' }, { name: 'years', label: 'Years to calculate', type: 'number' }, currencyField,
  ], { domains: '1', years: '1', currency: 'INR' }, ['domains', 'renewal'], v => {
    const annual = n(v.domains) * (n(v.renewal) + n(v.privacy) + n(v.addons));
    return `Annual cost: ${fmt(annual, v.currency)}\nTotal cost: ${fmt(annual * n(v.years, 1), v.currency)}\nCost per domain: ${fmt(n(v.renewal) + n(v.privacy) + n(v.addons), v.currency)}\nRenewal reminder note: set calendar reminders 30-60 days before expiry.`;
  }),
  comparison: make('Hosting Comparison Table Generator', 'Create a hosting plan comparison table from user-entered data only.', [
    { name: 'plans', label: 'Plans (Provider | Plan | Monthly price | Storage | Bandwidth | RAM | CPU | SSL yes/no | Backup yes/no | Support | Notes)', type: 'textarea', required: true },
    currencyField,
  ], { currency: 'INR', plans: 'Host A | Starter | 499 | 20GB | 1TB | 2GB | 1 vCPU | yes | yes | chat | Good starter\nHost B | Pro | 999 | 80GB | 2TB | 4GB | 2 vCPU | yes | yes | priority | More resources' }, ['plans'], v => {
    const data = rows(v.plans);
    const scored = data.map(row => ({ row, score: (row[7] === 'yes' ? 1 : 0) + (row[8] === 'yes' ? 1 : 0) - n(row[2]) / 10000 }));
    const best = [...scored].sort((a, b) => b.score - a.score)[0]?.row;
    return `Hosting comparison table:\n${data.map(row => `- ${row[0]} ${row[1]}: ${fmt(n(row[2]), v.currency)}/mo, storage ${row[3]}, bandwidth ${row[4]}, RAM ${row[5]}, CPU ${row[6]}, SSL ${row[7]}, backup ${row[8]}, support ${row[9]}`).join('\n')}\n\nBest value note based on simple user-entered score: ${best ? `${best[0]} ${best[1]}` : 'Add provider rows'}\n\nDo not treat this as official pricing; verify with providers.`;
  }, { storageKey: 'hosting-comparison-draft', csv: v => csvFromRows([['Provider', 'Plan', 'Monthly Price', 'Storage', 'Bandwidth', 'RAM', 'CPU', 'SSL', 'Backup', 'Support', 'Notes'], ...rows(v.plans)]) }),
  backup: make('Website Backup Planner', 'Plan backup frequency, retention, and storage.', [
    { name: 'type', label: 'Website type' }, { name: 'site', label: 'Website size GB', type: 'number' }, { name: 'db', label: 'Database size GB', type: 'number' }, { name: 'frequency', label: 'Update frequency', type: 'select', options: ['daily', 'weekly', 'monthly'] }, { name: 'retention', label: 'Backup retention', type: 'select', options: ['7 days', '14 days', '30 days', '90 days'] }, { name: 'backupType', label: 'Backup type', type: 'select', options: ['full', 'incremental', 'both'] }, { name: 'criticality', label: 'Criticality', type: 'select', options: ['low', 'medium', 'high'] },
  ], { frequency: 'weekly', retention: '30 days', backupType: 'both', criticality: 'medium' }, [], v => {
    const days = n(v.retention?.split(' ')[0], 30);
    const copies = v.frequency === 'daily' ? days : v.frequency === 'weekly' ? Math.ceil(days / 7) : Math.ceil(days / 30);
    const full = n(v.site) + n(v.db);
    const storage = v.backupType === 'full' ? full * copies : v.backupType === 'incremental' ? full + full * 0.2 * Math.max(copies - 1, 0) : full * 2 + full * 0.2 * Math.max(copies - 2, 0);
    const recommended = v.criticality === 'high' ? 'daily' : v.criticality === 'medium' ? 'weekly' : 'monthly';
    return `Recommended backup schedule: ${recommended}\nEstimated backup copies: ${copies}\nEstimated backup storage: ${storage.toFixed(2)} GB\nRetention plan: keep backups for ${v.retention}\nRecovery tips:\n- Test restore regularly.\n- Store at least one offsite backup.\n- Back up database before deployments.\n- Keep credentials and DNS notes outside the website.`;
  }, { storageKey: 'website-backup-planner-draft' }),
};

export const DomainNameGenerator = () => <DomainHostingTool config={configs.domainName} />;
export const DomainAvailabilityChecker = () => <DomainHostingTool config={configs.availability} />;
export const WhoisLookup = () => <DomainHostingTool config={configs.whois} />;
export const DnsLookup = () => <DomainHostingTool config={configs.dns} />;
export const NameserverChecker = () => <DomainHostingTool config={configs.nameserver} />;
export const IpLookup = () => <DomainHostingTool config={configs.ip} />;
export const ReverseIpLookup = () => <DomainHostingTool config={configs.reverseIp} />;
export const SslCertificateChecker = () => <DomainHostingTool config={configs.ssl} />;
export const SslExpiryChecker = () => <DomainHostingTool config={configs.sslExpiry} />;
export const UptimeChecker = () => <DomainHostingTool config={configs.uptime} />;
export const WebsiteStatusChecker = () => <DomainHostingTool config={configs.websiteStatus} />;
export const HttpHeaderChecker = () => <DomainHostingTool config={configs.headers} />;
export const RedirectChecker = () => <DomainHostingTool config={configs.redirect} />;
export const DomainAgeChecker = () => <DomainHostingTool config={configs.domainAge} />;
export const DomainExpiryChecker = () => <DomainHostingTool config={configs.domainExpiry} />;
export const HostingCostCalculator = () => <DomainHostingTool config={configs.hostingCost} />;
export const CloudHostingCostEstimator = () => <DomainHostingTool config={configs.cloudCost} />;
export const BandwidthCalculator = () => <DomainHostingTool config={configs.bandwidth} />;
export const StorageCalculator = () => <DomainHostingTool config={configs.storage} />;
export const WebsiteMigrationChecklist = () => <ChecklistTool title="Website Migration Checklist" subtitle="Create and track a website migration checklist." tasks={migrationChecklistTasks} storageKey="domain-hosting-website-migration-checklist" />;
export const WordpressMigrationChecklist = () => <ChecklistTool title="WordPress Migration Checklist" subtitle="Create and track a WordPress migration checklist." tasks={wordpressMigrationTasks} storageKey="domain-hosting-wordpress-migration-checklist" />;
export const HostingRequirementCalculator = () => <DomainHostingTool config={configs.requirement} />;
export const ServerPortChecker = () => <DomainHostingTool config={configs.port} />;
export const EmailDnsChecker = () => <DomainHostingTool config={configs.emailDns} />;
export const MxRecordChecker = () => <DomainHostingTool config={configs.mx} />;
export const SpfRecordGenerator = () => <DomainHostingTool config={configs.spf} />;
export const DkimRecordGuide = () => <DomainHostingTool config={configs.dkim} />;
export const DmarcRecordGenerator = () => <DomainHostingTool config={configs.dmarc} />;
export const CnameRecordGenerator = () => <DomainHostingTool config={configs.cname} />;
export const ARecordGuide = () => <DomainHostingTool config={configs.aRecord} />;
export const SubdomainPlanner = () => <DomainHostingTool config={configs.subdomain} />;
export const DomainRenewalCostCalculator = () => <DomainHostingTool config={configs.renewal} />;
export const WebsiteLaunchChecklist = () => <ChecklistTool title="Website Launch Checklist" subtitle="Create and track a website launch checklist." tasks={launchChecklistTasks} storageKey="domain-hosting-website-launch-checklist" />;
export const HostingComparisonTableGenerator = () => <DomainHostingTool config={configs.comparison} />;
export const WebsiteBackupPlanner = () => <DomainHostingTool config={configs.backup} />;



