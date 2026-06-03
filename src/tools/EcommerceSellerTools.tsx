import { useEffect, useMemo, useState } from 'react';
import { Copy, Download, Printer, RotateCcw, Save, ShoppingBag, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { currentStoredCurrency, formatStoredMoney } from '../utils/currency/localizedMoney';
import {
  ecommercePlatforms,
  launchChecklistTasks,
  moneySymbol,
  productCategories,
  safeReadStorage,
  safeWriteStorage,
  slugify,
  splitList,
  storeAuditTasks,
  toNumber,
} from '../data/ecommerceSellerData';

type FieldType = 'text' | 'email' | 'url' | 'number' | 'textarea' | 'select';
type Values = Record<string, string>;
type Field = { name: string; label: string; type?: FieldType; options?: string[]; placeholder?: string; required?: boolean };
type ToolConfig = {
  title: string;
  subtitle: string;
  fields: Field[];
  initial: Values;
  required?: string[];
  storageKey?: string;
  note?: string;
  tips?: string[];
  csv?: (values: Values) => string;
  html?: (values: Values, output: string) => string;
  render: (values: Values) => string;
};

const commonFaqs: [string, string][] = [
  ['Is this connected to marketplace APIs?', 'No. These tools use local formulas and templates. Verify marketplace fees, policies, and keyword data on the actual platform before publishing.'],
  ['Can I copy or download the result?', 'Yes. Results can be copied and downloaded as TXT, and tools with tables or documents also support CSV/HTML where useful.'],
  ['Is my data saved?', 'Only tools with draft saving use browser localStorage. Cloud saving needs backend/login support.'],
  ['Can I use this for Amazon, Shopify, Flipkart, Etsy, and eBay?', 'Yes, templates support those platforms, but final listings should be reviewed against current marketplace policies.'],
];

const text = (value?: string, fallback = '') => (value || '').trim() || fallback;
const list = (value?: string) => splitList(value || '');
const n = (value?: string, fallback = 0) => toNumber(value, fallback);
const pct = (value?: string) => Math.max(0, n(value));
const fmt = (value: number, currency = currentStoredCurrency()) => formatStoredMoney(value, currency);
const lines = (title: string, body: string | string[]) => `${title}\n${Array.isArray(body) ? body.join('\n') : body}\n`;

function downloadFile(name: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

const escapeHtml = (input: string) => input.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const asHtml = (title: string, output: string) => `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>body{font-family:Arial,sans-serif;max-width:900px;margin:32px auto;padding:0 24px;line-height:1.6;color:#111827}pre{white-space:pre-wrap;font-family:inherit}.box{border:1px solid #ddd;border-radius:12px;padding:20px}</style></head><body><h1>${escapeHtml(title)}</h1><div class="box"><pre>${escapeHtml(output)}</pre></div></body></html>`;

function EcommerceTool({ config }: { config: ToolConfig }) {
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
      if (!text(values[key])) next.push(`Please enter ${config.fields.find(field => field.name === key)?.label.toLowerCase() || key}.`);
    });
    config.fields.forEach(field => {
      const value = values[field.name];
      if (field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) next.push('Please enter a valid email address.');
      if (field.type === 'url' && value && !/^https?:\/\/.+\..+/i.test(value)) next.push('Please enter a valid URL starting with http:// or https://.');
      if (field.type === 'number' && value && Number(value) < 0) next.push(`${field.label} cannot be negative.`);
    });
    return next;
  }, [config.fields, config.required, values]);

  const update = (name: string, value: string) => setValues(current => ({ ...current, [name]: value }));
  const reset = () => {
    setValues(initialValues);
    setMessage('Form reset.');
  };
  const copy = async (content = edited) => {
    try {
      await navigator.clipboard.writeText(content);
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
  const appendLine = (fieldName: string, sample: string) => update(fieldName, `${values[fieldName] ? `${values[fieldName]}\n` : ''}${sample}`);
  const removeLastLine = (fieldName: string) => update(fieldName, (values[fieldName] || '').split('\n').slice(0, -1).join('\n'));
  const lineField = config.fields.find(field => ['items', 'specRows', 'products', 'rows'].includes(field.name));

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-6">
        <div className={`mb-2 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold uppercase ${darkMode ? 'bg-emerald-500/20 text-emerald-200' : 'bg-emerald-50 text-emerald-700'}`}>
          <ShoppingBag className="h-4 w-4" /> E-commerce Seller Tools
        </div>
        <h1 className={`text-3xl font-extrabold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{config.title}</h1>
        <p className={`mt-2 max-w-3xl text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{config.subtitle}</p>
        {config.note && <p className={`mt-3 rounded-2xl border p-3 text-sm ${darkMode ? 'border-amber-500/30 bg-amber-500/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>{config.note}</p>}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.88fr)]">
        <section className={`rounded-2xl border p-4 sm:p-5 ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Seller inputs</h2>
            {config.storageKey && <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Saved in this browser only.</span>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {config.fields.map(field => (
              <label key={field.name} className={field.type === 'textarea' ? 'sm:col-span-2' : ''}>
                <span className={`mb-1 block text-sm font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{field.label}{field.required ? ' *' : ''}</span>
                {field.type === 'textarea' ? (
                  <textarea value={values[field.name] || ''} onChange={e => update(field.name, e.target.value)} placeholder={field.placeholder} className={`min-h-[96px] w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500 ${darkMode ? 'border-gray-700 bg-gray-900 text-white' : 'border-gray-300 bg-white text-gray-900'}`} />
                ) : field.type === 'select' ? (
                  <select value={values[field.name] || ''} onChange={e => update(field.name, e.target.value)} className={`w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500 ${darkMode ? 'border-gray-700 bg-gray-900 text-white' : 'border-gray-300 bg-white text-gray-900'}`}>
                    {(field.options || []).map(option => <option key={option} value={option}>{option}</option>)}
                  </select>
                ) : (
                  <input type={field.type || 'text'} value={values[field.name] || ''} onChange={e => update(field.name, e.target.value)} placeholder={field.placeholder} className={`w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500 ${darkMode ? 'border-gray-700 bg-gray-900 text-white' : 'border-gray-300 bg-white text-gray-900'}`} />
                )}
              </label>
            ))}
          </div>
          {lineField && (
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => appendLine(lineField.name, lineField.name === 'items' ? 'Sample Product | SKU-001 | 1 | 499 | yes' : 'Sample row | Value | Note')} className="rounded-xl bg-emerald-600 px-3 py-2 text-sm font-bold text-white hover:bg-emerald-700">Add row</button>
              <button type="button" onClick={() => removeLastLine(lineField.name)} className={`rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>Remove last row</button>
            </div>
          )}
          {errors.length > 0 && (
            <div className={`mt-4 rounded-xl border p-3 text-sm ${darkMode ? 'border-red-500/30 bg-red-500/10 text-red-100' : 'border-red-200 bg-red-50 text-red-700'}`}>
              {errors.slice(0, 3).map(error => <div key={error}>{error}</div>)}
            </div>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            {config.storageKey && (
              <>
                <button type="button" onClick={save} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"><Save className="h-4 w-4" />Save draft</button>
                <button type="button" onClick={clear} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><Trash2 className="h-4 w-4" />Clear saved</button>
              </>
            )}
            <button type="button" onClick={reset} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><RotateCcw className="h-4 w-4" />Reset</button>
          </div>
        </section>

        <aside className={`rounded-2xl border p-4 sm:p-5 lg:sticky lg:top-24 lg:self-start ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Live preview</h2>
            <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{edited.length} chars</span>
          </div>
          <textarea aria-label={`${config.title} editable result`} value={edited} onChange={e => setEdited(e.target.value)} className={`min-h-[420px] w-full rounded-2xl border p-4 text-sm leading-6 outline-none focus:ring-2 focus:ring-emerald-500 ${darkMode ? 'border-gray-700 bg-gray-950 text-gray-100' : 'border-gray-200 bg-gray-50 text-gray-800'}`} />
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => copy()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-bold text-white hover:bg-emerald-700"><Copy className="h-4 w-4" />Copy</button>
            <button type="button" onClick={() => downloadFile(`${slugify(config.title)}.txt`, edited, 'text/plain')} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><Download className="h-4 w-4" />TXT</button>
            <button type="button" onClick={() => downloadFile(`${slugify(config.title)}.html`, config.html ? config.html(values, edited) : asHtml(config.title, edited), 'text/html')} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><Download className="h-4 w-4" />HTML</button>
            {config.csv ? (
              <button type="button" onClick={() => downloadFile(`${slugify(config.title)}.csv`, config.csv?.(values) || '', 'text/csv')} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><Download className="h-4 w-4" />CSV</button>
            ) : (
              <button type="button" onClick={print} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><Printer className="h-4 w-4" />Print</button>
            )}
          </div>
          {config.csv && <button type="button" onClick={print} className={`mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><Printer className="h-4 w-4" />Print</button>}
          {message && <p className={`mt-3 text-sm ${darkMode ? 'text-emerald-200' : 'text-emerald-700'}`}>{message}</p>}
        </aside>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <InfoCard title="How to use" items={['Add product, store, cost, or marketplace details.', 'Review the live preview or calculator result.', 'Copy, download, export, or print the finished result.']} />
        <InfoCard title="Logic used" items={config.tips || ['Uses local templates, editable percentages, and transparent formulas.', 'No live marketplace fee, keyword volume, shipping rate, or tax data is claimed.', 'Verify platform policies before publishing listings or documents.']} />
        <InfoCard title="Seller notes" items={['Use customer language in titles and descriptions.', 'Track fees, ad spend, returns, and shipping before scaling.', 'Save drafts locally only when browser storage is available.']} />
      </div>

      <section className={`mt-8 rounded-2xl border p-5 ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
        <h2 className={`mb-4 text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{config.title} FAQ</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {commonFaqs.map(([q, a]) => (
            <div key={q} className={`rounded-xl border p-4 ${darkMode ? 'border-gray-700 bg-gray-900/60 text-gray-300' : 'border-gray-200 bg-gray-50 text-gray-700'}`}>
              <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{q}</h3>
              <p className="mt-1 text-sm">{a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function InfoCard({ title, items }: { title: string; items: string[] }) {
  const { darkMode } = useApp();
  return (
    <div className={`rounded-2xl border p-5 ${darkMode ? 'border-gray-700 bg-gray-800 text-gray-300' : 'border-gray-200 bg-white text-gray-700'}`}>
      <h2 className={`mb-3 text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{title}</h2>
      <ul className="space-y-2 text-sm">{items.map(item => <li key={item} className="flex gap-2"><span className="text-emerald-500">â€¢</span><span>{item}</span></li>)}</ul>
    </div>
  );
}

function ChecklistTool({ title, subtitle, tasks, storageKey, scoreMode = false }: { title: string; subtitle: string; tasks: string[]; storageKey: string; scoreMode?: boolean }) {
  const { darkMode } = useApp();
  const [checked, setChecked] = useState<string[]>(() => safeReadStorage(storageKey, [] as string[]));
  const progress = Math.round((checked.length / tasks.length) * 100);
  const output = `${title}\n\nProgress: ${progress}% (${checked.length}/${tasks.length})\n\nCompleted:\n${checked.map(item => `- ${item}`).join('\n') || '- None yet'}\n\nMissing:\n${tasks.filter(item => !checked.includes(item)).map(item => `- ${item}`).join('\n') || '- All done'}\n\nSuggestions:\n${scoreMode ? 'Prioritize missing trust, checkout, mobile, product-page, and SEO items before increasing paid traffic.' : 'Finish listing copy, photos, pricing, inventory, policies, checkout testing, and post-launch review monitoring.'}`;
  const toggle = (task: string) => {
    const next = checked.includes(task) ? checked.filter(item => item !== task) : [...checked, task];
    setChecked(next);
    safeWriteStorage(storageKey, next);
  };
  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <h1 className={`text-3xl font-extrabold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{title}</h1>
      <p className={`mt-2 max-w-3xl text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{subtitle}</p>
      <p className={`mt-3 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Saved in this browser only. This is a manual checklist, not a live website or marketplace audit.</p>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.8fr)]">
        <section className={`rounded-2xl border p-5 ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
          <div className={`mb-4 h-3 rounded-full ${darkMode ? 'bg-gray-900' : 'bg-gray-100'}`}><div className="h-3 rounded-full bg-emerald-500" style={{ width: `${progress}%` }} /></div>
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
            <button type="button" onClick={() => navigator.clipboard.writeText(output)} className="rounded-xl bg-emerald-600 px-3 py-2 text-sm font-bold text-white">Copy</button>
            <button type="button" onClick={() => downloadFile(`${slugify(title)}.txt`, output, 'text/plain')} className={`rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200' : 'bg-gray-100 text-gray-700'}`}>Download TXT</button>
          </div>
        </aside>
      </div>
    </div>
  );
}

const baseProductFields: Field[] = [
  { name: 'product', label: 'Product name', required: true },
  { name: 'category', label: 'Product category', type: 'select', options: productCategories },
  { name: 'customer', label: 'Target customer' },
  { name: 'benefits', label: 'Main benefits', type: 'textarea' },
  { name: 'features', label: 'Features', type: 'textarea' },
  { name: 'specs', label: 'Material/ingredients/specs', type: 'textarea' },
  { name: 'tone', label: 'Brand tone', type: 'select', options: ['professional', 'premium', 'friendly', 'luxury', 'simple', 'persuasive'] },
  { name: 'length', label: 'Description length', type: 'select', options: ['short', 'medium', 'detailed'] },
  { name: 'platform', label: 'Platform', type: 'select', options: ['Shopify', 'Amazon', 'Flipkart', 'Etsy', 'eBay', 'general store'] },
];

const titleIdeas = (v: Values) => {
  const product = text(v.product, '[Product]');
  const brand = text(v.brand);
  const keyword = text(v.keyword, product);
  const feature = text(v.feature, 'premium quality');
  const detail = text(v.detail);
  const category = text(v.category, 'product');
  const prefix = brand ? `${brand} ` : '';
  return [
    `${prefix}${product} - ${feature} ${category} for ${text(v.platform, 'online stores')}`,
    `${prefix}${keyword} ${detail} | ${feature} ${product}`,
    `${product} for ${text(v.customer, 'Everyday Use')} - ${feature}`,
    `${prefix}${product} ${detail} - ${text(v.style, 'SEO-friendly')} ${category}`,
    `${keyword} by ${brand || 'Trusted Brand'} - ${feature}`,
    `${product} with ${feature} for ${text(v.platform, 'marketplace')} Sellers`,
    `${prefix}${detail} ${product} - ${keyword}`,
    `${feature} ${product} for ${text(v.customer, 'Smart Buyers')}`,
    `${product} ${category} | ${feature} | ${detail || 'Best Value'}`,
    `${prefix}${keyword} - ${product} for Gifts, Daily Use and Online Shopping`,
    `${product} ${detail} with ${feature}`,
    `${brand || 'Premium'} ${product} ${keyword}`,
    `${product} for ${text(v.customer, 'Customers')} - ${text(v.category, 'Category')} Essential`,
    `${feature} ${keyword} ${detail}`,
    `${prefix}${product}: ${feature}, ${text(v.category, 'useful')} and Seller Ready`,
  ];
};

const productDescription = (v: Values) => {
  const benefits = list(v.benefits);
  const features = list(v.features);
  return [
    lines('Short description', `${text(v.product, '[Product]')} is a ${text(v.tone, 'professional')} ${text(v.category, 'product')} designed for ${text(v.customer, 'online shoppers')}. It helps customers ${benefits[0] || 'solve everyday needs'} with a clean, reliable buying experience.`),
    lines('Detailed description', `${text(v.product, '[Product]')} brings together ${features.slice(0, 3).join(', ') || 'practical features'} and ${text(v.specs, 'quality materials/specifications')}. Ideal for ${text(v.customer, 'your target customer')}, this ${text(v.platform, 'store')} listing highlights clear benefits, useful details, and reasons to buy.`),
    lines('Key benefits', benefits.length ? benefits.map(item => `- ${item}`) : ['- Practical value', '- Easy to understand', '- Seller-ready positioning']),
    lines('Product highlights', features.length ? features.map(item => `- ${item}`) : ['- Clear feature set', '- Strong product promise', '- Works for marketplace listings']),
    lines('CTA line', `Add ${text(v.product, 'this product')} to your cart today and make every purchase feel easier.`),
  ].join('\n');
};

const calcConfigs: Record<string, ToolConfig> = {
  productDescription: {
    title: 'Product Description Generator',
    subtitle: 'Create product descriptions for Shopify, Amazon, Flipkart, Etsy, eBay, and online stores using structured local templates.',
    storageKey: 'ecommerce-product-description-draft',
    fields: baseProductFields,
    initial: { category: 'fashion', tone: 'professional', length: 'medium', platform: 'Shopify' },
    required: ['product'],
    render: productDescription,
  },
  productTitle: {
    title: 'Product Title Generator',
    subtitle: 'Generate optimized product title ideas using local title templates with character counts.',
    note: 'No keyword volume is used or claimed. Validate marketplace rules before publishing.',
    fields: [
      { name: 'product', label: 'Product name', required: true }, { name: 'keyword', label: 'Main keyword', required: true }, { name: 'brand', label: 'Brand name optional' },
      { name: 'category', label: 'Category' }, { name: 'feature', label: 'Key feature' }, { name: 'detail', label: 'Size/color/material optional' },
      { name: 'platform', label: 'Target platform', type: 'select', options: ['Amazon', 'Shopify', 'Flipkart', 'Etsy', 'eBay', 'general'] },
      { name: 'style', label: 'Style', type: 'select', options: ['SEO-friendly', 'premium', 'short', 'marketplace', 'benefit-focused'] },
    ],
    initial: { platform: 'Amazon', style: 'SEO-friendly' },
    required: ['product', 'keyword'],
    render: v => `Product title ideas\n\n${titleIdeas(v).map((item, index) => `${index + 1}. ${item} (${item.length} chars)`).join('\n')}\n\nNote: Check marketplace title limits before publishing.`,
  },
  productSeo: {
    title: 'Product SEO Generator',
    subtitle: 'Create SEO title, meta description, slug, tags, search keywords, and product image alt text suggestions.',
    fields: [
      { name: 'product', label: 'Product name', required: true }, { name: 'keyword', label: 'Main keyword', required: true }, { name: 'secondary', label: 'Secondary keywords', type: 'textarea' },
      { name: 'category', label: 'Category' }, { name: 'brand', label: 'Brand name' }, { name: 'benefits', label: 'Benefits', type: 'textarea' }, { name: 'audience', label: 'Target audience' },
      { name: 'platform', label: 'Platform', type: 'select', options: ['website', 'Shopify', 'WooCommerce', 'Amazon', 'Etsy', 'Flipkart'] },
    ],
    initial: { platform: 'Shopify' },
    required: ['product', 'keyword'],
    render: v => {
      const title = `${text(v.keyword)} - ${text(v.product)}${text(v.brand) ? ` by ${text(v.brand)}` : ''}`.slice(0, 60);
      const desc = `Buy ${text(v.product)} for ${text(v.audience, 'online shoppers')}. ${text(v.benefits, 'Premium quality, practical features, and seller-ready product details.')}`.slice(0, 160);
      const tags = [...list(v.secondary), text(v.keyword), text(v.category), text(v.brand)].filter(Boolean);
      return `SEO title (${title.length}/60): ${title}\nMeta description (${desc.length}/160): ${desc}\nProduct slug: ${slugify(`${text(v.brand)} ${text(v.product)} ${text(v.keyword)}`)}\nTags: ${tags.join(', ')}\nSearch keywords: ${tags.concat(list(v.benefits)).filter(Boolean).join(', ')}\nShort SEO description: ${desc}\nImage alt text suggestions:\n- ${text(v.product)} ${text(v.keyword)} for ${text(v.audience, 'customers')}\n- ${text(v.brand, 'Brand')} ${text(v.product)} ${text(v.category)} product image\n- ${text(v.product)} with ${list(v.benefits)[0] || 'key features'}`;
    },
  },
  ecommerceProfit: {
    title: 'E-commerce Profit Calculator',
    subtitle: 'Calculate profit after product cost, shipping, ads, fees, taxes, expected returns, and quantity.',
    fields: [
      { name: 'price', label: 'Selling price', type: 'number', required: true }, { name: 'productCost', label: 'Product cost', type: 'number' }, { name: 'packaging', label: 'Packaging cost', type: 'number' },
      { name: 'shipping', label: 'Shipping cost', type: 'number' }, { name: 'platformFee', label: 'Marketplace/platform fee %', type: 'number' }, { name: 'paymentFee', label: 'Payment gateway fee %', type: 'number' },
      { name: 'tax', label: 'Tax/GST %', type: 'number' }, { name: 'adSpend', label: 'Ad spend per order', type: 'number' }, { name: 'returnRate', label: 'Return rate %', type: 'number' },
      { name: 'returnCost', label: 'Return handling cost', type: 'number' }, { name: 'qty', label: 'Quantity/orders', type: 'number', required: true }, { name: 'currency', label: 'Currency', type: 'select', options: ['INR', 'USD', 'EUR', 'GBP'] },
    ],
    initial: { qty: '1', currency: 'INR' },
    required: ['price', 'qty'],
    render: v => {
      const price = n(v.price), qty = Math.max(1, n(v.qty, 1));
      const grossRevenue = price * qty;
      const base = n(v.productCost) + n(v.packaging) + n(v.shipping) + n(v.adSpend);
      const platform = price * pct(v.platformFee) / 100;
      const payment = price * pct(v.paymentFee) / 100;
      const tax = price * pct(v.tax) / 100;
      const returns = pct(v.returnRate) / 100 * n(v.returnCost);
      const totalCostPerOrder = base + platform + payment + tax + returns;
      const profitPerOrder = price - totalCostPerOrder;
      const totalProfit = profitPerOrder * qty;
      const margin = price ? profitPerOrder / price * 100 : 0;
      return `Gross revenue: ${fmt(grossRevenue, v.currency)}\nProfit per order: ${fmt(profitPerOrder, v.currency)}\nTotal profit: ${fmt(totalProfit, v.currency)}\nProfit margin: ${margin.toFixed(2)}%\n\nCost breakdown per order:\nBase cost: ${fmt(base, v.currency)}\nPlatform fee: ${fmt(platform, v.currency)}\nPayment fee: ${fmt(payment, v.currency)}\nTax/GST: ${fmt(tax, v.currency)}\nExpected return cost: ${fmt(returns, v.currency)}\nTotal cost/order: ${fmt(totalCostPerOrder, v.currency)}\n\n${profitPerOrder < 0 ? 'Warning: This product is currently losing money per order.' : 'Status: Positive profit based on entered values.'}`;
    },
  },
  dropshippingProfit: {
    title: 'Dropshipping Profit Calculator',
    subtitle: 'Calculate dropshipping profit, monthly profit, margin, and break-even ad cost.',
    fields: [
      { name: 'price', label: 'Product selling price', type: 'number', required: true }, { name: 'supplierCost', label: 'Supplier product cost', type: 'number' }, { name: 'supplierShipping', label: 'Supplier shipping cost', type: 'number' },
      { name: 'transactionFee', label: 'Transaction fee %', type: 'number' }, { name: 'platformFee', label: 'Platform fee %', type: 'number' }, { name: 'adCost', label: 'Ad cost per sale', type: 'number' },
      { name: 'refundRate', label: 'Refund/return rate %', type: 'number' }, { name: 'orders', label: 'Orders per month', type: 'number' }, { name: 'currency', label: 'Currency', type: 'select', options: ['INR', 'USD', 'EUR', 'GBP'] },
    ],
    initial: { orders: '30', currency: 'USD' },
    required: ['price'],
    render: v => {
      const price = n(v.price), fee = price * (pct(v.transactionFee) + pct(v.platformFee)) / 100, refund = price * pct(v.refundRate) / 100;
      const cost = n(v.supplierCost) + n(v.supplierShipping) + n(v.adCost) + fee + refund;
      const profit = price - cost;
      const monthly = profit * n(v.orders);
      return `Profit per sale: ${fmt(profit, v.currency)}\nMonthly profit: ${fmt(monthly, v.currency)}\nMargin: ${(price ? profit / price * 100 : 0).toFixed(2)}%\nBreak-even ad cost: ${fmt(Math.max(0, price - (n(v.supplierCost) + n(v.supplierShipping) + fee + refund)), v.currency)}\nTotal cost per sale: ${fmt(cost, v.currency)}`;
    },
  },
  pricing: {
    title: 'Product Pricing Calculator',
    subtitle: 'Calculate ideal e-commerce selling price using product cost, marketing, fees, tax, and desired margin.',
    fields: [
      { name: 'productCost', label: 'Product cost', type: 'number', required: true }, { name: 'packaging', label: 'Packaging cost', type: 'number' }, { name: 'shipping', label: 'Shipping cost', type: 'number' },
      { name: 'marketing', label: 'Marketing cost per unit', type: 'number' }, { name: 'platformFee', label: 'Platform fee %', type: 'number' }, { name: 'paymentFee', label: 'Payment fee %', type: 'number' },
      { name: 'tax', label: 'Tax %', type: 'number' }, { name: 'margin', label: 'Desired profit margin %', type: 'number' }, { name: 'currency', label: 'Currency', type: 'select', options: ['INR', 'USD', 'EUR', 'GBP'] },
    ],
    initial: { currency: 'INR', margin: '25' },
    required: ['productCost'],
    render: v => {
      const base = n(v.productCost) + n(v.packaging) + n(v.shipping) + n(v.marketing);
      const multiplier = 1 - (pct(v.platformFee) + pct(v.paymentFee) + pct(v.tax) + pct(v.margin)) / 100;
      if (multiplier <= 0) return 'Error: Combined fees, tax, and desired margin must be below 100%.';
      const price = base / multiplier;
      return `Recommended selling price: ${fmt(price, v.currency)}\nTotal base cost: ${fmt(base, v.currency)}\nProfit amount: ${fmt(price * pct(v.margin) / 100, v.currency)}\nFee amount: ${fmt(price * (pct(v.platformFee) + pct(v.paymentFee)) / 100, v.currency)}\nTax amount: ${fmt(price * pct(v.tax) / 100, v.currency)}\nFormula: base cost / (1 - fees - tax - margin)`;
    },
  },
  shippingCost: {
    title: 'Shipping Cost Calculator',
    subtitle: 'Estimate shipping cost manually from weight, zone, base rate, rate per kg, packaging, handling, and insurance.',
    note: 'Estimate only. Check courier and marketplace rates before charging customers.',
    fields: [
      { name: 'weight', label: 'Product weight', type: 'number', required: true }, { name: 'unit', label: 'Weight unit', type: 'select', options: ['gram', 'kg', 'ounce', 'pound'] },
      { name: 'zone', label: 'Shipping zone', type: 'select', options: ['local', 'regional', 'national', 'international'] }, { name: 'base', label: 'Base shipping rate', type: 'number' },
      { name: 'rate', label: 'Rate per kg', type: 'number' }, { name: 'packaging', label: 'Packaging cost', type: 'number' }, { name: 'handling', label: 'Handling fee', type: 'number' },
      { name: 'insurance', label: 'Insurance fee optional', type: 'number' }, { name: 'currency', label: 'Currency', type: 'select', options: ['INR', 'USD', 'EUR', 'GBP'] },
    ],
    initial: { unit: 'kg', zone: 'national', currency: 'INR' },
    required: ['weight'],
    render: v => {
      const factor = v.unit === 'gram' ? 0.001 : v.unit === 'ounce' ? 0.0283495 : v.unit === 'pound' ? 0.453592 : 1;
      const kg = n(v.weight) * factor;
      const total = n(v.base) + kg * n(v.rate) + n(v.packaging) + n(v.handling) + n(v.insurance);
      return `Estimated shipping cost: ${fmt(total, v.currency)}\nNormalized weight: ${kg.toFixed(3)} kg\nZone: ${v.zone}\nBreakdown: base ${fmt(n(v.base), v.currency)} + weight charge ${fmt(kg * n(v.rate), v.currency)} + packaging ${fmt(n(v.packaging), v.currency)} + handling ${fmt(n(v.handling), v.currency)} + insurance ${fmt(n(v.insurance), v.currency)}\nNote: Estimate only, check courier/marketplace rates.`;
    },
  },
  discount: {
    title: 'Discount Calculator',
    subtitle: 'Calculate final e-commerce sale price, savings, and quantity total.',
    fields: [
      { name: 'price', label: 'Original price', type: 'number', required: true }, { name: 'type', label: 'Discount type', type: 'select', options: ['percentage', 'fixed amount'] },
      { name: 'value', label: 'Discount value', type: 'number', required: true }, { name: 'qty', label: 'Quantity optional', type: 'number' }, { name: 'currency', label: 'Currency', type: 'select', options: ['INR', 'USD', 'EUR', 'GBP'] },
    ],
    initial: { type: 'percentage', qty: '1', currency: 'INR' },
    required: ['price', 'value'],
    render: v => {
      const discount = v.type === 'percentage' ? n(v.price) * pct(v.value) / 100 : n(v.value);
      const final = Math.max(0, n(v.price) - discount);
      return `Final price: ${fmt(final, v.currency)}\nSavings: ${fmt(discount, v.currency)}\nDiscount badge: ${v.type === 'percentage' ? `${n(v.value)}% OFF` : `${fmt(discount, v.currency)} OFF`}\nTotal final price: ${fmt(final * Math.max(1, n(v.qty, 1)), v.currency)}`;
    },
  },
};

const moreConfigs: Record<string, ToolConfig> = {
  amazon: {
    title: 'Amazon Listing Generator',
    subtitle: 'Create Amazon-style title, five bullets, product description, backend terms, and A+ content ideas.',
    note: 'Review marketplace policies before publishing. This does not guarantee Amazon compliance.',
    fields: [
      { name: 'product', label: 'Product name', required: true }, { name: 'brand', label: 'Brand' }, { name: 'category', label: 'Category' }, { name: 'keyword', label: 'Main keyword' },
      { name: 'features', label: 'Product features', type: 'textarea' }, { name: 'benefits', label: 'Benefits', type: 'textarea' }, { name: 'specs', label: 'Material/specifications', type: 'textarea' },
      { name: 'package', label: 'Package includes' }, { name: 'buyer', label: 'Target buyer' }, { name: 'warranty', label: 'Warranty/guarantee optional' },
    ],
    initial: {},
    required: ['product'],
    render: v => `${lines('Amazon-style title', titleIdeas({ ...v, platform: 'Amazon' })[0])}${lines('5 bullet points', list(v.features).concat(list(v.benefits)).slice(0, 5).map(item => `- ${item}`))}${lines('Product description', productDescription({ ...v, platform: 'Amazon' }))}${lines('Backend search terms suggestion', [text(v.keyword), text(v.category), text(v.buyer), ...list(v.features)].filter(Boolean).join(' '))}${lines('A+ content section ideas', ['Brand story block', 'Feature comparison grid', 'Use-case lifestyle section', 'What is included block'])}`,
  },
  shopify: {
    title: 'Shopify Product Description Generator',
    subtitle: 'Create Shopify product page copy with HTML preview, feature-benefit sections, CTA, and SEO meta copy.',
    storageKey: 'ecommerce-shopify-description-draft',
    fields: [
      { name: 'product', label: 'Product name', required: true }, { name: 'brand', label: 'Brand name' }, { name: 'category', label: 'Category' },
      { name: 'features', label: 'Features', type: 'textarea' }, { name: 'benefits', label: 'Benefits', type: 'textarea' }, { name: 'customer', label: 'Target customer' },
      { name: 'price', label: 'Price optional' }, { name: 'shipping', label: 'Shipping/return highlight optional' }, { name: 'tone', label: 'Tone', type: 'select', options: ['professional', 'premium', 'friendly', 'simple'] },
    ],
    initial: { tone: 'friendly' },
    required: ['product'],
    render: v => `${text(v.product)} by ${text(v.brand, 'Your Brand')}\n\n${productDescription({ ...v, platform: 'Shopify' })}\nWhy youâ€™ll love it:\n${list(v.benefits).map(item => `- ${item}`).join('\n') || '- Easy to understand value'}\n\nWhatâ€™s included: ${text(v.features, 'Product and standard package contents')}\nCare/use instructions: Follow product label or store instructions.\nCTA: Buy ${text(v.product)} now.\nSEO meta title: ${text(v.product)} - ${text(v.category)} | ${text(v.brand, 'Online Store')}\nSEO meta description: Shop ${text(v.product)} for ${text(v.customer, 'customers')}. ${text(v.shipping, 'Fast, clear fulfillment details available.')}`,
    html: (_v, output) => asHtml('Shopify Product Description', output),
  },
  flipkart: {
    title: 'Flipkart Listing Generator',
    subtitle: 'Create Flipkart-style product title, highlights, description, specifications, and search keywords.',
    note: 'Review marketplace policies before publishing.',
    fields: [
      { name: 'product', label: 'Product name', required: true }, { name: 'brand', label: 'Brand' }, { name: 'category', label: 'Category' }, { name: 'specs', label: 'Key specs', type: 'textarea' },
      { name: 'features', label: 'Features', type: 'textarea' }, { name: 'benefits', label: 'Benefits', type: 'textarea' }, { name: 'warranty', label: 'Warranty' }, { name: 'package', label: 'Package includes' },
    ],
    initial: {},
    required: ['product'],
    render: v => `${lines('Product title', `${text(v.brand)} ${text(v.product)} ${text(v.category)}`)}${lines('Highlights', list(v.features).slice(0, 6).map(item => `- ${item}`))}${lines('Description', productDescription({ ...v, platform: 'Flipkart' }))}${lines('Specifications table', list(v.specs).map(item => `| ${item} |`))}${lines('Search keywords', [text(v.product), text(v.brand), text(v.category), ...list(v.features)].filter(Boolean).join(', '))}`,
  },
  etsy: {
    title: 'Etsy Listing Generator',
    subtitle: 'Create Etsy listing title, description, 13 tags, materials, personalization, and delivery note.',
    fields: [
      { name: 'product', label: 'Product name', required: true }, { name: 'type', label: 'Product type', type: 'select', options: ['handmade', 'digital download', 'printable', 'craft', 'vintage', 'personalized'] },
      { name: 'materials', label: 'Materials' }, { name: 'size', label: 'Size/dimensions' }, { name: 'custom', label: 'Customization options' }, { name: 'occasion', label: 'Occasion' },
      { name: 'buyer', label: 'Target buyer' }, { name: 'keywords', label: 'Keywords', type: 'textarea' },
    ],
    initial: { type: 'handmade' },
    required: ['product'],
    render: v => {
      const tags = [text(v.product), text(v.type), text(v.occasion), text(v.buyer), ...list(v.keywords), ...list(v.materials)].filter(Boolean).slice(0, 13);
      return `${lines('Etsy title', `${text(v.product)} ${text(v.type)} for ${text(v.occasion, 'gifts')} - ${text(v.keywords, 'unique handmade item')}`)}${lines('Product description', productDescription({ product: v.product, category: v.type, customer: v.buyer, benefits: v.occasion, features: v.custom, specs: v.materials, platform: 'Etsy' }))}${lines('13 tag suggestions', tags.map(tag => `- ${tag}`))}${lines('Materials list', list(v.materials).map(item => `- ${item}`))}${lines('Personalization instructions', text(v.custom, 'Add personalization details before checkout if applicable.'))}${lines('Shipping/digital delivery note', v.type === 'digital download' || v.type === 'printable' ? 'Digital files are delivered electronically; no physical item is shipped.' : 'Shipping timelines should be confirmed in the store shipping settings.')}`;
    },
  },
  ebay: {
    title: 'eBay Listing Generator',
    subtitle: 'Create eBay title, item description, condition note, features, shipping, and returns section.',
    fields: [
      { name: 'product', label: 'Product name', required: true }, { name: 'brand', label: 'Brand' }, { name: 'condition', label: 'Condition', type: 'select', options: ['new', 'used', 'refurbished', 'open box'] },
      { name: 'category', label: 'Category' }, { name: 'features', label: 'Features', type: 'textarea' }, { name: 'specs', label: 'Specs', type: 'textarea' }, { name: 'shipping', label: 'Shipping info' }, { name: 'returns', label: 'Return info' },
    ],
    initial: { condition: 'new' },
    required: ['product'],
    render: v => `${lines('Listing title', `${text(v.brand)} ${text(v.product)} - ${text(v.condition)} ${text(v.category)}`)}${lines('Item description', productDescription({ ...v, platform: 'eBay' }))}${lines('Condition note', `Condition: ${text(v.condition)}. Add detailed item condition photos and notes before publishing.`)}${lines('Features', list(v.features).map(item => `- ${item}`))}${lines('Shipping and returns', `Shipping: ${text(v.shipping)}\nReturns: ${text(v.returns)}`)}`,
  },
};

function makeSimpleConfig(title: string, subtitle: string, render: (v: Values) => string, fields: Field[] = baseProductFields.slice(0, 6), initial: Values = {}, required = ['product']): ToolConfig {
  return { title, subtitle, fields, initial, required, render };
}

const tableRows = (raw = '') => raw.split('\n').map(row => row.split('|').map(cell => cell.trim())).filter(row => row.some(Boolean));
const csvFromRows = (rows: string[][]) => rows.map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',')).join('\n');
const htmlTable = (rows: string[][]) => `<table border="1" cellspacing="0" cellpadding="8">${rows.map((row, index) => `<tr>${row.map(cell => index === 0 ? `<th>${escapeHtml(cell)}</th>` : `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}</table>`;

const extraConfigs: Record<string, ToolConfig> = {
  bullets: makeSimpleConfig('Product Bullet Points Generator', 'Generate benefit-focused product bullet points for marketplace and product pages.', v => {
    const count = Math.max(3, n(v.count, 5));
    const items = list(v.features).concat(list(v.benefits)).slice(0, count);
    return `Benefit-focused bullets:\n${items.map(item => `- ${item} for ${text(v.customer, 'your buyer')}`).join('\n') || '- Add features and benefits to generate bullets.'}\n\nShort version:\n${items.slice(0, 3).map(item => `- ${item}`).join('\n')}\n\nMarketplace version:\n${items.map(item => `- ${text(v.product)}: ${item}`).join('\n')}`;
  }, [
    { name: 'product', label: 'Product name', required: true }, { name: 'features', label: 'Features', type: 'textarea' }, { name: 'benefits', label: 'Benefits', type: 'textarea' }, { name: 'customer', label: 'Target customer' }, { name: 'tone', label: 'Tone', type: 'select', options: ['persuasive', 'simple', 'premium', 'technical'] }, { name: 'count', label: 'Number of bullets', type: 'select', options: ['3', '5', '7', '10'] },
  ], { tone: 'persuasive', count: '5' }),
  specs: {
    title: 'Product Specification Generator',
    subtitle: 'Create a structured product specification table with CSV and HTML export.',
    fields: [
      { name: 'product', label: 'Product name', required: true }, { name: 'category', label: 'Category' }, { name: 'brand', label: 'Brand' }, { name: 'model', label: 'Model' }, { name: 'material', label: 'Material' }, { name: 'size', label: 'Size/dimensions' }, { name: 'weight', label: 'Weight' }, { name: 'color', label: 'Color' }, { name: 'warranty', label: 'Warranty' }, { name: 'package', label: 'Package includes' }, { name: 'specRows', label: 'Custom specification rows (Label | Value)', type: 'textarea' },
    ],
    initial: {},
    required: ['product'],
    render: v => {
      const rows = [['Specification', 'Value'], ['Product', text(v.product)], ['Category', text(v.category)], ['Brand', text(v.brand)], ['Model', text(v.model)], ['Material', text(v.material)], ['Size', text(v.size)], ['Weight', text(v.weight)], ['Color', text(v.color)], ['Warranty', text(v.warranty)], ['Package Includes', text(v.package)], ...tableRows(v.specRows)];
      return rows.map(row => `${row[0]}: ${row[1] || ''}`).join('\n');
    },
    csv: v => csvFromRows([['Specification', 'Value'], ['Product', text(v.product)], ['Category', text(v.category)], ['Brand', text(v.brand)], ...tableRows(v.specRows)]),
    html: (v) => asHtml('Product Specification Table', htmlTable([['Specification', 'Value'], ['Product', text(v.product)], ['Category', text(v.category)], ['Brand', text(v.brand)], ...tableRows(v.specRows)])),
  },
  altText: makeSimpleConfig('Product Image Alt Text Generator', 'Generate SEO-friendly alt text and image filename ideas for product images.', v => {
    const options = Array.from({ length: 10 }, (_, i) => `${text(v.brand)} ${text(v.product)} ${text(v.color)} ${text(v.angle)} view ${i + 1} for ${text(v.keyword, text(v.category))}`.trim());
    return `Alt text options:\n${options.map(item => `- ${item}`).join('\n')}\n\nShort alt text: ${text(v.product)} ${text(v.angle)} image\nDetailed alt text: ${text(v.brand)} ${text(v.product)} in ${text(v.color)} showing ${text(v.angle)} angle for ${text(v.category)} shoppers\nFilename suggestions:\n${options.slice(0, 4).map(item => `- ${slugify(item)}.jpg`).join('\n')}`;
  }, [
    { name: 'product', label: 'Product name', required: true }, { name: 'category', label: 'Product category' }, { name: 'color', label: 'Color/material' }, { name: 'angle', label: 'Image angle', type: 'select', options: ['front', 'side', 'back', 'lifestyle', 'close-up', 'packaging'] }, { name: 'keyword', label: 'Main keyword' }, { name: 'brand', label: 'Brand optional' },
  ], { angle: 'front' }),
  faq: makeSimpleConfig('Product FAQ Generator', 'Generate product FAQs and schema-ready JSON-LD from customer questions and product details.', v => {
    const questions = list(v.questions);
    const faqs = (questions.length ? questions : ['What is this product used for?', 'Who is this product best for?', 'What is included?', 'What is the warranty?', 'What is the return policy?']).slice(0, 10).map(q => ({ q, a: `${text(v.product)} is designed for ${text(v.category, 'this category')}. ${text(v.features, 'See product details')} ${text(v.shipping, '')} ${text(v.warranty, '')}`.trim() }));
    const jsonLd = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }, null, 2);
    return `Product FAQs\n\n${faqs.map(f => `Q: ${f.q}\nA: ${f.a}`).join('\n\n')}\n\nFAQ JSON-LD\n${jsonLd}`;
  }, [
    { name: 'product', label: 'Product name', required: true }, { name: 'category', label: 'Category' }, { name: 'questions', label: 'Common customer questions', type: 'textarea' }, { name: 'features', label: 'Features', type: 'textarea' }, { name: 'shipping', label: 'Shipping/return info' }, { name: 'warranty', label: 'Warranty info' },
  ]),
  coupon: {
    title: 'Coupon Code Generator',
    subtitle: 'Generate local coupon code ideas for campaigns. No backend validation is claimed.',
    fields: [
      { name: 'store', label: 'Store name', required: true }, { name: 'campaign', label: 'Campaign type', type: 'select', options: ['first order', 'festival sale', 'free shipping', 'clearance', 'loyalty', 'influencer', 'abandoned cart'] }, { name: 'discount', label: 'Discount value' }, { name: 'style', label: 'Code style', type: 'select', options: ['short', 'readable', 'premium', 'festive', 'random'] }, { name: 'count', label: 'Number of codes', type: 'select', options: ['5', '10', '20'] },
    ],
    initial: { campaign: 'first order', style: 'readable', count: '10' },
    required: ['store'],
    render: v => {
      const base = slugify(text(v.store, 'STORE')).replace(/-/g, '').slice(0, 6).toUpperCase();
      const campaign = text(v.campaign).replace(/\s+/g, '').toUpperCase().slice(0, 5);
      const codes = Array.from({ length: n(v.count, 10) }, (_, i) => `${base}${campaign}${text(v.discount, '10')}${i + 1}`);
      return `Coupon codes\n\n${codes.map(code => `- ${code} (${text(v.campaign)} campaign)`).join('\n')}\n\nNote: These are code ideas only. Add and validate them in your store backend or marketplace dashboard.`;
    },
    csv: v => Array.from({ length: n(v.count, 10) }, (_, i) => `"${slugify(text(v.store, 'STORE')).replace(/-/g, '').slice(0, 6).toUpperCase()}${text(v.campaign).replace(/\s+/g, '').toUpperCase().slice(0, 5)}${text(v.discount, '10')}${i + 1}","${text(v.campaign)}"`).join('\n'),
  },
  bundle: makeSimpleConfig('Bundle Pricing Calculator', 'Calculate product bundle price, customer savings, seller profit, and margin.', v => {
    const rows = tableRows(v.products);
    const regular = rows.reduce((sum, row) => sum + n(row[1]), 0);
    const cost = rows.reduce((sum, row) => sum + n(row[2]), 0);
    const bundlePrice = regular * (1 - pct(v.discount) / 100);
    const profit = bundlePrice - cost;
    return `Regular total: ${fmt(regular, v.currency)}\nBundle price: ${fmt(bundlePrice, v.currency)}\nCustomer savings: ${fmt(regular - bundlePrice, v.currency)}\nBundle cost: ${fmt(cost, v.currency)}\nSeller profit: ${fmt(profit, v.currency)}\nBundle margin: ${(bundlePrice ? profit / bundlePrice * 100 : 0).toFixed(2)}%\n\nProducts:\n${rows.map(row => `- ${row[0]} price ${fmt(n(row[1]), v.currency)} cost ${fmt(n(row[2]), v.currency)}`).join('\n')}`;
  }, [
    { name: 'products', label: 'Product items (Name | Price | Cost)', type: 'textarea', required: true }, { name: 'discount', label: 'Bundle discount %', type: 'number' }, { name: 'quantity', label: 'Quantity', type: 'number' }, { name: 'currency', label: 'Currency', type: 'select', options: ['INR', 'USD', 'EUR', 'GBP'] },
  ], { currency: 'INR', discount: '10', quantity: '1' }, ['products']),
  breakEvenProduct: makeSimpleConfig('Break-even Product Calculator', 'Calculate units and revenue needed to break even for a product.', v => {
    const contribution = n(v.price) - n(v.cost) - n(v.fee);
    if (contribution <= 0) return 'Error: Contribution must be greater than 0. Selling price must be greater than cost plus fee per unit.';
    const units = n(v.fixed) / contribution;
    return `Break-even units: ${Math.ceil(units)}\nBreak-even revenue: ${fmt(units * n(v.price), v.currency)}\nContribution per unit: ${fmt(contribution, v.currency)}`;
  }, [
    { name: 'fixed', label: 'Fixed cost', type: 'number', required: true }, { name: 'cost', label: 'Cost per unit', type: 'number' }, { name: 'price', label: 'Selling price per unit', type: 'number', required: true }, { name: 'fee', label: 'Platform/fee per unit optional', type: 'number' }, { name: 'currency', label: 'Currency', type: 'select', options: ['INR', 'USD', 'EUR', 'GBP'] },
  ], { currency: 'INR' }, ['fixed', 'price']),
  returnRate: makeSimpleConfig('Return Rate Calculator', 'Calculate return/refund rate and improvement suggestions.', v => {
    const returnRate = n(v.total) ? n(v.returned) / n(v.total) * 100 : 0;
    const refundRate = n(v.revenue) ? n(v.refund) / n(v.revenue) * 100 : 0;
    const status = returnRate < 5 ? 'Low' : returnRate < 15 ? 'Moderate' : 'High';
    return `Return rate: ${returnRate.toFixed(2)}%\nRefund rate: ${refundRate.toFixed(2)}%\nStatus: ${status}\n\nSuggestions:\n- Improve product photos and size/spec details.\n- Clarify shipping, return policy, and compatibility.\n- Analyze common return reasons before scaling ads.`;
  }, [
    { name: 'total', label: 'Total orders', type: 'number', required: true }, { name: 'returned', label: 'Returned orders', type: 'number' }, { name: 'refund', label: 'Refund amount optional', type: 'number' }, { name: 'revenue', label: 'Total revenue optional', type: 'number' },
  ], {}, ['total']),
  reorder: makeSimpleConfig('Inventory Reorder Calculator', 'Calculate reorder point, days of stock left, and reorder status.', v => {
    const reorder = n(v.daily) * n(v.lead) + n(v.safety);
    const days = n(v.daily) ? n(v.stock) / n(v.daily) : 0;
    const status = n(v.stock) <= reorder ? 'Reorder now' : days < n(v.lead) * 1.5 ? 'Monitor' : 'Stock healthy';
    return `${text(v.product, 'Product')}\nReorder point: ${reorder.toFixed(0)} units\nDays of stock left: ${days.toFixed(1)} days\nStatus: ${status}`;
  }, [
    { name: 'product', label: 'Product name' }, { name: 'daily', label: 'Average daily sales', type: 'number', required: true }, { name: 'lead', label: 'Lead time in days', type: 'number' }, { name: 'safety', label: 'Safety stock', type: 'number' }, { name: 'stock', label: 'Current stock', type: 'number' },
  ], {}, ['daily']),
  stockProfit: makeSimpleConfig('Stock Profit Planner', 'Estimate revenue, profit, ROI, and unsold stock from planned inventory purchase.', v => {
    const sold = n(v.units) * pct(v.sellThrough) / 100;
    const revenue = sold * n(v.price);
    const cost = n(v.units) * n(v.cost) + n(v.storage);
    const profit = revenue - cost;
    return `Expected units sold: ${sold.toFixed(0)}\nExpected revenue: ${fmt(revenue, v.currency)}\nExpected profit: ${fmt(profit, v.currency)}\nROI: ${(cost ? profit / cost * 100 : 0).toFixed(2)}%\nUnsold stock estimate: ${(n(v.units) - sold).toFixed(0)} units`;
  }, [
    { name: 'product', label: 'Product name' }, { name: 'units', label: 'Units to buy', type: 'number', required: true }, { name: 'cost', label: 'Cost per unit', type: 'number' }, { name: 'price', label: 'Expected selling price', type: 'number' }, { name: 'sellThrough', label: 'Expected sell-through %', type: 'number' }, { name: 'storage', label: 'Storage/other cost', type: 'number' }, { name: 'currency', label: 'Currency', type: 'select', options: ['INR', 'USD', 'EUR', 'GBP'] },
  ], { currency: 'INR', sellThrough: '80' }, ['units']),
  marketplaceFee: makeSimpleConfig('Marketplace Fee Calculator', 'Estimate seller platform fees manually with editable percentages.', v => {
    const platform = n(v.price) * pct(v.platformFee) / 100;
    const payment = n(v.price) * pct(v.paymentFee) / 100;
    const net = n(v.price) - platform - n(v.fixed) - payment - n(v.shippingPaid) + n(v.shippingCharged);
    return `Platform: ${text(v.platform)}\nPlatform fee: ${fmt(platform, v.currency)}\nPayment fee: ${fmt(payment, v.currency)}\nFixed fee: ${fmt(n(v.fixed), v.currency)}\nNet after fees: ${fmt(net, v.currency)}\n\nMarketplace fees change. Verify current fees on the platform.`;
  }, [
    { name: 'price', label: 'Selling price', type: 'number', required: true }, { name: 'platform', label: 'Platform', type: 'select', options: ['Amazon', 'Flipkart', 'Etsy', 'eBay', 'Shopify', 'custom'] }, { name: 'platformFee', label: 'Referral/platform fee %', type: 'number' }, { name: 'fixed', label: 'Closing/fixed fee', type: 'number' }, { name: 'paymentFee', label: 'Payment gateway fee %', type: 'number' }, { name: 'shippingCharged', label: 'Shipping fee charged', type: 'number' }, { name: 'shippingPaid', label: 'Shipping cost paid', type: 'number' }, { name: 'currency', label: 'Currency', type: 'select', options: ['INR', 'USD', 'EUR', 'GBP'] },
  ], { platform: 'custom', currency: 'INR' }, ['price']),
};

const responseConfigs: Record<string, ToolConfig> = {
  review: makeSimpleConfig('Review Response Generator', 'Generate polite responses to customer reviews from local templates.', v => {
    const rating = n(v.rating, 5);
    const name = text(v.customer, 'there');
    const positive = rating >= 4;
    return `Response option 1:\nHi ${name}, ${positive ? `thank you for your kind review of ${text(v.product, 'our product')}. We are glad it worked well for you.` : `thank you for sharing your feedback about ${text(v.product, 'your order')}. We are sorry it did not meet expectations and would like to help.`}\n\nResponse option 2:\n${positive ? `We appreciate your support and are happy you enjoyed ${text(v.product)}.` : `We apologize for the inconvenience. Please contact our support team so we can review this and offer the right next step.`}\n\nShort response:\n${positive ? 'Thanks for your feedback. We truly appreciate it.' : 'Sorry for the experience. Please contact us so we can help.'}\n\nDetailed response:\n${text(v.review, 'Your feedback helps us improve.')} We value every customer and will use this review to improve product quality and service.`;
  }, [
    { name: 'customer', label: 'Customer name optional' }, { name: 'rating', label: 'Review rating', type: 'select', options: ['1', '2', '3', '4', '5'] }, { name: 'review', label: 'Review text', type: 'textarea' }, { name: 'product', label: 'Product name' }, { name: 'tone', label: 'Tone', type: 'select', options: ['professional', 'friendly', 'apologetic', 'premium', 'short'] },
  ], { rating: '5', tone: 'professional' }, []),
  negative: makeSimpleConfig('Negative Review Reply Generator', 'Generate helpful public, private, and follow-up replies to negative reviews.', v => `Public review reply:\nWe are sorry to hear about the ${text(v.issueType)} with ${text(v.product, 'your order')}. Thank you for letting us know. Please contact us so we can ${text(v.resolution, 'investigate')} and make this right.\n\nPrivate support message:\nHi, we apologize for the inconvenience. Please share your order details and photos if relevant so we can proceed with ${text(v.resolution)}.\n\nFollow-up message:\nWe are checking this issue and will update you as soon as possible. Thank you for your patience.`, [
    { name: 'issue', label: 'Customer issue', type: 'textarea', required: true }, { name: 'product', label: 'Product name' }, { name: 'issueType', label: 'Order issue type', type: 'select', options: ['damaged product', 'late delivery', 'wrong item', 'quality issue', 'refund issue', 'customer support issue'] }, { name: 'tone', label: 'Apology tone', type: 'select', options: ['polite', 'professional', 'empathetic', 'short'] }, { name: 'resolution', label: 'Resolution offered', type: 'select', options: ['replacement', 'refund', 'support contact', 'discount', 'investigation'] },
  ], { issueType: 'quality issue', tone: 'polite', resolution: 'support contact' }, ['issue']),
  support: makeSimpleConfig('Customer Support Reply Generator', 'Create e-commerce email, chat, and short support replies.', v => `Email reply:\nHi ${text(v.customer, 'there')},\n\nThank you for contacting us about ${text(v.issue)}${text(v.order) ? ` for order ${text(v.order)}` : ''}. ${text(v.action, 'Our team will review this and update you shortly.')}\n\nRegards,\nSupport Team\n\nChat/WhatsApp reply:\nHi ${text(v.customer, 'there')}, thanks for reaching out. ${text(v.action, 'We are checking this now and will update you soon.')}\n\nShort response:\nThanks for the message. ${text(v.action, 'We will help you with this.')}`, [
    { name: 'issue', label: 'Customer issue', type: 'select', options: ['order delay', 'refund request', 'return request', 'product question', 'tracking request', 'payment issue', 'cancellation'] }, { name: 'customer', label: 'Customer name optional' }, { name: 'order', label: 'Order number optional' }, { name: 'product', label: 'Product name optional' }, { name: 'tone', label: 'Tone', type: 'select', options: ['polite', 'professional', 'friendly', 'short'] }, { name: 'action', label: 'Resolution/action', type: 'textarea' },
  ], { issue: 'tracking request', tone: 'polite' }, []),
};

const policyInvoiceConfigs: Record<string, ToolConfig> = {
  returnPolicy: makeSimpleConfig('Return Policy Generator', 'Generate an e-commerce return policy with a professional review reminder.', v => `Return Policy for ${text(v.store, '[Store]')}\n\nReturn eligibility: Customers may request returns within ${text(v.window, '[Return window]')} if products are ${text(v.condition, 'unused and in original condition')}.\nReturn process: Contact ${text(v.email, '[Email]')} with order details before sending any item back.\nExchanges: ${text(v.exchange, 'yes')}.\nRefunds: Refunds are processed through ${text(v.refund, 'the original payment method')} after inspection.\nNon-returnable items: ${text(v.nonReturnable, 'custom, used, final-sale, or hygiene-sensitive products may be excluded')}.\nReturn shipping: ${text(v.shippingResponsibility, 'Return shipping responsibility should be stated clearly')}.\nCountry/state: ${text(v.jurisdiction)}.\n\nReview this policy with a qualified professional before publishing.`, [
    { name: 'store', label: 'Store name', required: true }, { name: 'url', label: 'Website URL', type: 'url' }, { name: 'window', label: 'Return window' }, { name: 'condition', label: 'Product condition required' }, { name: 'nonReturnable', label: 'Non-returnable items', type: 'textarea' }, { name: 'shippingResponsibility', label: 'Return shipping responsibility' }, { name: 'exchange', label: 'Exchange allowed yes/no', type: 'select', options: ['yes', 'no'] }, { name: 'refund', label: 'Refund method' }, { name: 'email', label: 'Contact email', type: 'email' }, { name: 'jurisdiction', label: 'Country/state' },
  ], { exchange: 'yes' }, ['store']),
  shippingPolicy: makeSimpleConfig('Shipping Policy Generator', 'Generate shipping policy for online stores.', v => `Shipping Policy for ${text(v.store, '[Store]')}\n\nOrder processing: Orders are processed within ${text(v.processing, '[Processing time]')}.\nShipping locations: ${text(v.locations, '[Locations]')}.\nShipping rates: ${text(v.charges, '[Shipping charges]')}.\nDelivery estimates: ${text(v.delivery, '[Delivery time]')}.\nTracking: ${text(v.tracking, 'yes')}.\nInternational shipping: ${text(v.international, 'no')}.\nLost/damaged shipment: ${text(v.lost, 'Contact support with order details and photos where applicable.')}.\nContact: ${text(v.email, '[Email]')}.`, [
    { name: 'store', label: 'Store name', required: true }, { name: 'url', label: 'Website URL', type: 'url' }, { name: 'locations', label: 'Shipping locations' }, { name: 'processing', label: 'Processing time' }, { name: 'delivery', label: 'Delivery time' }, { name: 'charges', label: 'Shipping charges' }, { name: 'international', label: 'International shipping yes/no', type: 'select', options: ['yes', 'no'] }, { name: 'tracking', label: 'Tracking yes/no', type: 'select', options: ['yes', 'no'] }, { name: 'lost', label: 'Lost/damaged package policy', type: 'textarea' }, { name: 'email', label: 'Contact email', type: 'email' },
  ], { international: 'no', tracking: 'yes' }, ['store']),
  comparison: {
    title: 'Product Comparison Table Generator',
    subtitle: 'Create comparison tables with text, CSV, and HTML export.',
    fields: [{ name: 'rows', label: 'Rows (Product | Feature | Price | Rating | Best for)', type: 'textarea', required: true }],
    initial: { rows: 'Product A | Fast shipping | 499 | 4.5 | Budget buyers\nProduct B | Premium material | 799 | 4.7 | Gift buyers' },
    required: ['rows'],
    render: v => tableRows(v.rows).map(row => `${row[0]}: ${row.slice(1).join(' | ')}`).join('\n'),
    csv: v => csvFromRows([['Product', 'Feature', 'Price', 'Rating', 'Best For'], ...tableRows(v.rows)]),
    html: v => asHtml('Product Comparison Table', htmlTable([['Product', 'Feature', 'Price', 'Rating', 'Best For'], ...tableRows(v.rows)])),
  },
  invoice: {
    title: 'Seller Invoice Generator',
    subtitle: 'Create a simple seller invoice with item totals, discount, tax, HTML download, print, and local draft saving.',
    storageKey: 'ecommerce-seller-invoice-draft',
    fields: [
      { name: 'seller', label: 'Seller name', required: true }, { name: 'sellerEmail', label: 'Seller email', type: 'email' }, { name: 'sellerPhone', label: 'Seller phone' }, { name: 'sellerAddress', label: 'Seller address', type: 'textarea' }, { name: 'taxNumber', label: 'Tax/GST number optional' },
      { name: 'buyer', label: 'Buyer name', required: true }, { name: 'buyerEmail', label: 'Buyer email', type: 'email' }, { name: 'buyerAddress', label: 'Buyer address', type: 'textarea' },
      { name: 'invoiceNo', label: 'Invoice number', required: true }, { name: 'date', label: 'Invoice date' }, { name: 'orderId', label: 'Order ID' }, { name: 'currency', label: 'Currency', type: 'select', options: ['INR', 'USD', 'EUR', 'GBP'] }, { name: 'tax', label: 'Tax %', type: 'number' }, { name: 'discount', label: 'Discount %', type: 'number' },
      { name: 'items', label: 'Items (Product | SKU | Quantity | Rate | taxable yes/no)', type: 'textarea', required: true },
    ],
    initial: { currency: 'INR', tax: '18', discount: '0', items: 'Product Name | SKU-001 | 1 | 499 | yes' },
    required: ['seller', 'buyer', 'invoiceNo', 'items'],
    render: v => {
      const rows = tableRows(v.items);
      const subtotal = rows.reduce((sum, row) => sum + n(row[2], 1) * n(row[3]), 0);
      const discount = subtotal * pct(v.discount) / 100;
      const taxable = subtotal - discount;
      const tax = taxable * pct(v.tax) / 100;
      const total = taxable + tax;
      return `Invoice ${text(v.invoiceNo)}\nOrder ID: ${text(v.orderId)}\nDate: ${text(v.date)}\n\nSeller: ${text(v.seller)}\n${text(v.sellerEmail)} | ${text(v.sellerPhone)}\n${text(v.sellerAddress)}\nTax/GST: ${text(v.taxNumber)}\n\nBuyer: ${text(v.buyer)}\n${text(v.buyerEmail)}\n${text(v.buyerAddress)}\n\nItems:\n${rows.map(row => `- ${row[0]} (${row[1]}): ${row[2]} x ${fmt(n(row[3]), v.currency)} = ${fmt(n(row[2], 1) * n(row[3]), v.currency)}`).join('\n')}\n\nSubtotal: ${fmt(subtotal, v.currency)}\nDiscount: ${fmt(discount, v.currency)}\nTax: ${fmt(tax, v.currency)}\nTotal: ${fmt(total, v.currency)}`;
    },
    csv: v => csvFromRows([['Product', 'SKU', 'Quantity', 'Rate', 'Taxable'], ...tableRows(v.items)]),
  },
};

const tagMetaConfigs: Record<string, ToolConfig> = {
  tags: makeSimpleConfig('Product Tag Generator', 'Generate product tags, SEO keywords, hashtags, and comma-separated tag lists.', v => {
    const tags = [text(v.product), text(v.category), text(v.keyword), text(v.material), text(v.audience), ...list(v.features)].filter(Boolean).map(tag => tag.toLowerCase()).slice(0, 30);
    return `Tags list:\n${tags.map(tag => `- ${tag}`).join('\n')}\n\nSEO keywords:\n${tags.join(', ')}\n\nHashtag version:\n${tags.map(tag => `#${slugify(tag).replace(/-/g, '')}`).join(' ')}\n\nComma-separated version:\n${tags.join(', ')}`;
  }, [
    { name: 'product', label: 'Product name', required: true }, { name: 'category', label: 'Category' }, { name: 'keyword', label: 'Main keyword' }, { name: 'features', label: 'Features', type: 'textarea' }, { name: 'material', label: 'Material/color/style' }, { name: 'audience', label: 'Target audience' }, { name: 'platform', label: 'Platform', type: 'select', options: ['Shopify', 'Etsy', 'WooCommerce', 'general'] },
  ], { platform: 'Shopify' }),
  meta: makeSimpleConfig('Meta Title & Description Generator', 'Create product SEO meta title, meta description, slug, length indicators, and SEO tips.', v => {
    const title = `${text(v.keyword, text(v.product))} - ${text(v.product)}${text(v.brand) ? ` | ${text(v.brand)}` : ''}`.slice(0, n(v.limit, 60));
    const desc = `Shop ${text(v.product)} for ${text(v.benefit, 'better results')}${text(v.offer) ? ` with ${text(v.offer)}` : ''}. Great for ${text(v.category, 'online shoppers')}.`.slice(0, 160);
    return `Meta title (${title.length}/${n(v.limit, 60)}): ${title}\nMeta description (${desc.length}/160): ${desc}\nSlug: ${slugify(`${text(v.brand)} ${text(v.product)} ${text(v.keyword)}`)}\n\nSEO tips:\n- Keep title around 50-60 characters.\n- Keep description around 120-160 characters.\n- Mention the primary product keyword naturally.`;
  }, [
    { name: 'product', label: 'Product name', required: true }, { name: 'keyword', label: 'Main keyword', required: true }, { name: 'brand', label: 'Brand' }, { name: 'category', label: 'Category' }, { name: 'benefit', label: 'Key benefit' }, { name: 'offer', label: 'Price/offer optional' }, { name: 'limit', label: 'Target character limit', type: 'number' },
  ], { limit: '60' }, ['product', 'keyword']),
};

const configs = { ...calcConfigs, ...moreConfigs, ...extraConfigs, ...responseConfigs, ...policyInvoiceConfigs, ...tagMetaConfigs };

export const ProductDescriptionGenerator = () => <EcommerceTool config={configs.productDescription} />;
export const ProductTitleGenerator = () => <EcommerceTool config={configs.productTitle} />;
export const ProductSEOGenerator = () => <EcommerceTool config={configs.productSeo} />;
export const AmazonListingGenerator = () => <EcommerceTool config={configs.amazon} />;
export const ShopifyProductDescriptionGenerator = () => <EcommerceTool config={configs.shopify} />;
export const FlipkartListingGenerator = () => <EcommerceTool config={configs.flipkart} />;
export const EtsyListingGenerator = () => <EcommerceTool config={configs.etsy} />;
export const EbayListingGenerator = () => <EcommerceTool config={configs.ebay} />;
export const ProductBulletPointsGenerator = () => <EcommerceTool config={configs.bullets} />;
export const ProductSpecificationGenerator = () => <EcommerceTool config={configs.specs} />;
export const ProductImageAltTextGenerator = () => <EcommerceTool config={configs.altText} />;
export const ProductFAQGenerator = () => <EcommerceTool config={configs.faq} />;
export const EcommerceProfitCalculator = () => <EcommerceTool config={configs.ecommerceProfit} />;
export const DropshippingProfitCalculator = () => <EcommerceTool config={configs.dropshippingProfit} />;
export const EcommerceProductPricingCalculator = () => <EcommerceTool config={configs.pricing} />;
export const ShippingCostCalculator = () => <EcommerceTool config={configs.shippingCost} />;
export const EcommerceDiscountCalculator = () => <EcommerceTool config={configs.discount} />;
export const CouponCodeGenerator = () => <EcommerceTool config={configs.coupon} />;
export const BundlePricingCalculator = () => <EcommerceTool config={configs.bundle} />;
export const BreakEvenProductCalculator = () => <EcommerceTool config={configs.breakEvenProduct} />;
export const ReturnRateCalculator = () => <EcommerceTool config={configs.returnRate} />;
export const InventoryReorderCalculator = () => <EcommerceTool config={configs.reorder} />;
export const StockProfitPlanner = () => <EcommerceTool config={configs.stockProfit} />;
export const ReviewResponseGenerator = () => <EcommerceTool config={configs.review} />;
export const NegativeReviewReplyGenerator = () => <EcommerceTool config={configs.negative} />;
export const CustomerSupportReplyGenerator = () => <EcommerceTool config={configs.support} />;
export const EcommerceReturnPolicyGenerator = () => <EcommerceTool config={configs.returnPolicy} />;
export const EcommerceShippingPolicyGenerator = () => <EcommerceTool config={configs.shippingPolicy} />;
export const ProductLaunchChecklist = () => <ChecklistTool title="Product Launch Checklist" subtitle="Create and track a product launch checklist for e-commerce platforms." tasks={launchChecklistTasks} storageKey="ecommerce-product-launch-checklist" />;
export const EcommerceStoreAuditChecklist = () => <ChecklistTool title="E-commerce Store Audit Checklist" subtitle="Manually audit store readiness and calculate a completion score." tasks={storeAuditTasks} storageKey="ecommerce-store-audit-checklist" scoreMode />;
export const MarketplaceFeeCalculator = () => <EcommerceTool config={configs.marketplaceFee} />;
export const ProductTagGenerator = () => <EcommerceTool config={configs.tags} />;
export const MetaTitleDescriptionGenerator = () => <EcommerceTool config={configs.meta} />;
export const ProductComparisonTableGenerator = () => <EcommerceTool config={configs.comparison} />;
export const SellerInvoiceGenerator = () => <EcommerceTool config={configs.invoice} />;



