import { useEffect, useMemo, useState } from 'react';
import { Building2, Copy, Download, Home, Printer, RotateCcw, Save, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { currentStoredCurrency, formatStoredMoney } from '../utils/currency/localizedMoney';
import {
  areaToSqFt,
  constructionQualityMultipliers,
  moneySymbol,
  propertyInspectionTasks,
  propertyTypes,
  realEstateCurrencies,
  realEstateEstimateDisclaimer,
  realEstateLegalDisclaimer,
  safeReadStorage,
  safeWriteStorage,
  slugify,
  splitList,
  tenantScreeningTasks,
  toNumber,
} from '../data/realEstateData';

type FieldType = 'text' | 'email' | 'url' | 'number' | 'date' | 'textarea' | 'select';
type Values = Record<string, string>;
type Field = { name: string; label: string; type?: FieldType; options?: string[]; placeholder?: string; required?: boolean };
type ToolConfig = {
  title: string;
  subtitle: string;
  fields: Field[];
  initial: Values;
  required?: string[];
  storageKey?: string;
  legal?: boolean;
  note?: string;
  tips?: string[];
  render: (values: Values) => string;
  csv?: (values: Values) => string;
  html?: (values: Values, output: string) => string;
};

const currencyCodes = realEstateCurrencies.map(item => item.code);
const t = (value?: string, fallback = '') => (value || '').trim() || fallback;
const n = (value?: string | number, fallback = 0) => toNumber(value, fallback);
const pct = (value?: string) => Math.max(0, n(value));
const fmt = (value: number, currency = currentStoredCurrency()) => formatStoredMoney(value, currency);
const monthsFromTenure = (tenure: string, type = 'years') => Math.max(0, Math.round(n(tenure) * (type === 'months' ? 1 : 12)));
const escapeHtml = (input: string) => input.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const rows = (value?: string) => (value || '').split('\n').map(line => line.split('|').map(cell => cell.trim())).filter(row => row.some(Boolean));

function emi(principal: number, annualRate: number, months: number) {
  if (principal <= 0 || months <= 0) return 0;
  const r = annualRate / 12 / 100;
  if (r === 0) return principal / months;
  const factor = Math.pow(1 + r, months);
  return principal * r * factor / (factor - 1);
}

function principalFromEmi(monthlyEmi: number, annualRate: number, months: number) {
  if (monthlyEmi <= 0 || months <= 0) return 0;
  const r = annualRate / 12 / 100;
  if (r === 0) return monthlyEmi * months;
  const factor = Math.pow(1 + r, months);
  return monthlyEmi * (factor - 1) / (r * factor);
}

function remainingBalance(principal: number, annualRate: number, monthsPaid: number, monthlyEmi: number) {
  const r = annualRate / 12 / 100;
  if (r === 0) return Math.max(0, principal - monthlyEmi * monthsPaid);
  const factor = Math.pow(1 + r, monthsPaid);
  return Math.max(0, principal * factor - monthlyEmi * ((factor - 1) / r));
}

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
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>body{font-family:Arial,sans-serif;max-width:900px;margin:32px auto;padding:0 24px;line-height:1.6;color:#111827}pre{white-space:pre-wrap;font-family:inherit}.box{border:1px solid #ddd;border-radius:12px;padding:20px}</style></head><body><h1>${escapeHtml(title)}</h1><div class="box"><pre>${escapeHtml(output)}</pre></div></body></html>`;
}

function tableHtml(title: string, tableRows: string[][]) {
  const table = `<table border="1" cellspacing="0" cellpadding="8">${tableRows.map((row, index) => `<tr>${row.map(cell => index === 0 ? `<th>${escapeHtml(cell)}</th>` : `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}</table>`;
  return asHtml(title, table);
}

function csvFromRows(tableRows: string[][]) {
  return tableRows.map(row => row.map(cell => `"${String(cell || '').replace(/"/g, '""')}"`).join(',')).join('\n');
}

function RealEstateTool({ config }: { config: ToolConfig }) {
  const { currency, darkMode } = useApp();
  const initialValues = config.initial.currency ? { ...config.initial, currency } : config.initial;
  const [values, setValues] = useState<Values>(() => config.storageKey ? safeReadStorage(config.storageKey, initialValues) : initialValues);
  const output = useMemo(() => config.render(values), [config, values]);
  const [edited, setEdited] = useState(output);
  const [message, setMessage] = useState('');
  const disclaimer = config.legal ? realEstateLegalDisclaimer : realEstateEstimateDisclaimer;

  useEffect(() => setEdited(output), [output]);

  const errors = useMemo(() => {
    const next: string[] = [];
    (config.required || []).forEach(key => {
      if (!t(values[key])) next.push(`Please enter ${config.fields.find(field => field.name === key)?.label.toLowerCase() || key}.`);
    });
    config.fields.forEach(field => {
      const value = values[field.name];
      if (field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) next.push('Please enter a valid email address.');
      if (field.type === 'url' && value && !/^https?:\/\/.+\..+/i.test(value)) next.push('Please enter a valid URL starting with http:// or https://.');
      if (field.type === 'number' && value && Number(value) < 0) next.push(`${field.label} cannot be negative.`);
    });
    if (values.startDate && values.endDate && values.endDate < values.startDate) next.push('Agreement end date cannot be before start date.');
    if (values.interest && n(values.interest) < 0) next.push('Interest rate cannot be negative.');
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
        <div className={`mb-2 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold uppercase ${darkMode ? 'bg-blue-500/20 text-blue-200' : 'bg-blue-50 text-blue-700'}`}>
          <Home className="h-4 w-4" /> Real Estate Tools
        </div>
        <h1 className={`text-3xl font-extrabold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{config.title}</h1>
        <p className={`mt-2 max-w-3xl text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{config.subtitle}</p>
        <p className={`mt-3 rounded-2xl border p-3 text-sm ${darkMode ? 'border-amber-500/30 bg-amber-500/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>{disclaimer}</p>
        {config.note && <p className={`mt-3 rounded-2xl border p-3 text-sm ${darkMode ? 'border-blue-500/30 bg-blue-500/10 text-blue-100' : 'border-blue-200 bg-blue-50 text-blue-900'}`}>{config.note}</p>}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.9fr)]">
        <section className={`rounded-2xl border p-4 sm:p-5 ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Property inputs</h2>
            {config.storageKey && <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Saved in this browser only.</span>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {config.fields.map(field => (
              <label key={field.name} className={field.type === 'textarea' ? 'sm:col-span-2' : ''}>
                <span className={`mb-1 block text-sm font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{field.label}{field.required ? ' *' : ''}</span>
                {field.type === 'textarea' ? (
                  <textarea value={values[field.name] || ''} onChange={event => update(field.name, event.target.value)} placeholder={field.placeholder} className={`min-h-[96px] w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 ${darkMode ? 'border-gray-700 bg-gray-900 text-white' : 'border-gray-300 bg-white text-gray-900'}`} />
                ) : field.type === 'select' ? (
                  <select value={values[field.name] || ''} onChange={event => update(field.name, event.target.value)} className={`w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 ${darkMode ? 'border-gray-700 bg-gray-900 text-white' : 'border-gray-300 bg-white text-gray-900'}`}>
                    {(field.options || []).map(option => <option key={option} value={option}>{option}</option>)}
                  </select>
                ) : (
                  <input type={field.type || 'text'} value={values[field.name] || ''} onChange={event => update(field.name, event.target.value)} placeholder={field.placeholder} className={`w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 ${darkMode ? 'border-gray-700 bg-gray-900 text-white' : 'border-gray-300 bg-white text-gray-900'}`} />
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
                <button type="button" onClick={save} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"><Save className="h-4 w-4" />Save draft</button>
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
          <textarea aria-label={`${config.title} editable result`} value={edited} onChange={event => setEdited(event.target.value)} className={`min-h-[420px] w-full rounded-2xl border p-4 text-sm leading-6 outline-none focus:ring-2 focus:ring-blue-500 ${darkMode ? 'border-gray-700 bg-gray-950 text-gray-100' : 'border-gray-200 bg-gray-50 text-gray-800'}`} />
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" onClick={copy} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 py-2 text-sm font-bold text-white hover:bg-blue-700"><Copy className="h-4 w-4" />Copy</button>
            <button type="button" onClick={() => downloadFile(`${slugify(config.title)}.txt`, edited, 'text/plain')} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><Download className="h-4 w-4" />TXT</button>
            {config.csv ? (
              <button type="button" onClick={() => downloadFile(`${slugify(config.title)}.csv`, config.csv?.(values) || '', 'text/csv')} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><Download className="h-4 w-4" />CSV</button>
            ) : (
              <button type="button" onClick={() => downloadFile(`${slugify(config.title)}.html`, config.html ? config.html(values, edited) : asHtml(config.title, edited), 'text/html')} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><Download className="h-4 w-4" />HTML</button>
            )}
            <button type="button" onClick={print} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><Printer className="h-4 w-4" />Print</button>
          </div>
          {message && <p className={`mt-3 text-sm ${darkMode ? 'text-blue-200' : 'text-blue-700'}`}>{message}</p>}
        </aside>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <InfoCard title="How to use" items={['Enter your property, loan, rent, construction, or document details.', 'Review the live estimate or template preview.', 'Copy, download, export, print, or save supported drafts locally.']} />
        <InfoCard title="Formula and logic" items={config.tips || ['Uses transparent client-side formulas and local templates.', 'No live property price, rate, tax, or government fee data is claimed.', 'Use official sources and professionals for final decisions.']} />
        <InfoCard title="Real estate notes" items={['Keep local fees, taxes, and rules editable because they change by location.', 'Treat ROI, rent-vs-buy, and affordability results as planning estimates.', 'Browser draft saving is local only and needs backend support for accounts.']} />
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
      <ul className="space-y-2 text-sm">{items.map(item => <li key={item} className="flex gap-2"><span className="text-blue-500">-</span><span>{item}</span></li>)}</ul>
    </div>
  );
}

function FAQ({ title }: { title: string }) {
  const { darkMode } = useApp();
  const faqs = [
    ['Are these estimates guaranteed?', 'No. They are formula-based estimates from your inputs. Verify with banks, government sources, real estate professionals, CAs, or lawyers.'],
    ['Does this use live property, tax, or interest-rate data?', 'No. Rates, values, duties, and fees are editable local inputs unless a future backend/API is connected.'],
    ['Can I download the result?', 'Yes. Calculator results support copy and TXT download. Receipts, letters, and previews also support HTML download and print.'],
    ['Is my data saved?', 'Only selected drafts and checklists use browser localStorage. Cloud history requires backend and login support.'],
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

function ChecklistTool({ title, subtitle, tasks, storageKey, legal = false }: { title: string; subtitle: string; tasks: string[]; storageKey: string; legal?: boolean }) {
  const { darkMode } = useApp();
  const [checked, setChecked] = useState<string[]>(() => safeReadStorage(storageKey, [] as string[]));
  const progress = Math.round((checked.length / tasks.length) * 100);
  const output = `${title}\n\nProgress: ${progress}% (${checked.length}/${tasks.length})\n\nCompleted:\n${checked.map(item => `- ${item}`).join('\n') || '- None yet'}\n\nMissing:\n${tasks.filter(item => !checked.includes(item)).map(item => `- ${item}`).join('\n') || '- All done'}\n\nDisclaimer: ${legal ? realEstateLegalDisclaimer : realEstateEstimateDisclaimer}`;
  const toggle = (task: string) => {
    const next = checked.includes(task) ? checked.filter(item => item !== task) : [...checked, task];
    setChecked(next);
    safeWriteStorage(storageKey, next);
  };
  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <h1 className={`text-3xl font-extrabold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{title}</h1>
      <p className={`mt-2 max-w-3xl text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{subtitle}</p>
      <p className={`mt-3 rounded-2xl border p-3 text-sm ${darkMode ? 'border-amber-500/30 bg-amber-500/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>{legal ? realEstateLegalDisclaimer : realEstateEstimateDisclaimer}</p>
      <p className={`mt-2 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Saved in this browser only.</p>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.82fr)]">
        <section className={`rounded-2xl border p-5 ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
          <div className={`mb-4 h-3 rounded-full ${darkMode ? 'bg-gray-900' : 'bg-gray-100'}`}><div className="h-3 rounded-full bg-blue-500" style={{ width: `${progress}%` }} /></div>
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
            <button type="button" onClick={() => navigator.clipboard.writeText(output)} className="rounded-xl bg-blue-600 px-3 py-2 text-sm font-bold text-white">Copy</button>
            <button type="button" onClick={() => downloadFile(`${slugify(title)}.txt`, output, 'text/plain')} className={`rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200' : 'bg-gray-100 text-gray-700'}`}>Download TXT</button>
          </div>
        </aside>
      </div>
    </div>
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

const baseCurrencyField: Field = { name: 'currency', label: 'Currency', type: 'select', options: currencyCodes };

const calculatorConfigs: Record<string, ToolConfig> = {
  emi: make('Home Loan EMI Calculator', 'Calculate monthly home loan EMI, total interest, total payment, and a quick amortization summary.', [
    { name: 'loan', label: 'Loan amount', type: 'number', required: true },
    { name: 'interest', label: 'Annual interest rate %', type: 'number', required: true },
    { name: 'tenure', label: 'Loan tenure', type: 'number', required: true },
    { name: 'tenureType', label: 'Tenure type', type: 'select', options: ['years', 'months'] },
    baseCurrencyField,
  ], { tenureType: 'years', currency: 'INR', interest: '8.5', tenure: '20' }, ['loan', 'tenure'], v => {
    const months = monthsFromTenure(v.tenure, v.tenureType);
    const monthly = emi(n(v.loan), n(v.interest), months);
    const total = monthly * months;
    const interest = total - n(v.loan);
    return `Monthly EMI: ${fmt(monthly, v.currency)}\nPrincipal amount: ${fmt(n(v.loan), v.currency)}\nTotal interest: ${fmt(interest, v.currency)}\nTotal payment: ${fmt(total, v.currency)}\nLoan months: ${months}\n\nFormula: EMI = P x r x (1 + r)^n / ((1 + r)^n - 1). If interest is 0, EMI = principal / months.`;
  }),
  mortgage: make('Mortgage Calculator', 'Estimate monthly mortgage payment including principal, interest, property tax, insurance, and HOA/maintenance.', [
    { name: 'price', label: 'Home price', type: 'number', required: true },
    { name: 'down', label: 'Down payment', type: 'number' },
    { name: 'interest', label: 'Annual interest rate %', type: 'number' },
    { name: 'term', label: 'Loan term years', type: 'number' },
    { name: 'tax', label: 'Property tax per year', type: 'number' },
    { name: 'insurance', label: 'Home insurance per year', type: 'number' },
    { name: 'hoa', label: 'HOA/monthly maintenance', type: 'number' },
    baseCurrencyField,
  ], { term: '30', interest: '6.5', currency: 'USD' }, ['price'], v => {
    const loan = Math.max(0, n(v.price) - n(v.down));
    const pi = emi(loan, n(v.interest), n(v.term) * 12);
    const tax = n(v.tax) / 12;
    const insurance = n(v.insurance) / 12;
    const total = pi + tax + insurance + n(v.hoa);
    return `Loan amount: ${fmt(loan, v.currency)}\nTotal monthly mortgage payment: ${fmt(total, v.currency)}\n\nBreakdown:\n- Principal + interest: ${fmt(pi, v.currency)}\n- Monthly tax: ${fmt(tax, v.currency)}\n- Monthly insurance: ${fmt(insurance, v.currency)}\n- HOA/maintenance: ${fmt(n(v.hoa), v.currency)}`;
  }),
  rentBuy: make('Rent vs Buy Calculator', 'Compare a simplified renting scenario with a home-buying scenario.', [
    { name: 'rent', label: 'Monthly rent', type: 'number', required: true },
    { name: 'rentIncrease', label: 'Annual rent increase %', type: 'number' },
    { name: 'deposit', label: 'Security deposit', type: 'number' },
    { name: 'years', label: 'Expected years', type: 'number', required: true },
    { name: 'price', label: 'Property price', type: 'number', required: true },
    { name: 'down', label: 'Down payment', type: 'number' },
    { name: 'interest', label: 'Loan interest rate %', type: 'number' },
    { name: 'tenure', label: 'Loan tenure years', type: 'number' },
    { name: 'maintenance', label: 'Monthly maintenance', type: 'number' },
    { name: 'tax', label: 'Property tax yearly', type: 'number' },
    { name: 'appreciation', label: 'Expected property appreciation %', type: 'number' },
    { name: 'buyCost', label: 'Buying costs %', type: 'number' },
    { name: 'sellCost', label: 'Selling costs %', type: 'number' },
    baseCurrencyField,
  ], { years: '5', tenure: '20', interest: '8.5', appreciation: '4', currency: 'INR' }, ['rent', 'years', 'price'], v => {
    const years = Math.max(1, n(v.years, 1));
    let rentTotal = n(v.deposit);
    for (let i = 0; i < years; i += 1) rentTotal += n(v.rent) * 12 * Math.pow(1 + pct(v.rentIncrease) / 100, i);
    const loan = Math.max(0, n(v.price) - n(v.down));
    const monthly = emi(loan, n(v.interest), n(v.tenure) * 12);
    const paidMonths = Math.min(years * 12, n(v.tenure) * 12);
    const futureValue = n(v.price) * Math.pow(1 + pct(v.appreciation) / 100, years);
    const balance = remainingBalance(loan, n(v.interest), paidMonths, monthly);
    const equityGain = futureValue - balance - n(v.down);
    const buyCosts = n(v.down) + monthly * paidMonths + n(v.maintenance) * paidMonths + n(v.tax) * years + n(v.price) * pct(v.buyCost) / 100 + futureValue * pct(v.sellCost) / 100;
    const netBuy = buyCosts - equityGain;
    const better = Math.abs(netBuy - rentTotal) / Math.max(rentTotal, 1) < 0.05 ? 'Similar cost' : netBuy < rentTotal ? 'Buying may be better' : 'Renting may be better';
    return `Total rent cost: ${fmt(rentTotal, v.currency)}\nEstimated buying cost: ${fmt(netBuy, v.currency)}\nEstimated property value: ${fmt(futureValue, v.currency)}\nEstimated remaining loan balance: ${fmt(balance, v.currency)}\nEstimated equity effect: ${fmt(equityGain, v.currency)}\nBetter option badge: ${better}\n\nNote: This is a simplified estimate. It does not include all tax, opportunity cost, and market factors unless added.`;
  }),
  roi: make('Property ROI Calculator', 'Calculate return on investment for a rental or appreciating property.', [
    { name: 'price', label: 'Purchase price', type: 'number', required: true },
    { name: 'down', label: 'Down payment/invested amount', type: 'number', required: true },
    { name: 'buying', label: 'Closing/buying costs', type: 'number' },
    { name: 'reno', label: 'Renovation cost', type: 'number' },
    { name: 'rent', label: 'Annual rental income', type: 'number' },
    { name: 'expenses', label: 'Annual expenses', type: 'number' },
    { name: 'appreciation', label: 'Annual property appreciation %', type: 'number' },
    { name: 'years', label: 'Holding period years', type: 'number' },
    { name: 'selling', label: 'Selling cost %', type: 'number' },
    baseCurrencyField,
  ], { years: '5', appreciation: '4', selling: '2', currency: 'INR' }, ['price', 'down'], v => {
    const investment = n(v.down) + n(v.buying) + n(v.reno);
    const annualNet = n(v.rent) - n(v.expenses);
    const future = n(v.price) * Math.pow(1 + pct(v.appreciation) / 100, n(v.years));
    const capitalGain = future - n(v.price);
    const selling = future * pct(v.selling) / 100;
    const profit = annualNet * n(v.years) + capitalGain - selling;
    const roi = investment ? profit / investment * 100 : 0;
    const annualized = n(v.years) ? roi / n(v.years) : 0;
    return `Total investment: ${fmt(investment, v.currency)}\nAnnual net income: ${fmt(annualNet, v.currency)}\nFuture property value: ${fmt(future, v.currency)}\nCapital gain: ${fmt(capitalGain, v.currency)}\nSelling cost: ${fmt(selling, v.currency)}\nTotal profit: ${fmt(profit, v.currency)}\nROI: ${roi.toFixed(2)}%\nAnnualized ROI approximation: ${annualized.toFixed(2)}%`;
  }),
  rentalYield: make('Rental Yield Calculator', 'Calculate gross and net rental yield from property value, rent, expenses, and vacancy.', [
    { name: 'value', label: 'Property value', type: 'number', required: true },
    { name: 'rent', label: 'Monthly rent', type: 'number', required: true },
    { name: 'expenses', label: 'Annual expenses', type: 'number' },
    { name: 'vacancy', label: 'Vacancy months optional', type: 'number' },
    baseCurrencyField,
  ], { currency: 'INR' }, ['value', 'rent'], v => {
    const annualRent = n(v.rent) * Math.max(0, 12 - n(v.vacancy));
    const net = annualRent - n(v.expenses);
    const grossYield = n(v.value) ? annualRent / n(v.value) * 100 : 0;
    const netYield = n(v.value) ? net / n(v.value) * 100 : 0;
    const status = netYield >= 6 ? 'Strong' : netYield >= 3 ? 'Moderate' : 'Low';
    return `Annual rent: ${fmt(annualRent, v.currency)}\nAnnual net income: ${fmt(net, v.currency)}\nGross rental yield: ${grossYield.toFixed(2)}%\nNet rental yield: ${netYield.toFixed(2)}%\nYield status: ${status}`;
  }),
  stampDuty: make('Stamp Duty Calculator', 'Estimate property stamp duty using editable rates. This does not use official live government rates.', [
    { name: 'value', label: 'Property value', type: 'number', required: true },
    { name: 'rate', label: 'Stamp duty rate %', type: 'number', required: true },
    { name: 'surcharge', label: 'Additional surcharge/cess %', type: 'number' },
    { name: 'fixed', label: 'Fixed charges optional', type: 'number' },
    { name: 'location', label: 'Location note optional' },
    baseCurrencyField,
  ], { currency: 'INR' }, ['value', 'rate'], v => {
    const duty = n(v.value) * pct(v.rate) / 100;
    const surcharge = n(v.value) * pct(v.surcharge) / 100;
    const total = duty + surcharge + n(v.fixed);
    return `Location note: ${t(v.location, 'Not specified')}\nEstimated stamp duty: ${fmt(duty, v.currency)}\nSurcharge/cess: ${fmt(surcharge, v.currency)}\nFixed charges: ${fmt(n(v.fixed), v.currency)}\nTotal estimated duty: ${fmt(total, v.currency)}\n\nStamp duty rates vary by state/city and buyer category. Verify with an official government source.`;
  }),
  registration: make('Registration Fee Calculator', 'Estimate property registration fee and total government cost from editable values.', [
    { name: 'value', label: 'Property value', type: 'number', required: true },
    { name: 'rate', label: 'Registration fee rate %', type: 'number', required: true },
    { name: 'fixed', label: 'Fixed admin charges', type: 'number' },
    { name: 'stamp', label: 'Stamp duty amount optional', type: 'number' },
    baseCurrencyField,
  ], { currency: 'INR' }, ['value', 'rate'], v => {
    const fee = n(v.value) * pct(v.rate) / 100;
    return `Registration fee: ${fmt(fee, v.currency)}\nFixed charges: ${fmt(n(v.fixed), v.currency)}\nStamp duty amount: ${fmt(n(v.stamp), v.currency)}\nTotal estimated government cost: ${fmt(fee + n(v.fixed) + n(v.stamp), v.currency)}`;
  }),
  affordability: make('Property Affordability Calculator', 'Estimate maximum EMI capacity, loan eligibility, and affordable property price.', [
    { name: 'income', label: 'Monthly income', type: 'number', required: true },
    { name: 'debt', label: 'Existing monthly EMI/debt', type: 'number' },
    { name: 'expenses', label: 'Monthly expenses', type: 'number' },
    { name: 'down', label: 'Available down payment', type: 'number' },
    { name: 'interest', label: 'Expected loan interest rate %', type: 'number' },
    { name: 'tenure', label: 'Loan tenure years', type: 'number' },
    { name: 'ratio', label: 'Max EMI-to-income ratio %', type: 'number' },
    baseCurrencyField,
  ], { ratio: '40', tenure: '20', interest: '8.5', currency: 'INR' }, ['income'], v => {
    const maxEmi = n(v.income) * pct(v.ratio) / 100 - n(v.debt);
    const loan = principalFromEmi(maxEmi, n(v.interest), n(v.tenure) * 12);
    return `Maximum affordable EMI: ${fmt(maxEmi, v.currency)}\nEstimated loan eligibility: ${fmt(Math.max(0, loan), v.currency)}\nEstimated affordable property price: ${fmt(Math.max(0, loan) + n(v.down), v.currency)}\n${maxEmi <= 0 ? 'Warning: EMI capacity is negative after existing debt.' : 'Use this as a planning estimate only.'}`;
  }),
  downPayment: make('Down Payment Calculator', 'Calculate required down payment, loan amount, buying costs, and total cash required.', [
    { name: 'price', label: 'Property price', type: 'number', required: true },
    { name: 'percent', label: 'Down payment percentage', type: 'number', required: true },
    { name: 'buying', label: 'Additional buying costs %', type: 'number' },
    baseCurrencyField,
  ], { percent: '20', currency: 'INR' }, ['price', 'percent'], v => {
    const down = n(v.price) * pct(v.percent) / 100;
    const buying = n(v.price) * pct(v.buying) / 100;
    return `Down payment: ${fmt(down, v.currency)}\nLoan amount: ${fmt(n(v.price) - down, v.currency)}\nBuying costs: ${fmt(buying, v.currency)}\nTotal cash required: ${fmt(down + buying, v.currency)}`;
  }),
  eligibility: make('Home Loan Eligibility Calculator', 'Estimate home loan eligibility using FOIR/EMI ratio and reverse EMI formula.', [
    { name: 'income', label: 'Monthly income', type: 'number', required: true },
    { name: 'emis', label: 'Existing EMIs', type: 'number' },
    { name: 'interest', label: 'Interest rate', type: 'number' },
    { name: 'tenure', label: 'Loan tenure years', type: 'number' },
    { name: 'foir', label: 'FOIR/EMI ratio %', type: 'number' },
    baseCurrencyField,
  ], { interest: '8.5', tenure: '20', foir: '45', currency: 'INR' }, ['income'], v => {
    const available = n(v.income) * pct(v.foir) / 100 - n(v.emis);
    const loan = principalFromEmi(available, n(v.interest), n(v.tenure) * 12);
    return `Eligible EMI: ${fmt(available, v.currency)}\nEstimated loan amount: ${fmt(Math.max(0, loan), v.currency)}\n${available <= 0 ? 'Eligibility warning: existing EMIs may exceed estimated repayment capacity.' : 'Formula: reverse EMI using eligible monthly payment.'}\n\nActual eligibility depends on bank policy, credit score, age, income stability, and documents.`;
  }),
  prepayment: make('Home Loan Prepayment Calculator', 'Estimate interest savings from a home loan prepayment.', [
    { name: 'outstanding', label: 'Outstanding loan amount', type: 'number', required: true },
    { name: 'interest', label: 'Interest rate', type: 'number' },
    { name: 'tenure', label: 'Remaining tenure months', type: 'number', required: true },
    { name: 'prepay', label: 'Prepayment amount', type: 'number', required: true },
    { name: 'type', label: 'Prepayment type', type: 'select', options: ['reduce EMI', 'reduce tenure'] },
    baseCurrencyField,
  ], { type: 'reduce tenure', currency: 'INR' }, ['outstanding', 'tenure', 'prepay'], v => {
    const oldEmi = emi(n(v.outstanding), n(v.interest), n(v.tenure));
    const oldInterest = oldEmi * n(v.tenure) - n(v.outstanding);
    const principal = Math.max(0, n(v.outstanding) - n(v.prepay));
    const r = n(v.interest) / 12 / 100;
    let result = '';
    if (v.type === 'reduce EMI') {
      const newEmi = emi(principal, n(v.interest), n(v.tenure));
      const newInterest = newEmi * n(v.tenure) - principal;
      result = `New EMI: ${fmt(newEmi, v.currency)}\nInterest saved: ${fmt(oldInterest - newInterest, v.currency)}`;
    } else {
      const newTenure = r > 0 && oldEmi > principal * r ? Math.log(oldEmi / (oldEmi - principal * r)) / Math.log(1 + r) : principal / Math.max(oldEmi, 1);
      const newInterest = oldEmi * newTenure - principal;
      result = `New tenure: ${Math.ceil(newTenure)} months\nTime saved: ${Math.max(0, n(v.tenure) - newTenure).toFixed(1)} months\nInterest saved: ${fmt(oldInterest - newInterest, v.currency)}`;
    }
    return `Current EMI: ${fmt(oldEmi, v.currency)}\nOriginal remaining interest: ${fmt(oldInterest, v.currency)}\nNew principal after prepayment: ${fmt(principal, v.currency)}\n${result}`;
  }),
  propertyTax: make('Property Tax Estimator', 'Estimate annual property tax using user-entered tax rate, rebate, and fixed municipal charges.', [
    { name: 'value', label: 'Assessed property value', type: 'number', required: true },
    { name: 'rate', label: 'Tax rate %', type: 'number', required: true },
    { name: 'rebate', label: 'Rebate/exemption amount', type: 'number' },
    { name: 'fixed', label: 'Fixed municipal charges', type: 'number' },
    baseCurrencyField,
  ], { currency: 'INR' }, ['value', 'rate'], v => {
    const taxable = Math.max(n(v.value) - n(v.rebate), 0);
    const tax = taxable * pct(v.rate) / 100 + n(v.fixed);
    return `Taxable value: ${fmt(taxable, v.currency)}\nEstimated annual property tax: ${fmt(tax, v.currency)}\nMonthly equivalent: ${fmt(tax / 12, v.currency)}\n\nProperty tax rules vary by city and municipality.`;
  }),
};

const constructionConfigs: Record<string, ToolConfig> = {
  construction: make('Construction Cost Calculator', 'Estimate construction cost by area, rate per sq ft, quality level, and additional cost.', [
    { name: 'area', label: 'Built-up area', type: 'number', required: true },
    { name: 'unit', label: 'Area unit', type: 'select', options: ['sq ft', 'sq meter', 'sq yard'] },
    { name: 'rate', label: 'Construction rate per sq ft', type: 'number', required: true },
    { name: 'quality', label: 'Quality level', type: 'select', options: ['basic', 'standard', 'premium', 'luxury'] },
    { name: 'additional', label: 'Additional cost %', type: 'number' },
    baseCurrencyField,
  ], { unit: 'sq ft', quality: 'standard', currency: 'INR' }, ['area', 'rate'], v => {
    const sqFt = n(v.area) * (areaToSqFt[v.unit] || 1);
    const base = sqFt * n(v.rate);
    const quality = constructionQualityMultipliers[v.quality] || 1;
    const adjusted = base * quality;
    const additional = adjusted * pct(v.additional) / 100;
    return `Area in sq ft: ${sqFt.toFixed(2)}\nBase cost: ${fmt(base, v.currency)}\nQuality adjustment (${v.quality}): ${fmt(adjusted - base, v.currency)}\nAdditional cost: ${fmt(additional, v.currency)}\nEstimated construction cost: ${fmt(adjusted + additional, v.currency)}`;
  }),
  house: make('House Building Cost Calculator', 'Estimate total house building budget with component-wise cost.', [
    { name: 'plot', label: 'Plot area', type: 'number', required: true },
    { name: 'floors', label: 'Number of floors', type: 'number' },
    { name: 'builtup', label: 'Built-up percentage', type: 'number' },
    { name: 'rate', label: 'Rate per sq ft', type: 'number', required: true },
    { name: 'foundation', label: 'Foundation cost', type: 'number' },
    { name: 'structure', label: 'Structure cost %', type: 'number' },
    { name: 'finishing', label: 'Finishing cost %', type: 'number' },
    { name: 'services', label: 'Electrical/plumbing %', type: 'number' },
    { name: 'interior', label: 'Interior cost optional', type: 'number' },
    baseCurrencyField,
  ], { floors: '1', builtup: '70', structure: '45', finishing: '35', services: '20', currency: 'INR' }, ['plot', 'rate'], v => {
    const builtArea = n(v.plot) * pct(v.builtup) / 100 * Math.max(1, n(v.floors, 1));
    const base = builtArea * n(v.rate);
    const total = base + n(v.foundation) + n(v.interior);
    return `Total built-up area: ${builtArea.toFixed(2)} sq ft\nTotal estimated cost: ${fmt(total, v.currency)}\n\nComponent-wise cost:\n- Foundation: ${fmt(n(v.foundation), v.currency)}\n- Structure estimate: ${fmt(base * pct(v.structure) / 100, v.currency)}\n- Finishing estimate: ${fmt(base * pct(v.finishing) / 100, v.currency)}\n- Electrical/plumbing estimate: ${fmt(base * pct(v.services) / 100, v.currency)}\n- Interior: ${fmt(n(v.interior), v.currency)}`;
  }),
  paint: make('Paint Cost Calculator', 'Estimate paintable area, liters needed, paint cost, and total cost.', [
    { name: 'length', label: 'Wall length', type: 'number' },
    { name: 'height', label: 'Wall height', type: 'number' },
    { name: 'walls', label: 'Number of walls', type: 'number' },
    { name: 'area', label: 'Total wall area optional', type: 'number' },
    { name: 'openings', label: 'Doors/windows area to subtract', type: 'number' },
    { name: 'coats', label: 'Number of coats', type: 'number' },
    { name: 'coverage', label: 'Paint coverage per liter', type: 'number' },
    { name: 'price', label: 'Paint price per liter', type: 'number' },
    { name: 'labor', label: 'Labor cost optional', type: 'number' },
    baseCurrencyField,
  ], { walls: '4', coats: '2', coverage: '100', currency: 'INR' }, [], v => {
    const area = n(v.area) || n(v.length) * n(v.height) * n(v.walls, 1);
    const paintable = Math.max(area - n(v.openings), 0);
    const liters = n(v.coverage) ? paintable * n(v.coats, 1) / n(v.coverage) : 0;
    const paintCost = liters * n(v.price);
    return `Paintable area: ${paintable.toFixed(2)} sq ft\nLiters needed: ${liters.toFixed(2)}\nPaint cost: ${fmt(paintCost, v.currency)}\nLabor cost: ${fmt(n(v.labor), v.currency)}\nTotal cost: ${fmt(paintCost + n(v.labor), v.currency)}`;
  }),
  flooring: make('Flooring Cost Calculator', 'Calculate flooring area, wastage, material cost, labor cost, and total cost.', [
    { name: 'length', label: 'Room length', type: 'number', required: true },
    { name: 'width', label: 'Room width', type: 'number', required: true },
    { name: 'unit', label: 'Unit', type: 'select', options: ['feet', 'meter'] },
    { name: 'price', label: 'Flooring price per sq ft', type: 'number' },
    { name: 'wastage', label: 'Wastage %', type: 'number' },
    { name: 'labor', label: 'Labor cost per sq ft optional', type: 'number' },
    baseCurrencyField,
  ], { unit: 'feet', wastage: '10', currency: 'INR' }, ['length', 'width'], v => {
    const multiplier = v.unit === 'meter' ? 10.7639 : 1;
    const area = n(v.length) * n(v.width) * multiplier;
    const wastage = area * pct(v.wastage) / 100;
    const totalArea = area + wastage;
    const material = totalArea * n(v.price);
    const labor = area * n(v.labor);
    return `Area: ${area.toFixed(2)} sq ft\nWastage area: ${wastage.toFixed(2)} sq ft\nTotal material area: ${totalArea.toFixed(2)} sq ft\nMaterial cost: ${fmt(material, v.currency)}\nLabor cost: ${fmt(labor, v.currency)}\nTotal cost: ${fmt(material + labor, v.currency)}`;
  }),
  tile: make('Tile Calculator', 'Calculate number of tiles needed for a floor or wall.', [
    { name: 'length', label: 'Floor/wall length', type: 'number', required: true },
    { name: 'width', label: 'Floor/wall width', type: 'number', required: true },
    { name: 'tileLength', label: 'Tile length', type: 'number', required: true },
    { name: 'tileWidth', label: 'Tile width', type: 'number', required: true },
    { name: 'unit', label: 'Unit', type: 'select', options: ['inch', 'cm', 'feet', 'meter'] },
    { name: 'wastage', label: 'Wastage %', type: 'number' },
    { name: 'price', label: 'Tile price per piece optional', type: 'number' },
    baseCurrencyField,
  ], { unit: 'feet', wastage: '10', currency: 'INR' }, ['length', 'width', 'tileLength', 'tileWidth'], v => {
    const factor = v.unit === 'inch' ? 1 / 144 : v.unit === 'cm' ? 0.00107639 : v.unit === 'meter' ? 10.7639 : 1;
    const surface = n(v.length) * n(v.width) * factor;
    const tileArea = n(v.tileLength) * n(v.tileWidth) * factor;
    const needed = tileArea ? Math.ceil(surface / tileArea * (1 + pct(v.wastage) / 100)) : 0;
    return `Surface area: ${surface.toFixed(2)} sq ft\nTile area: ${tileArea.toFixed(4)} sq ft\nTiles needed: ${needed}\nBoxes estimate (10 per box): ${Math.ceil(needed / 10)}\nTotal cost: ${fmt(needed * n(v.price), v.currency)}`;
  }),
  brick: make('Brick Calculator', 'Estimate bricks needed for wall construction.', [
    { name: 'length', label: 'Wall length', type: 'number', required: true },
    { name: 'height', label: 'Wall height', type: 'number', required: true },
    { name: 'thickness', label: 'Wall thickness', type: 'select', options: ['half brick', 'one brick', 'custom'] },
    { name: 'brickLength', label: 'Brick length', type: 'number' },
    { name: 'brickHeight', label: 'Brick height', type: 'number' },
    { name: 'mortar', label: 'Mortar allowance %', type: 'number' },
    { name: 'wastage', label: 'Wastage %', type: 'number' },
    { name: 'price', label: 'Brick price optional', type: 'number' },
    baseCurrencyField,
  ], { thickness: 'half brick', brickLength: '0.75', brickHeight: '0.25', mortar: '5', wastage: '10', currency: 'INR' }, ['length', 'height'], v => {
    const wall = n(v.length) * n(v.height);
    const brickArea = n(v.brickLength) * n(v.brickHeight);
    const thicknessFactor = v.thickness === 'one brick' ? 2 : 1;
    const count = brickArea ? Math.ceil((wall / brickArea) * thicknessFactor * (1 + pct(v.mortar) / 100) * (1 + pct(v.wastage) / 100)) : 0;
    return `Wall area: ${wall.toFixed(2)} sq ft\nEstimated bricks: ${count}\nWastage included: ${pct(v.wastage).toFixed(2)}%\nCost estimate: ${fmt(count * n(v.price), v.currency)}`;
  }),
  concrete: make('Cement Concrete Calculator', 'Estimate concrete volume and cement, sand, and aggregate quantities.', [
    { name: 'length', label: 'Length', type: 'number', required: true },
    { name: 'width', label: 'Width', type: 'number', required: true },
    { name: 'depth', label: 'Depth/thickness', type: 'number', required: true },
    { name: 'unit', label: 'Unit', type: 'select', options: ['feet', 'meter'] },
    { name: 'ratio', label: 'Mix ratio', type: 'select', options: ['1:2:4', '1:1.5:3', '1:3:6', 'custom'] },
    { name: 'custom', label: 'Custom ratio cement:sand:aggregate' },
    { name: 'factor', label: 'Dry volume factor', type: 'number' },
  ], { unit: 'meter', ratio: '1:2:4', factor: '1.54' }, ['length', 'width', 'depth'], v => {
    const toMeter = v.unit === 'feet' ? 0.3048 : 1;
    const wet = n(v.length) * toMeter * n(v.width) * toMeter * n(v.depth) * toMeter;
    const ratioText = v.ratio === 'custom' ? t(v.custom, '1:2:4') : v.ratio;
    const parts = ratioText.split(':').map(part => n(part, 1));
    const total = parts.reduce((sum, item) => sum + item, 0) || 1;
    const dry = wet * n(v.factor, 1.54);
    const cementVol = dry * parts[0] / total;
    return `Concrete wet volume: ${wet.toFixed(3)} cubic meter\nDry volume: ${dry.toFixed(3)} cubic meter\nCement bags (approx 50kg): ${(cementVol / 0.035).toFixed(1)}\nSand volume: ${(dry * parts[1] / total).toFixed(3)} cubic meter\nAggregate volume: ${(dry * parts[2] / total).toFixed(3)} cubic meter\n\nFormula note: 1 cement bag is approximated as 0.035 cubic meter.`;
  }),
};

const areaRentConfigs: Record<string, ToolConfig> = {
  landArea: make('Land Area Converter', 'Convert land area between sq ft, sq meter, sq yard, acre, hectare, bigha, guntha, cent, and ground.', [
    { name: 'value', label: 'Value', type: 'number', required: true },
    { name: 'from', label: 'From unit', type: 'select', options: Object.keys(areaToSqFt) },
    { name: 'to', label: 'To unit', type: 'select', options: Object.keys(areaToSqFt) },
    { name: 'bigha', label: 'Bigha sq ft approximation', type: 'number' },
  ], { from: 'sq ft', to: 'acre', bigha: '27225' }, ['value'], v => {
    const table: Record<string, number> = { ...areaToSqFt, bigha: n(v.bigha, areaToSqFt.bigha) };
    const sqFt = n(v.value) * (table[v.from] || 1);
    const converted = sqFt / (table[v.to] || 1);
    return `${n(v.value)} ${v.from} = ${converted.toFixed(6)} ${v.to}\n\nSq ft equivalent: ${sqFt.toFixed(2)}\nConversion note: Bigha size varies by state/region. This uses a configurable approximation.`;
  }),
  carpet: make('Carpet Built-up Super Built-up Calculator', 'Convert between carpet area, built-up area, and super built-up area.', [
    { name: 'area', label: 'Known area', type: 'number', required: true },
    { name: 'type', label: 'Known area type', type: 'select', options: ['carpet', 'built-up', 'super built-up'] },
    { name: 'builtLoading', label: 'Built-up loading %', type: 'number' },
    { name: 'superLoading', label: 'Super built-up loading %', type: 'number' },
    { name: 'unit', label: 'Unit', type: 'select', options: ['sq ft', 'sq meter'] },
  ], { type: 'carpet', builtLoading: '20', superLoading: '25', unit: 'sq ft' }, ['area'], v => {
    const builtFactor = 1 + pct(v.builtLoading) / 100;
    const superFactor = 1 + pct(v.superLoading) / 100;
    let carpet = n(v.area);
    if (v.type === 'built-up') carpet = n(v.area) / builtFactor;
    if (v.type === 'super built-up') carpet = n(v.area) / builtFactor / superFactor;
    const built = carpet * builtFactor;
    const sup = built * superFactor;
    return `Carpet area: ${carpet.toFixed(2)} ${v.unit}\nBuilt-up area: ${built.toFixed(2)} ${v.unit}\nSuper built-up area: ${sup.toFixed(2)} ${v.unit}\n\nLoading explanation: Built-up and super built-up values are approximate and depend on builder definitions.`;
  }),
  room: make('Room Area Calculator', 'Calculate room area, perimeter, and total area for multiple rooms.', [
    { name: 'length', label: 'Room length', type: 'number', required: true },
    { name: 'width', label: 'Room width', type: 'number', required: true },
    { name: 'unit', label: 'Unit', type: 'select', options: ['feet', 'meter'] },
    { name: 'rooms', label: 'Number of rooms optional', type: 'number' },
  ], { unit: 'feet', rooms: '1' }, ['length', 'width'], v => {
    const area = n(v.length) * n(v.width);
    return `Room area: ${area.toFixed(2)} square ${v.unit}\nPerimeter: ${(2 * (n(v.length) + n(v.width))).toFixed(2)} ${v.unit}\nTotal area: ${(area * n(v.rooms, 1)).toFixed(2)} square ${v.unit}`;
  }),
  rentIncrease: make('Rent Increase Calculator', 'Calculate new rent after percentage or fixed increase.', [
    { name: 'rent', label: 'Current monthly rent', type: 'number', required: true },
    { name: 'type', label: 'Increase type', type: 'select', options: ['percentage', 'fixed amount'] },
    { name: 'value', label: 'Increase value', type: 'number', required: true },
    { name: 'month', label: 'Effective month optional' },
    baseCurrencyField,
  ], { type: 'percentage', currency: 'INR' }, ['rent', 'value'], v => {
    const increase = v.type === 'percentage' ? n(v.rent) * pct(v.value) / 100 : n(v.value);
    return `Effective month: ${t(v.month, 'Not specified')}\nNew monthly rent: ${fmt(n(v.rent) + increase, v.currency)}\nIncrease amount: ${fmt(increase, v.currency)}\nAnnual impact: ${fmt(increase * 12, v.currency)}`;
  }),
  deposit: make('Security Deposit Calculator', 'Calculate rental security deposit, refundable amount, and non-refundable estimate.', [
    { name: 'rent', label: 'Monthly rent', type: 'number', required: true },
    { name: 'months', label: 'Deposit months', type: 'number', required: true },
    { name: 'charges', label: 'Additional charges', type: 'number' },
    { name: 'refundable', label: 'Refundable percentage optional', type: 'number' },
    baseCurrencyField,
  ], { months: '2', refundable: '100', currency: 'INR' }, ['rent', 'months'], v => {
    const deposit = n(v.rent) * n(v.months) + n(v.charges);
    const refundable = deposit * pct(v.refundable) / 100;
    return `Total deposit: ${fmt(deposit, v.currency)}\nRefundable estimate: ${fmt(refundable, v.currency)}\nNon-refundable estimate: ${fmt(deposit - refundable, v.currency)}`;
  }),
  brokerage: make('Real Estate Brokerage Calculator', 'Calculate broker commission for rent, sale, or purchase transactions.', [
    { name: 'transaction', label: 'Transaction type', type: 'select', options: ['rent', 'sale', 'purchase'] },
    { name: 'amount', label: 'Monthly rent or property value', type: 'number', required: true },
    { name: 'type', label: 'Brokerage type', type: 'select', options: ['percentage', 'fixed amount', 'months of rent'] },
    { name: 'value', label: 'Brokerage value', type: 'number', required: true },
    baseCurrencyField,
  ], { transaction: 'rent', type: 'months of rent', currency: 'INR' }, ['amount', 'value'], v => {
    const brokerage = v.type === 'percentage' ? n(v.amount) * pct(v.value) / 100 : v.type === 'months of rent' ? n(v.amount) * n(v.value) : n(v.value);
    return `Transaction type: ${v.transaction}\nBrokerage amount: ${fmt(brokerage, v.currency)}\nTotal payable estimate: ${fmt(brokerage, v.currency)}\nExplanation: Brokerage is calculated using the selected method and user-entered rate/value.`;
  }),
};

const documentConfigs: Record<string, ToolConfig> = {
  listing: make('Property Listing Description Generator', 'Generate property listing descriptions, highlights, CTA, and search tags from local templates.', [
    { name: 'type', label: 'Property type', type: 'select', options: propertyTypes },
    { name: 'listing', label: 'Listing type', type: 'select', options: ['sale', 'rent', 'lease'] },
    { name: 'location', label: 'Location', required: true },
    { name: 'rooms', label: 'BHK/rooms' },
    { name: 'area', label: 'Area' },
    { name: 'furnishing', label: 'Furnishing status' },
    { name: 'amenities', label: 'Amenities', type: 'textarea' },
    { name: 'nearby', label: 'Nearby places', type: 'textarea' },
    { name: 'price', label: 'Price/rent' },
    { name: 'tone', label: 'Tone', type: 'select', options: ['premium', 'simple', 'professional', 'luxury', 'family-friendly'] },
  ], { type: 'apartment', listing: 'sale', tone: 'professional' }, ['location'], v => {
    const amenities = splitList(v.amenities);
    return `Short listing description:\n${t(v.rooms)} ${v.type} for ${v.listing} in ${t(v.location)} with ${t(v.area, 'well-planned space')}, ${t(v.furnishing, 'comfortable finish')}, and ${amenities.slice(0, 3).join(', ') || 'essential amenities'}.\n\nDetailed description:\nDiscover this ${t(v.tone)} ${v.type} in ${t(v.location)}. The property offers ${t(v.area, 'practical usable area')} with ${t(v.rooms, 'flexible rooms')} and ${t(v.furnishing, 'clear furnishing status')}. Amenities include ${amenities.join(', ') || 'parking, water supply, security, and everyday conveniences'}. Nearby places: ${t(v.nearby, 'schools, transit, markets, and daily essentials')}.\n\nKey highlights:\n${amenities.map(item => `- ${item}`).join('\n') || '- Add amenities to generate highlights'}\n\nCTA line: Contact now to schedule a visit and verify details.\nSearch tags: ${[v.type, v.listing, v.location, v.rooms, v.furnishing].filter(Boolean).join(', ')}`;
  }),
  ad: make('Real Estate Ad Copy Generator', 'Generate property ad copy for Facebook, Instagram, Google Ads, WhatsApp, or newspaper.', [
    { name: 'type', label: 'Property type', type: 'select', options: propertyTypes },
    { name: 'location', label: 'Location', required: true },
    { name: 'price', label: 'Price/rent' },
    { name: 'points', label: 'Main selling points', type: 'textarea', required: true },
    { name: 'audience', label: 'Target audience', type: 'select', options: ['families', 'students', 'professionals', 'investors', 'businesses'] },
    { name: 'platform', label: 'Platform', type: 'select', options: ['Facebook', 'Instagram', 'Google Ads', 'WhatsApp', 'newspaper'] },
    { name: 'tone', label: 'Tone', type: 'select', options: ['premium', 'simple', 'professional', 'luxury', 'family-friendly'] },
  ], { type: 'apartment', audience: 'families', platform: 'Facebook', tone: 'professional' }, ['location', 'points'], v => {
    const points = splitList(v.points);
    return `Ad headline:\n${t(v.type)} in ${t(v.location)} for ${t(v.audience)}\n\nPrimary text:\nLooking for a ${t(v.tone)} ${t(v.type)} in ${t(v.location)}? This property offers ${points.slice(0, 3).join(', ')}. ${t(v.price) ? `Price/rent: ${t(v.price)}.` : ''} Verify all details before booking.\n\nShort caption:\n${points[0] || 'Prime property'} in ${t(v.location)}. Enquire today.\n\nCTA: Schedule a visit\nHashtags: #RealEstate #Property #${slugify(t(v.location)).replace(/-/g, '')} #${slugify(t(v.type)).replace(/-/g, '')}`;
  }),
  title: make('Property Title Generator', 'Generate 15 listing title ideas with character counts.', [
    { name: 'type', label: 'Property type', type: 'select', options: propertyTypes },
    { name: 'size', label: 'BHK/size' },
    { name: 'location', label: 'Location', required: true },
    { name: 'feature', label: 'Main feature' },
    { name: 'listing', label: 'Listing type', type: 'select', options: ['sale', 'rent', 'lease'] },
    { name: 'tone', label: 'Tone', type: 'select', options: ['SEO-friendly', 'premium', 'short', 'family', 'investment'] },
  ], { type: 'apartment', listing: 'sale', tone: 'SEO-friendly' }, ['location'], v => {
    const titles = [
      `${t(v.size)} ${v.type} for ${v.listing} in ${t(v.location)}`,
      `${t(v.feature, 'Well-located')} ${v.type} in ${t(v.location)}`,
      `${t(v.size)} ${v.type} near key amenities in ${t(v.location)}`,
      `Ready ${v.type} for ${v.listing} at ${t(v.location)}`,
      `${t(v.tone)} ${v.type} listing in ${t(v.location)}`,
      `Spacious ${t(v.size)} ${v.type} with ${t(v.feature, 'modern features')}`,
      `${v.type} for ${v.listing} - ${t(v.location)} ${t(v.feature)}`,
      `Prime ${v.type} opportunity in ${t(v.location)}`,
      `${t(v.size)} property for ${v.listing} in ${t(v.location)}`,
      `Visit-ready ${v.type} with ${t(v.feature, 'essential amenities')}`,
      `${t(v.location)} ${v.type} for home buyers and investors`,
      `Comfortable ${v.type} for ${v.listing} in ${t(v.location)}`,
      `${t(v.feature, 'Quality')} ${v.type} listing in ${t(v.location)}`,
      `${v.listing} listing: ${t(v.size)} ${v.type} in ${t(v.location)}`,
      `Explore this ${v.type} in ${t(v.location)} today`,
    ];
    return `Property title ideas:\n${titles.map(item => `- ${item} (${item.length} chars)`).join('\n')}`;
  }),
  receipt: make('Landlord Rent Receipt Generator', 'Generate a rent receipt with receipt number, rent month, payment mode, and signature block.', [
    { name: 'landlord', label: 'Landlord name', required: true },
    { name: 'tenant', label: 'Tenant name', required: true },
    { name: 'address', label: 'Property address', type: 'textarea' },
    { name: 'amount', label: 'Rent amount', type: 'number', required: true },
    { name: 'month', label: 'Rent month', required: true },
    { name: 'date', label: 'Payment date', type: 'date' },
    { name: 'mode', label: 'Payment mode' },
    { name: 'receipt', label: 'Receipt number' },
    baseCurrencyField,
    { name: 'pan', label: 'PAN/tax ID optional' },
    { name: 'signature', label: 'Signature name' },
  ], { currency: 'INR', mode: 'bank transfer' }, ['landlord', 'tenant', 'amount', 'month'], v => `RENT RECEIPT\n\nReceipt No: ${t(v.receipt, 'Not specified')}\nDate: ${t(v.date, 'Not specified')}\nReceived from: ${t(v.tenant)}\nLandlord: ${t(v.landlord)}\nProperty: ${t(v.address)}\nRent month: ${t(v.month)}\nAmount received: ${fmt(n(v.amount), v.currency)}\nPayment mode: ${t(v.mode)}\nPAN/Tax ID: ${t(v.pan, 'Not provided')}\n\nThis confirms receipt of rent for the above period.\n\nSignature:\n${t(v.signature, t(v.landlord))}`, { storageKey: 'real-estate-rent-receipt-draft', legal: true }),
  leaseRenewal: make('Lease Renewal Letter Generator', 'Generate a lease renewal letter and terms summary.', [
    { name: 'landlord', label: 'Landlord/property manager name', required: true },
    { name: 'tenant', label: 'Tenant name', required: true },
    { name: 'address', label: 'Property address', type: 'textarea' },
    { name: 'currentEnd', label: 'Current lease end date', type: 'date' },
    { name: 'startDate', label: 'New lease start date', type: 'date' },
    { name: 'endDate', label: 'New lease end date', type: 'date' },
    { name: 'rent', label: 'New rent amount', type: 'number' },
    { name: 'terms', label: 'Updated terms', type: 'textarea' },
    { name: 'deadline', label: 'Response deadline', type: 'date' },
    { name: 'contact', label: 'Contact info' },
    baseCurrencyField,
  ], { currency: 'INR' }, ['landlord', 'tenant'], v => `LEASE RENEWAL LETTER\n\nDear ${t(v.tenant)},\n\nThis letter is regarding renewal of the lease for ${t(v.address, 'the rented property')}. The current lease ends on ${t(v.currentEnd, '[current lease end date]')}.\n\nProposed renewal terms:\n- New lease start date: ${t(v.startDate)}\n- New lease end date: ${t(v.endDate)}\n- New rent amount: ${fmt(n(v.rent), v.currency)}\n- Updated terms: ${t(v.terms, 'No additional changes stated')}\n\nPlease respond by ${t(v.deadline, '[response deadline]')} using ${t(v.contact, '[contact info]')}.\n\nSincerely,\n${t(v.landlord)}\n\nThis is a general template and should be reviewed for local legal requirements.`, { storageKey: 'real-estate-lease-renewal-draft', legal: true }),
};

const otherConfigs: Record<string, ToolConfig> = {
  moving: make('Moving Cost Calculator', 'Estimate moving and relocation cost.', [
    { name: 'distance', label: 'Distance', type: 'number', required: true },
    { name: 'unit', label: 'Distance unit', type: 'select', options: ['km', 'miles'] },
    { name: 'rooms', label: 'Number of rooms', type: 'number' },
    { name: 'packing', label: 'Packing cost', type: 'number' },
    { name: 'base', label: 'Transport base cost', type: 'number' },
    { name: 'rate', label: 'Cost per km/mile', type: 'number' },
    { name: 'labor', label: 'Labor cost', type: 'number' },
    { name: 'insurance', label: 'Insurance cost optional', type: 'number' },
    { name: 'extra', label: 'Extra services', type: 'number' },
    baseCurrencyField,
  ], { unit: 'km', currency: 'INR' }, ['distance'], v => {
    const transport = n(v.base) + n(v.distance) * n(v.rate);
    return `Transport cost: ${fmt(transport, v.currency)}\nPacking cost: ${fmt(n(v.packing), v.currency)}\nLabor cost: ${fmt(n(v.labor), v.currency)}\nInsurance: ${fmt(n(v.insurance), v.currency)}\nExtra services: ${fmt(n(v.extra), v.currency)}\nEstimated moving cost: ${fmt(transport + n(v.packing) + n(v.labor) + n(v.insurance) + n(v.extra), v.currency)}`;
  }),
  maintenance: make('Property Maintenance Cost Planner', 'Plan annual and monthly property maintenance cost.', [
    { name: 'value', label: 'Property value', type: 'number', required: true },
    { name: 'rate', label: 'Annual maintenance rate %', type: 'number' },
    { name: 'hoa', label: 'Monthly society/HOA charges', type: 'number' },
    { name: 'reserve', label: 'Repair reserve monthly', type: 'number' },
    { name: 'insurance', label: 'Insurance yearly', type: 'number' },
    { name: 'tax', label: 'Property tax yearly', type: 'number' },
    { name: 'other', label: 'Other expenses', type: 'number' },
    baseCurrencyField,
  ], { rate: '1', currency: 'INR' }, ['value'], v => {
    const annual = n(v.value) * pct(v.rate) / 100;
    const total = annual + n(v.hoa) * 12 + n(v.reserve) * 12 + n(v.insurance) + n(v.tax) + n(v.other);
    return `Annual maintenance reserve: ${fmt(annual, v.currency)}\nHOA/society yearly: ${fmt(n(v.hoa) * 12, v.currency)}\nRepair reserve yearly: ${fmt(n(v.reserve) * 12, v.currency)}\nInsurance yearly: ${fmt(n(v.insurance), v.currency)}\nProperty tax yearly: ${fmt(n(v.tax), v.currency)}\nOther expenses: ${fmt(n(v.other), v.currency)}\nTotal annual cost: ${fmt(total, v.currency)}\nMonthly average: ${fmt(total / 12, v.currency)}`;
  }),
  comparison: make('Real Estate Investment Comparison', 'Compare multiple property investments by yield, future value, and ROI.', [
    { name: 'properties', label: 'Properties (Name | Purchase price | Monthly rent | Annual expenses | Appreciation % | Holding years | Invested amount)', type: 'textarea', required: true },
    baseCurrencyField,
  ], { currency: 'INR', properties: 'Property A | 5000000 | 25000 | 60000 | 4 | 5 | 1200000\nProperty B | 6500000 | 32000 | 80000 | 5 | 5 | 1600000' }, ['properties'], v => {
    const data = rows(v.properties).map(row => {
      const price = n(row[1]);
      const annualRent = n(row[2]) * 12;
      const netIncome = annualRent - n(row[3]);
      const years = n(row[5], 1);
      const future = price * Math.pow(1 + n(row[4]) / 100, years);
      const profit = netIncome * years + (future - price);
      const invested = n(row[6], price);
      return { name: row[0], price, annualRent, netIncome, grossYield: price ? annualRent / price * 100 : 0, netYield: price ? netIncome / price * 100 : 0, future, roi: invested ? profit / invested * 100 : 0 };
    });
    const best = [...data].sort((a, b) => b.roi - a.roi)[0];
    return `Best option by estimated ROI: ${best?.name || 'Add property rows'}\n\n${data.map(item => `${item.name}\n- Annual rent: ${fmt(item.annualRent, v.currency)}\n- Net annual income: ${fmt(item.netIncome, v.currency)}\n- Gross yield: ${item.grossYield.toFixed(2)}%\n- Net yield: ${item.netYield.toFixed(2)}%\n- Future value: ${fmt(item.future, v.currency)}\n- Estimated ROI: ${item.roi.toFixed(2)}%`).join('\n\n')}`;
  }, { storageKey: 'real-estate-investment-comparison-draft', csv: v => csvFromRows([['Property', 'Purchase Price', 'Monthly Rent', 'Annual Expenses', 'Appreciation %', 'Holding Years', 'Invested Amount'], ...rows(v.properties)]) }),
};

const configs = { ...calculatorConfigs, ...constructionConfigs, ...areaRentConfigs, ...documentConfigs, ...otherConfigs };

export const HomeLoanEMICalculator = () => <RealEstateTool config={configs.emi} />;
export const MortgageCalculatorRealEstate = () => <RealEstateTool config={configs.mortgage} />;
export const RentVsBuyCalculator = () => <RealEstateTool config={configs.rentBuy} />;
export const PropertyROICalculator = () => <RealEstateTool config={configs.roi} />;
export const RentalYieldCalculator = () => <RealEstateTool config={configs.rentalYield} />;
export const StampDutyCalculator = () => <RealEstateTool config={configs.stampDuty} />;
export const RegistrationFeeCalculator = () => <RealEstateTool config={configs.registration} />;
export const PropertyAffordabilityCalculator = () => <RealEstateTool config={configs.affordability} />;
export const DownPaymentCalculator = () => <RealEstateTool config={configs.downPayment} />;
export const LoanEligibilityCalculator = () => <RealEstateTool config={configs.eligibility} />;
export const HomeLoanPrepaymentCalculator = () => <RealEstateTool config={configs.prepayment} />;
export const PropertyTaxEstimator = () => <RealEstateTool config={configs.propertyTax} />;
export const ConstructionCostCalculator = () => <RealEstateTool config={configs.construction} />;
export const HouseBuildingCostCalculator = () => <RealEstateTool config={configs.house} />;
export const PaintCostCalculator = () => <RealEstateTool config={configs.paint} />;
export const FlooringCostCalculator = () => <RealEstateTool config={configs.flooring} />;
export const TileCalculator = () => <RealEstateTool config={configs.tile} />;
export const BrickCalculator = () => <RealEstateTool config={configs.brick} />;
export const CementConcreteCalculator = () => <RealEstateTool config={configs.concrete} />;
export const LandAreaConverter = () => <RealEstateTool config={configs.landArea} />;
export const CarpetBuiltupSuperBuiltupCalculator = () => <RealEstateTool config={configs.carpet} />;
export const RoomAreaCalculator = () => <RealEstateTool config={configs.room} />;
export const RentIncreaseCalculator = () => <RealEstateTool config={configs.rentIncrease} />;
export const SecurityDepositCalculator = () => <RealEstateTool config={configs.deposit} />;
export const BrokerageCalculator = () => <RealEstateTool config={configs.brokerage} />;
export const PropertyListingDescriptionGenerator = () => <RealEstateTool config={configs.listing} />;
export const RealEstateAdCopyGenerator = () => <RealEstateTool config={configs.ad} />;
export const PropertyTitleGenerator = () => <RealEstateTool config={configs.title} />;
export const PropertyInspectionChecklist = () => <ChecklistTool title="Property Inspection Checklist" subtitle="Create and track a property visit checklist for buying, renting, or investment review." tasks={propertyInspectionTasks} storageKey="real-estate-property-inspection-checklist" legal />;
export const MovingCostCalculator = () => <RealEstateTool config={configs.moving} />;
export const TenantScreeningChecklist = () => <ChecklistTool title="Tenant Screening Checklist" subtitle="Create a landlord tenant verification checklist for basic, standard, or detailed screening." tasks={tenantScreeningTasks.detailed} storageKey="real-estate-tenant-screening-checklist" legal />;
export const LandlordRentReceiptGenerator = () => <RealEstateTool config={configs.receipt} />;
export const LeaseRenewalLetterGenerator = () => <RealEstateTool config={configs.leaseRenewal} />;
export const PropertyMaintenanceCostPlanner = () => <RealEstateTool config={configs.maintenance} />;
export const RealEstateInvestmentComparison = () => <RealEstateTool config={configs.comparison} />;



