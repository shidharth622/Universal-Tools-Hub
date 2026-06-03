import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Copy, Download, FileText, Printer, RotateCcw, Save, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  commonClauses,
  formatDate,
  safeReadStorage,
  safeWriteStorage,
  signatureBlock,
  standardLegalDisclaimer,
  strongLegalDisclaimer,
  veryStrongLegalDisclaimer,
} from '../data/legalDocumentData';

type FieldType = 'text' | 'email' | 'url' | 'date' | 'number' | 'textarea' | 'select' | 'checkboxes';

type Field = {
  name: string;
  label: string;
  type?: FieldType;
  options?: string[];
  placeholder?: string;
  required?: boolean;
};

type Values = Record<string, string | string[]>;

type LegalToolConfig = {
  title: string;
  subtitle: string;
  storageKey?: string;
  disclaimer: 'standard' | 'strong' | 'very';
  fields: Field[];
  initial: Values;
  required: string[];
  includes: string[];
  tips: string[];
  faqs: [string, string][];
  render: (values: Values) => string;
};

const asText = (value: Values[string], fallback = '') => {
  if (Array.isArray(value)) return value.filter(Boolean).join(', ') || fallback;
  return value?.toString().trim() || fallback;
};

const lines = (value: Values[string]) => asText(value).split(/\n|,/).map(item => item.trim()).filter(Boolean);

const money = (value: Values[string]) => {
  const raw = asText(value);
  return raw ? raw : '[Amount]';
};

const section = (title: string, body: string | string[]) => {
  const content = Array.isArray(body) ? body.filter(Boolean).join('\n') : body;
  return `${title}\n${content || '[Details to be added]'}\n`;
};

const documentText = (title: string, sections: Array<[string, string | string[]]>, signatures?: string) => {
  return [
    title.toUpperCase(),
    '',
    ...sections.map(([heading, body]) => section(heading, body)),
    signatures ? section('Signatures', signatures) : '',
    'Important note: This template is general and may require legal review before use.',
  ].filter(Boolean).join('\n');
};

const escapeHtml = (text: string) => text
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const downloadFile = (filename: string, content: string, type: string) => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

const toHtmlDocument = (title: string, text: string) => `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    body{font-family:Arial,sans-serif;line-height:1.6;color:#111827;max-width:860px;margin:32px auto;padding:0 24px}
    h1{font-size:26px;border-bottom:2px solid #111827;padding-bottom:12px}
    pre{white-space:pre-wrap;font-family:inherit}
  </style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  <pre>${escapeHtml(text)}</pre>
</body>
</html>`;

function DisclaimerBox({ level }: { level: LegalToolConfig['disclaimer'] }) {
  const { darkMode } = useApp();
  const text = level === 'very' ? veryStrongLegalDisclaimer : level === 'strong' ? strongLegalDisclaimer : standardLegalDisclaimer;
  return (
    <div className={`rounded-2xl border p-4 ${darkMode ? 'border-amber-500/30 bg-amber-500/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>
      <div className="flex gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0" />
        <p className="text-sm leading-6">{text}</p>
      </div>
    </div>
  );
}

function FieldInput({ field, value, onChange }: { field: Field; value: Values[string]; onChange: (value: Values[string]) => void }) {
  const { darkMode } = useApp();
  const base = `w-full rounded-xl border px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-indigo-500 ${darkMode ? 'border-gray-700 bg-gray-900 text-white placeholder-gray-500' : 'border-gray-300 bg-white text-gray-900 placeholder-gray-400'}`;

  if (field.type === 'textarea') {
    return <textarea className={`${base} min-h-[96px]`} value={asText(value)} onChange={e => onChange(e.target.value)} placeholder={field.placeholder} />;
  }
  if (field.type === 'select') {
    return (
      <select className={base} value={asText(value)} onChange={e => onChange(e.target.value)}>
        {(field.options || []).map(option => <option key={option} value={option}>{option}</option>)}
      </select>
    );
  }
  if (field.type === 'checkboxes') {
    const selected = Array.isArray(value) ? value : [];
    return (
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {(field.options || []).map(option => (
          <label key={option} className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm ${darkMode ? 'border-gray-700 bg-gray-900 text-gray-200' : 'border-gray-200 bg-gray-50 text-gray-700'}`}>
            <input
              type="checkbox"
              checked={selected.includes(option)}
              onChange={e => onChange(e.target.checked ? [...selected, option] : selected.filter(item => item !== option))}
            />
            {option}
          </label>
        ))}
      </div>
    );
  }
  return <input className={base} type={field.type || 'text'} value={asText(value)} onChange={e => onChange(e.target.value)} placeholder={field.placeholder} />;
}

function LegalTool({ config }: { config: LegalToolConfig }) {
  const { darkMode } = useApp();
  const [values, setValues] = useState<Values>(() => config.storageKey ? safeReadStorage(config.storageKey, config.initial) : config.initial);
  const generated = useMemo(() => config.render(values), [config, values]);
  const [edited, setEdited] = useState(generated);
  const [message, setMessage] = useState('');

  useEffect(() => setEdited(generated), [generated]);

  const errors = useMemo(() => {
    const next: string[] = [];
    config.required.forEach(key => {
      if (!asText(values[key])) next.push(`Please enter ${config.fields.find(field => field.name === key)?.label.toLowerCase() || key}.`);
    });
    config.fields.forEach(field => {
      const value = asText(values[field.name]);
      if (field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) next.push('Please enter a valid email address.');
      if (field.type === 'url' && value && !/^https?:\/\/.+\..+/i.test(value)) next.push('Please enter a valid website URL starting with http:// or https://.');
      if (field.type === 'number' && value && Number(value) < 0) next.push(`${field.label} cannot be negative.`);
    });
    return next;
  }, [config.fields, config.required, values]);

  const update = (name: string, value: Values[string]) => setValues(current => ({ ...current, [name]: value }));
  const reset = () => {
    setValues(config.initial);
    setMessage('Form reset.');
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(edited);
      setMessage('Document copied.');
    } catch {
      setMessage('Copy failed. Please select and copy the text manually.');
    }
  };

  const print = () => {
    const popup = window.open('', '_blank');
    if (!popup) {
      window.print();
      return;
    }
    popup.document.write(toHtmlDocument(config.title, edited));
    popup.document.close();
    popup.focus();
    popup.print();
  };

  const saveDraft = () => {
    if (!config.storageKey) return;
    setMessage(safeWriteStorage(config.storageKey, values) ? 'Draft saved in this browser only.' : 'Could not save draft in this browser.');
  };

  const clearDraft = () => {
    if (config.storageKey) localStorage.removeItem(config.storageKey);
    setValues(config.initial);
    setMessage('Saved draft cleared.');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-6">
        <div className={`mb-2 inline-flex rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${darkMode ? 'bg-indigo-500/20 text-indigo-200' : 'bg-indigo-50 text-indigo-700'}`}>Legal Document Tools</div>
        <h1 className={`text-3xl font-extrabold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{config.title}</h1>
        <p className={`mt-2 max-w-3xl text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{config.subtitle}</p>
      </div>

      <DisclaimerBox level={config.disclaimer} />

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.88fr)]">
        <section className={`rounded-2xl border p-4 sm:p-5 ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Document details</h2>
            {config.storageKey && <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Saved in this browser only.</span>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {config.fields.map(field => (
              <label key={field.name} className={field.type === 'textarea' || field.type === 'checkboxes' ? 'sm:col-span-2' : ''}>
                <span className={`mb-1 block text-sm font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{field.label}{field.required ? ' *' : ''}</span>
                <FieldInput field={field} value={values[field.name]} onChange={value => update(field.name, value)} />
              </label>
            ))}
          </div>
          {errors.length > 0 && (
            <div className={`mt-4 rounded-xl border p-3 text-sm ${darkMode ? 'border-red-500/30 bg-red-500/10 text-red-100' : 'border-red-200 bg-red-50 text-red-700'}`}>
              {errors.slice(0, 3).map(error => <div key={error}>{error}</div>)}
            </div>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            {config.storageKey && (
              <>
                <button type="button" onClick={saveDraft} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700"><Save className="h-4 w-4" />Save draft</button>
                <button type="button" onClick={clearDraft} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><Trash2 className="h-4 w-4" />Clear saved</button>
              </>
            )}
            <button type="button" onClick={reset} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><RotateCcw className="h-4 w-4" />Reset</button>
          </div>
        </section>

        <aside className={`rounded-2xl border p-4 sm:p-5 lg:sticky lg:top-24 lg:self-start ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className={`flex items-center gap-2 text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}><FileText className="h-5 w-5" /> Document preview</h2>
          </div>
          <textarea
            aria-label={`${config.title} editable preview`}
            className={`min-h-[420px] w-full rounded-2xl border p-4 text-sm leading-6 outline-none focus:ring-2 focus:ring-indigo-500 ${darkMode ? 'border-gray-700 bg-gray-950 text-gray-100' : 'border-gray-200 bg-gray-50 text-gray-800'}`}
            value={edited}
            onChange={event => setEdited(event.target.value)}
          />
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" onClick={copy} className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 py-2 text-sm font-bold text-white hover:bg-indigo-700"><Copy className="h-4 w-4" />Copy</button>
            <button type="button" onClick={() => downloadFile(`${config.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`, edited, 'text/plain')} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><Download className="h-4 w-4" />TXT</button>
            <button type="button" onClick={() => downloadFile(`${config.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html`, toHtmlDocument(config.title, edited), 'text/html')} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><Download className="h-4 w-4" />HTML</button>
            <button type="button" onClick={print} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><Printer className="h-4 w-4" />Print</button>
          </div>
          {message && <p className={`mt-3 text-sm ${darkMode ? 'text-indigo-200' : 'text-indigo-700'}`}>{message}</p>}
        </aside>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <InfoCard title="How to use" items={['Enter the required party, business, and document details.', 'Review the editable preview carefully.', 'Copy, download, or print only after professional review when needed.']} />
        <InfoCard title="What this includes" items={config.includes} />
        <InfoCard title="Important notes" items={config.tips} />
      </div>

      <section className={`mt-8 rounded-2xl border p-5 ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
        <h2 className={`mb-4 text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{config.title} FAQ</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {config.faqs.map(([question, answer]) => (
            <div key={question} className={`rounded-xl border p-4 ${darkMode ? 'border-gray-700 bg-gray-900/60 text-gray-300' : 'border-gray-200 bg-gray-50 text-gray-700'}`}>
              <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{question}</h3>
              <p className="mt-1 text-sm">{answer}</p>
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
      <ul className="space-y-2 text-sm">
        {items.map(item => <li key={item} className="flex gap-2"><span className="text-indigo-500">•</span><span>{item}</span></li>)}
      </ul>
    </div>
  );
}

const policyFields: Field[] = [
  { name: 'siteName', label: 'Website/app name', required: true },
  { name: 'siteUrl', label: 'Website URL', type: 'url', placeholder: 'https://example.com' },
  { name: 'owner', label: 'Company/owner name', required: true },
  { name: 'email', label: 'Contact email', type: 'email', required: true },
  { name: 'jurisdiction', label: 'Country/state', required: true },
  { name: 'businessType', label: 'Business type', type: 'select', options: ['blog', 'e-commerce', 'SaaS', 'mobile app', 'tools website', 'agency', 'marketplace'] },
  { name: 'effectiveDate', label: 'Effective date', type: 'date' },
];

const docFaqs: [string, string][] = [
  ['Is this legal advice?', 'No. This is a general template generated from your inputs and should be reviewed by a qualified lawyer.'],
  ['Can I edit the document?', 'Yes. The preview is editable before copying, downloading, or printing.'],
  ['Can I download it?', 'Yes. You can download TXT and HTML files or use browser print.'],
  ['Is it country-specific?', 'No. The templates are general and must be checked for your country, state, and situation.'],
];

const config = (partial: Omit<LegalToolConfig, 'faqs' | 'tips' | 'includes'> & Partial<Pick<LegalToolConfig, 'faqs' | 'tips' | 'includes'>>): LegalToolConfig => ({
  includes: ['Dynamic document sections', 'Editable preview', 'Copy, TXT download, HTML download, and print actions'],
  tips: ['Use this as a starting template only.', 'Replace bracketed text and remove sections that do not apply.', 'Review with a qualified legal professional before use.'],
  faqs: docFaqs,
  ...partial,
});

const configs = {
  privacy: config({
    title: 'Privacy Policy Generator',
    subtitle: 'Create a website or app privacy policy template with data collection, cookies, third-party services, user rights, and contact sections.',
    storageKey: 'legal-privacy-policy-draft',
    disclaimer: 'standard',
    fields: [
      ...policyFields,
      { name: 'dataCollected', label: 'Data collected', type: 'checkboxes', options: ['name', 'email', 'phone', 'address', 'payment info', 'cookies', 'analytics', 'account login data', 'uploaded files'] },
      { name: 'thirdParties', label: 'Third-party services', type: 'checkboxes', options: ['Google Analytics', 'Google AdSense', 'Stripe', 'PayPal', 'Firebase', 'Supabase', 'Meta Pixel', 'Email marketing'] },
      { name: 'userRights', label: 'User rights section', type: 'select', options: ['yes', 'no'] },
      { name: 'childrenPrivacy', label: 'Children privacy section', type: 'select', options: ['yes', 'no'] },
    ],
    initial: { businessType: 'tools website', userRights: 'yes', childrenPrivacy: 'yes', dataCollected: ['email', 'cookies', 'analytics'], thirdParties: ['Google Analytics'], effectiveDate: '' },
    required: ['siteName', 'owner', 'email', 'jurisdiction'],
    render: v => documentText('Privacy Policy', [
      ['Introduction', `${asText(v.owner, '[Owner]')} operates ${asText(v.siteName, '[Website/App]')} at ${asText(v.siteUrl, '[Website URL]')}. This policy explains how information is collected and used. Effective date: ${formatDate(asText(v.effectiveDate))}.`],
      ['Information We Collect', `We may collect: ${asText(v.dataCollected, 'information you provide, usage data, and cookies')}.`],
      ['How We Use Information', 'We use information to provide services, improve the website/app, communicate with users, process transactions where applicable, prevent abuse, and comply with legal obligations.'],
      ['Cookies and Tracking', lines(v.dataCollected).includes('cookies') || lines(v.dataCollected).includes('analytics') ? 'We may use cookies, analytics, and similar technologies to understand usage and improve performance.' : 'We do not intentionally use tracking cookies beyond essential site operation unless disclosed separately.'],
      ['Third-Party Services', `We may use these providers: ${asText(v.thirdParties, 'selected service providers')}. Their own policies may apply.`],
      ['Data Sharing', 'We do not sell personal information. We may share information with service providers, legal authorities when required, or during business transfers.'],
      ['Data Security', 'We use reasonable administrative, technical, and organizational safeguards, but no method of transmission or storage is completely secure.'],
      ['User Rights', asText(v.userRights) === 'yes' ? `Users may request access, correction, deletion, or restriction of personal information by contacting ${asText(v.email, '[Email]')}.` : 'User rights may vary by location and applicable law.'],
      ['Children Privacy', asText(v.childrenPrivacy) === 'yes' ? 'The service is not intended for children where parental consent is required by applicable law.' : 'Children privacy terms should be added if the service targets children.'],
      ['Changes to This Policy', 'We may update this policy and post the revised version with a new effective date.'],
      ['Contact', `Questions may be sent to ${asText(v.email, '[Email]')}. Jurisdiction reference: ${asText(v.jurisdiction, '[Country/State]')}.`],
    ]),
  }),
  terms: config({
    title: 'Terms & Conditions Generator',
    subtitle: 'Generate website or app terms covering accounts, payments, user content, intellectual property, liability, and governing law.',
    storageKey: 'legal-terms-draft',
    disclaimer: 'standard',
    fields: [
      ...policyFields,
      { name: 'accounts', label: 'User accounts', type: 'select', options: ['yes', 'no'] },
      { name: 'paidServices', label: 'Paid services', type: 'select', options: ['yes', 'no'] },
      { name: 'subscriptions', label: 'Subscriptions', type: 'select', options: ['yes', 'no'] },
      { name: 'userContent', label: 'User-generated content', type: 'select', options: ['yes', 'no'] },
      { name: 'refundPolicy', label: 'Refund policy link/text', type: 'textarea' },
      { name: 'prohibited', label: 'Prohibited activities', type: 'textarea' },
      { name: 'governingLaw', label: 'Governing law' },
    ],
    initial: { businessType: 'tools website', accounts: 'no', paidServices: 'no', subscriptions: 'no', userContent: 'no', effectiveDate: '' },
    required: ['siteName', 'owner', 'email', 'jurisdiction'],
    render: v => documentText('Terms and Conditions', [
      ['Acceptance of Terms', `By using ${asText(v.siteName, '[Website/App]')}, users agree to these Terms. Effective date: ${formatDate(asText(v.effectiveDate))}.`],
      ['Use of Website/App', `The service is provided by ${asText(v.owner, '[Owner]')} for ${asText(v.businessType, 'online services')}. Users must use it lawfully.`],
      ['User Accounts', asText(v.accounts) === 'yes' ? 'Users are responsible for maintaining accurate account details and protecting login credentials.' : 'No account is required unless stated elsewhere.'],
      ['Payments and Subscriptions', asText(v.paidServices) === 'yes' ? `Paid services must be paid as displayed. Subscription terms: ${asText(v.subscriptions) === 'yes' ? 'subscriptions renew unless cancelled as described at checkout.' : 'no automatic subscription is described in this template.'}` : 'No paid service terms are included unless added later.'],
      ['User Content', asText(v.userContent) === 'yes' ? 'Users retain ownership of their content but grant a limited license necessary to operate the service.' : 'User-generated content is not currently a core feature.'],
      ['Intellectual Property', `${asText(v.owner, '[Owner]')} owns or licenses the website/app content, branding, and software except user-provided content.`],
      ['Prohibited Activities', asText(v.prohibited, 'Users may not misuse the service, violate laws, interfere with security, scrape content without permission, or harm other users.')],
      ['Refunds', asText(v.refundPolicy, 'Refunds, if any, are handled according to the applicable refund policy.')],
      ['Disclaimer and Liability', 'The service is provided on an as-is basis to the extent permitted by law. Liability is limited as allowed by applicable law.'],
      ['Termination', 'Access may be suspended or terminated for misuse, violation of terms, or legal compliance reasons.'],
      ['Governing Law', commonClauses.governingLaw(asText(v.governingLaw, asText(v.jurisdiction)))],
      ['Contact', `Contact: ${asText(v.email, '[Email]')}.`],
    ]),
  }),
  refund: config({
    title: 'Refund Policy Generator',
    subtitle: 'Create a refund and cancellation policy for physical products, digital products, SaaS, courses, services, and custom projects.',
    disclaimer: 'standard',
    fields: [
      { name: 'businessName', label: 'Business name', required: true },
      { name: 'siteUrl', label: 'Website URL', type: 'url' },
      { name: 'productType', label: 'Product/service type', type: 'select', options: ['physical product', 'digital product', 'SaaS subscription', 'online course', 'consulting service', 'custom project'] },
      { name: 'refundWindow', label: 'Refund window', type: 'select', options: ['no refund', '7 days', '14 days', '30 days', 'custom'] },
      { name: 'conditions', label: 'Conditions for refund', type: 'textarea' },
      { name: 'nonRefundable', label: 'Non-refundable items', type: 'textarea' },
      { name: 'cancellation', label: 'Cancellation policy', type: 'textarea' },
      { name: 'email', label: 'Contact email', type: 'email', required: true },
      { name: 'effectiveDate', label: 'Effective date', type: 'date' },
    ],
    initial: { productType: 'digital product', refundWindow: '7 days' },
    required: ['businessName', 'email'],
    render: v => documentText('Refund Policy', [
      ['Refund Eligibility', `${asText(v.businessName, '[Business]')} offers refunds for ${asText(v.productType, 'products/services')} according to this policy. Refund window: ${asText(v.refundWindow, '[Window]')}.`],
      ['Conditions for Refund', asText(v.conditions, 'Refund requests must include order details, reason for request, and supporting information where applicable.')],
      ['Non-Refundable Cases', asText(v.nonRefundable, 'Downloaded digital goods, completed custom services, used products, and items marked final sale may be non-refundable unless required by law.')],
      ['Cancellation Terms', asText(v.cancellation, 'Cancellation requests should be sent before work begins or before the renewal/dispatch date when possible.')],
      ['Processing Time', 'Approved refunds are usually processed through the original payment method within a reasonable processing period. Bank/payment provider delays may apply.'],
      ['Contact', `Contact ${asText(v.email, '[Email]')} for refund questions. Effective date: ${formatDate(asText(v.effectiveDate))}.`],
    ]),
  }),
  disclaimer: config({
    title: 'Disclaimer Generator',
    subtitle: 'Generate a website disclaimer for general, affiliate, health, finance, legal information, educational, tool, investment, or fitness content.',
    disclaimer: 'standard',
    fields: [
      { name: 'siteName', label: 'Website/business name', required: true },
      { name: 'siteUrl', label: 'Website URL', type: 'url' },
      { name: 'disclaimerType', label: 'Disclaimer type', type: 'select', options: ['general website', 'affiliate', 'health', 'finance', 'legal information', 'educational content', 'tools/calculators', 'investment', 'fitness'] },
      { name: 'email', label: 'Contact email', type: 'email', required: true },
      { name: 'effectiveDate', label: 'Effective date', type: 'date' },
    ],
    initial: { disclaimerType: 'general website' },
    required: ['siteName', 'email'],
    render: v => documentText('Website Disclaimer', [
      ['General Disclaimer', `${asText(v.siteName, '[Website]')} provides ${asText(v.disclaimerType, 'general')} information for informational purposes only.`],
      ['Accuracy Disclaimer', 'We aim to keep information accurate and current, but we do not guarantee completeness, accuracy, or suitability for every situation.'],
      ['Professional Advice Disclaimer', `${asText(v.disclaimerType).includes('health') || asText(v.disclaimerType).includes('finance') || asText(v.disclaimerType).includes('legal') || asText(v.disclaimerType).includes('investment') ? 'This content is not professional advice. Consult a qualified professional before making decisions.' : 'Users should verify information before relying on it.'}`],
      ['Affiliate Disclosure', asText(v.disclaimerType) === 'affiliate' ? 'Some links may be affiliate links. We may earn a commission without extra cost to you.' : 'Affiliate terms should be added if affiliate links are used.'],
      ['External Links', 'External websites are controlled by third parties. We are not responsible for their content or policies.'],
      ['Contact', `Contact: ${asText(v.email, '[Email]')}. Effective date: ${formatDate(asText(v.effectiveDate))}.`],
    ]),
  }),
  cookie: config({
    title: 'Cookie Policy Generator',
    subtitle: 'Create a cookie policy with essential, analytics, advertising, functional, performance, and third-party cookie disclosures.',
    disclaimer: 'standard',
    fields: [
      { name: 'siteName', label: 'Website name', required: true },
      { name: 'siteUrl', label: 'Website URL', type: 'url' },
      { name: 'email', label: 'Contact email', type: 'email', required: true },
      { name: 'cookieTypes', label: 'Cookie types', type: 'checkboxes', options: ['essential', 'analytics', 'advertising', 'functional', 'performance', 'third-party'] },
      { name: 'thirdParties', label: 'Third-party tools', type: 'checkboxes', options: ['Google Analytics', 'Google AdSense', 'Meta Pixel', 'YouTube embeds', 'Stripe'] },
      { name: 'controlMethod', label: 'Cookie control method', type: 'select', options: ['browser settings', 'cookie banner', 'account settings'] },
      { name: 'effectiveDate', label: 'Effective date', type: 'date' },
    ],
    initial: { cookieTypes: ['essential', 'analytics'], thirdParties: ['Google Analytics'], controlMethod: 'browser settings' },
    required: ['siteName', 'email'],
    render: v => documentText('Cookie Policy', [
      ['What Cookies Are', `${asText(v.siteName, '[Website]')} may use cookies and similar technologies to operate and improve the website.`],
      ['Types of Cookies Used', `Cookie types may include: ${asText(v.cookieTypes, 'essential cookies')}.`],
      ['Third-Party Cookies', `Third-party tools may include: ${asText(v.thirdParties, 'selected service providers')}.`],
      ['Managing Cookies', `Users can manage cookies through ${asText(v.controlMethod, 'browser settings')}. Some features may not work if cookies are disabled.`],
      ['Contact', `Contact ${asText(v.email, '[Email]')} with questions. Effective date: ${formatDate(asText(v.effectiveDate))}.`],
    ]),
  }),
  shipping: config({
    title: 'Shipping Policy Generator',
    subtitle: 'Generate an e-commerce shipping policy covering processing, delivery, tracking, charges, international shipping, and lost packages.',
    disclaimer: 'standard',
    fields: [
      { name: 'storeName', label: 'Store name', required: true },
      { name: 'siteUrl', label: 'Website URL', type: 'url' },
      { name: 'locations', label: 'Shipping locations', required: true },
      { name: 'processing', label: 'Processing time' },
      { name: 'delivery', label: 'Delivery time' },
      { name: 'charges', label: 'Shipping charges' },
      { name: 'international', label: 'International shipping', type: 'select', options: ['yes', 'no'] },
      { name: 'tracking', label: 'Tracking available', type: 'select', options: ['yes', 'no'] },
      { name: 'lostPolicy', label: 'Lost/damaged package policy', type: 'textarea' },
      { name: 'email', label: 'Contact email', type: 'email', required: true },
    ],
    initial: { international: 'no', tracking: 'yes' },
    required: ['storeName', 'locations', 'email'],
    render: v => documentText('Shipping Policy', [
      ['Order Processing', `${asText(v.storeName, '[Store]')} usually processes orders within ${asText(v.processing, '[Processing time]')}.`],
      ['Shipping Locations', `We ship to: ${asText(v.locations, '[Locations]')}. International shipping: ${asText(v.international, 'no')}.`],
      ['Shipping Rates', asText(v.charges, 'Shipping charges are displayed at checkout or communicated before dispatch.')],
      ['Delivery Estimates', `Estimated delivery time: ${asText(v.delivery, '[Delivery time]')}. Delays may occur due to carriers, customs, weather, or incorrect address information.`],
      ['Tracking', asText(v.tracking) === 'yes' ? 'Tracking information may be shared after dispatch.' : 'Tracking may not be available for every shipment.'],
      ['Lost or Damaged Shipments', asText(v.lostPolicy, 'Contact us promptly with order details and photos where applicable so we can review the issue with the shipping carrier.')],
      ['Contact', `Shipping questions: ${asText(v.email, '[Email]')}.`],
    ]),
  }),
  returnPolicy: config({
    title: 'Return Policy Generator',
    subtitle: 'Create an online store return policy with eligibility, exchanges, refunds, return shipping, and non-returnable item terms.',
    disclaimer: 'standard',
    fields: [
      { name: 'storeName', label: 'Store name', required: true },
      { name: 'returnWindow', label: 'Return window', required: true },
      { name: 'condition', label: 'Product condition required' },
      { name: 'nonReturnable', label: 'Non-returnable items', type: 'textarea' },
      { name: 'shippingResponsibility', label: 'Return shipping responsibility' },
      { name: 'exchange', label: 'Exchange allowed', type: 'select', options: ['yes', 'no'] },
      { name: 'refundMethod', label: 'Refund method' },
      { name: 'email', label: 'Contact email', type: 'email', required: true },
    ],
    initial: { exchange: 'yes' },
    required: ['storeName', 'returnWindow', 'email'],
    render: v => documentText('Return Policy', [
      ['Return Eligibility', `${asText(v.storeName, '[Store]')} accepts eligible returns within ${asText(v.returnWindow, '[Return window]')}. Items should be ${asText(v.condition, 'unused, undamaged, and in original packaging')}.`],
      ['Return Process', `Customers should contact ${asText(v.email, '[Email]')} before sending any return.`],
      ['Exchanges', asText(v.exchange) === 'yes' ? 'Exchanges may be allowed for eligible products based on availability.' : 'Exchanges are not offered unless required by law.'],
      ['Refunds', `Approved refunds are issued by ${asText(v.refundMethod, 'the original payment method')}.`],
      ['Non-Returnable Items', asText(v.nonReturnable, 'Custom, used, final-sale, hygiene-sensitive, or perishable items may be non-returnable.')],
      ['Return Shipping', asText(v.shippingResponsibility, 'Return shipping responsibility depends on the reason for return and applicable law.')],
    ]),
  }),
};

const agreementFields = {
  rent: config({
    title: 'Rent Agreement Generator',
    subtitle: 'Create a basic rental agreement template with property, rent, deposit, utilities, maintenance, term, signatures, and witnesses.',
    storageKey: 'legal-rent-agreement-draft',
    disclaimer: 'strong',
    fields: [
      { name: 'landlord', label: 'Landlord name', required: true },
      { name: 'tenant', label: 'Tenant name', required: true },
      { name: 'property', label: 'Property address', type: 'textarea', required: true },
      { name: 'rent', label: 'Rent amount', type: 'number', required: true },
      { name: 'deposit', label: 'Security deposit', type: 'number' },
      { name: 'start', label: 'Agreement start date', type: 'date' },
      { name: 'end', label: 'Agreement end date', type: 'date' },
      { name: 'notice', label: 'Notice period' },
      { name: 'maintenance', label: 'Maintenance responsibility' },
      { name: 'utilities', label: 'Electricity/water charges responsibility' },
      { name: 'jurisdiction', label: 'City/state/country', required: true },
      { name: 'witnesses', label: 'Witness names optional', type: 'textarea' },
    ],
    initial: {},
    required: ['landlord', 'tenant', 'property', 'rent', 'jurisdiction'],
    render: v => documentText('Rent Agreement', [
      ['Parties', `This Rent Agreement is between ${asText(v.landlord, '[Landlord]')} and ${asText(v.tenant, '[Tenant]')}.`],
      ['Property Details', asText(v.property, '[Property Address]')],
      ['Rent and Deposit', `Monthly rent: ${money(v.rent)}. Security deposit: ${money(v.deposit)}.`],
      ['Term', `Start date: ${formatDate(asText(v.start))}. End date: ${formatDate(asText(v.end))}.`],
      ['Maintenance', asText(v.maintenance, 'Maintenance responsibilities should be clearly agreed by the parties.')],
      ['Utilities', asText(v.utilities, 'Utility charges are payable as agreed by the parties.')],
      ['Tenant Obligations', 'The tenant should use the property lawfully, keep it reasonably clean, and avoid unauthorized structural changes.'],
      ['Landlord Obligations', 'The landlord should provide lawful possession and handle agreed landlord responsibilities.'],
      ['Termination', commonClauses.termination(asText(v.notice, 'the agreed notice period'))],
      ['Governing Law', commonClauses.governingLaw(asText(v.jurisdiction))],
      ['Witnesses', asText(v.witnesses, 'Witness details may be added if required.')],
    ], signatureBlock(`${asText(v.landlord)}, ${asText(v.tenant)}`, true)),
  }),
  lease: config({
    title: 'Lease Agreement Generator',
    subtitle: 'Generate a lease agreement template for residential, commercial, office, or shop use.',
    storageKey: 'legal-lease-agreement-draft',
    disclaimer: 'strong',
    fields: [
      { name: 'lessor', label: 'Lessor name', required: true },
      { name: 'lessee', label: 'Lessee name', required: true },
      { name: 'property', label: 'Property address', type: 'textarea', required: true },
      { name: 'start', label: 'Lease start date', type: 'date' },
      { name: 'end', label: 'Lease end date', type: 'date' },
      { name: 'rent', label: 'Monthly rent', type: 'number', required: true },
      { name: 'deposit', label: 'Deposit', type: 'number' },
      { name: 'lateFee', label: 'Late fee' },
      { name: 'useType', label: 'Use type', type: 'select', options: ['residential', 'commercial', 'office', 'shop'] },
      { name: 'renewal', label: 'Renewal terms' },
      { name: 'termination', label: 'Termination notice' },
      { name: 'jurisdiction', label: 'Governing law', required: true },
    ],
    initial: { useType: 'residential' },
    required: ['lessor', 'lessee', 'property', 'rent', 'jurisdiction'],
    render: v => documentText('Lease Agreement', [
      ['Parties', `${asText(v.lessor, '[Lessor]')} leases the property to ${asText(v.lessee, '[Lessee]')}.`],
      ['Lease Terms', `Property: ${asText(v.property, '[Property]')}. Use type: ${asText(v.useType)}. Term: ${formatDate(asText(v.start))} to ${formatDate(asText(v.end))}.`],
      ['Payment Terms', `Monthly rent: ${money(v.rent)}. Deposit: ${money(v.deposit)}. Late fee: ${asText(v.lateFee, '[Late fee terms]')}.`],
      ['Property Use', 'The lessee must use the property only for the permitted purpose and comply with applicable rules.'],
      ['Maintenance and Default', 'Maintenance, default, damage, and inspection terms should be reviewed and completed based on local law.'],
      ['Renewal', asText(v.renewal, 'Renewal is subject to written agreement of both parties.')],
      ['Termination', commonClauses.termination(asText(v.termination, 'the agreed notice period'))],
      ['Governing Law', commonClauses.governingLaw(asText(v.jurisdiction))],
    ], signatureBlock(`${asText(v.lessor)}, ${asText(v.lessee)}`, true)),
  }),
  nda: config({
    title: 'NDA Generator',
    subtitle: 'Create a non-disclosure agreement template for mutual or one-way confidential information sharing.',
    storageKey: 'legal-nda-draft',
    disclaimer: 'strong',
    fields: [
      { name: 'disclosing', label: 'Disclosing party', required: true },
      { name: 'receiving', label: 'Receiving party', required: true },
      { name: 'agreementType', label: 'Agreement type', type: 'select', options: ['mutual', 'one-way'] },
      { name: 'purpose', label: 'Purpose of disclosure', type: 'textarea', required: true },
      { name: 'info', label: 'Confidential information description', type: 'textarea' },
      { name: 'exclusions', label: 'Exclusions' },
      { name: 'duration', label: 'Duration' },
      { name: 'jurisdiction', label: 'Governing law', required: true },
      { name: 'effectiveDate', label: 'Effective date', type: 'date' },
    ],
    initial: { agreementType: 'mutual' },
    required: ['disclosing', 'receiving', 'purpose', 'jurisdiction'],
    render: v => documentText('Non-Disclosure Agreement', [
      ['Parties', `${asText(v.agreementType) === 'mutual' ? 'This mutual NDA applies between' : 'This one-way NDA is between'} ${asText(v.disclosing, '[Disclosing Party]')} and ${asText(v.receiving, '[Receiving Party]')}. Effective date: ${formatDate(asText(v.effectiveDate))}.`],
      ['Purpose', asText(v.purpose, '[Purpose]')],
      ['Confidential Information', asText(v.info, 'Business, technical, financial, customer, product, strategy, or other non-public information disclosed for the purpose above.')],
      ['Obligations', 'The receiving party must protect confidential information, use it only for the permitted purpose, and not disclose it except as allowed in writing.'],
      ['Exclusions', asText(v.exclusions, 'Information already public, independently developed, lawfully received from another source, or already known may be excluded.')],
      ['Term', `Confidentiality obligations continue for ${asText(v.duration, '[Duration]')}.`],
      ['Return or Destruction', 'Upon request, confidential materials should be returned or destroyed where practical.'],
      ['Remedies', 'Unauthorized disclosure may cause harm and the disclosing party may seek available remedies.'],
      ['Governing Law', commonClauses.governingLaw(asText(v.jurisdiction))],
    ], signatureBlock(`${asText(v.disclosing)}, ${asText(v.receiving)}`)),
  }),
  freelance: config({
    title: 'Freelance Contract Generator',
    subtitle: 'Generate a freelancer-client contract with scope, deliverables, payment, revisions, IP, confidentiality, and termination terms.',
    storageKey: 'legal-freelance-contract-draft',
    disclaimer: 'strong',
    fields: [
      { name: 'freelancer', label: 'Freelancer name', required: true },
      { name: 'client', label: 'Client name', required: true },
      { name: 'serviceType', label: 'Service type', required: true },
      { name: 'project', label: 'Project description', type: 'textarea', required: true },
      { name: 'deliverables', label: 'Deliverables', type: 'textarea', required: true },
      { name: 'timeline', label: 'Timeline' },
      { name: 'payment', label: 'Payment amount', type: 'number' },
      { name: 'schedule', label: 'Payment schedule' },
      { name: 'revisions', label: 'Revisions included' },
      { name: 'ip', label: 'Ownership/IP terms', type: 'textarea' },
      { name: 'termination', label: 'Termination terms' },
      { name: 'latePayment', label: 'Late payment terms' },
      { name: 'jurisdiction', label: 'Governing law', required: true },
    ],
    initial: {},
    required: ['freelancer', 'client', 'serviceType', 'project', 'deliverables', 'jurisdiction'],
    render: v => documentText('Freelance Contract', [
      ['Scope of Work', `${asText(v.freelancer, '[Freelancer]')} will provide ${asText(v.serviceType, '[Service]')} to ${asText(v.client, '[Client]')}. Project: ${asText(v.project, '[Project]')}.`],
      ['Deliverables', asText(v.deliverables, '[Deliverables]')],
      ['Timeline', asText(v.timeline, '[Timeline]')],
      ['Payment', `Fee: ${money(v.payment)}. Schedule: ${asText(v.schedule, '[Payment schedule]')}. Late payment: ${asText(v.latePayment, '[Late payment terms]')}.`],
      ['Revisions', asText(v.revisions, '[Revision terms]')],
      ['Intellectual Property', asText(v.ip, 'Ownership transfers or licensing terms should be stated clearly after final payment, if agreed.')],
      ['Confidentiality', commonClauses.confidentiality],
      ['Termination', commonClauses.termination(asText(v.termination, 'written notice'))],
      ['Governing Law', commonClauses.governingLaw(asText(v.jurisdiction))],
    ], signatureBlock(`${asText(v.freelancer)}, ${asText(v.client)}`)),
  }),
};

const simpleConfigs = {
  service: config({
    title: 'Service Agreement Generator',
    subtitle: 'Create a service agreement for agencies, consultants, and business service providers.',
    storageKey: 'legal-service-agreement-draft',
    disclaimer: 'strong',
    fields: [
      { name: 'provider', label: 'Service provider', required: true }, { name: 'client', label: 'Client name', required: true },
      { name: 'service', label: 'Service description', type: 'textarea', required: true }, { name: 'deliverables', label: 'Deliverables', type: 'textarea' },
      { name: 'period', label: 'Service period' }, { name: 'fees', label: 'Fees' }, { name: 'payment', label: 'Payment terms' },
      { name: 'clientResp', label: 'Client responsibilities', type: 'textarea' }, { name: 'providerResp', label: 'Provider responsibilities', type: 'textarea' },
      { name: 'termination', label: 'Termination' }, { name: 'jurisdiction', label: 'Governing law', required: true },
    ],
    initial: {},
    required: ['provider', 'client', 'service', 'jurisdiction'],
    render: v => documentText('Service Agreement', [
      ['Agreement Overview', `${asText(v.provider, '[Provider]')} will provide services to ${asText(v.client, '[Client]')}.`],
      ['Services', asText(v.service)], ['Deliverables', asText(v.deliverables)], ['Fees and Payment', `Fees: ${asText(v.fees)}. Payment terms: ${asText(v.payment)}.`],
      ['Client Responsibilities', asText(v.clientResp)], ['Provider Responsibilities', asText(v.providerResp)], ['Confidentiality', commonClauses.confidentiality],
      ['Liability', 'Liability limits and exclusions should be reviewed under applicable law.'], ['Termination', commonClauses.termination(asText(v.termination))],
      ['Governing Law', commonClauses.governingLaw(asText(v.jurisdiction))],
    ], signatureBlock(`${asText(v.provider)}, ${asText(v.client)}`)),
  }),
  business: config({
    title: 'Business Agreement Generator',
    subtitle: 'Generate a general business agreement template with duties, payment, confidentiality, dispute resolution, and signatures.',
    storageKey: 'legal-business-agreement-draft',
    disclaimer: 'strong',
    fields: [
      { name: 'partyA', label: 'Party A', required: true }, { name: 'partyB', label: 'Party B', required: true },
      { name: 'purpose', label: 'Business purpose', type: 'textarea', required: true }, { name: 'responsibilities', label: 'Responsibilities of each party', type: 'textarea', required: true },
      { name: 'payment', label: 'Payment/consideration' }, { name: 'timeline', label: 'Timeline' }, { name: 'confidentiality', label: 'Confidentiality', type: 'select', options: ['yes', 'no'] },
      { name: 'dispute', label: 'Dispute resolution' }, { name: 'jurisdiction', label: 'Governing law', required: true }, { name: 'effectiveDate', label: 'Effective date', type: 'date' },
    ],
    initial: { confidentiality: 'yes' },
    required: ['partyA', 'partyB', 'purpose', 'responsibilities', 'jurisdiction'],
    render: v => documentText('Business Agreement', [
      ['Parties', `${asText(v.partyA, '[Party A]')} and ${asText(v.partyB, '[Party B]')} enter this agreement effective ${formatDate(asText(v.effectiveDate))}.`],
      ['Purpose', asText(v.purpose)], ['Duties', asText(v.responsibilities)], ['Payment', asText(v.payment, '[Payment/consideration]')],
      ['Term', asText(v.timeline, '[Timeline]')], ['Confidentiality', asText(v.confidentiality) === 'yes' ? commonClauses.confidentiality : 'No confidentiality clause selected.'],
      ['Dispute Resolution', commonClauses.dispute(asText(v.dispute))], ['Governing Law', commonClauses.governingLaw(asText(v.jurisdiction))],
    ], signatureBlock(`${asText(v.partyA)}, ${asText(v.partyB)}`)),
  }),
  partnership: config({
    title: 'Partnership Agreement Generator',
    subtitle: 'Create a partnership agreement template with contributions, profit sharing, roles, decisions, accounting, exit, and dispute terms.',
    storageKey: 'legal-partnership-agreement-draft',
    disclaimer: 'strong',
    fields: [
      { name: 'partnership', label: 'Partnership name', required: true }, { name: 'partners', label: 'Partner names', type: 'textarea', required: true },
      { name: 'purpose', label: 'Business purpose', type: 'textarea', required: true }, { name: 'contributions', label: 'Capital contributions', type: 'textarea' },
      { name: 'profit', label: 'Profit sharing ratio' }, { name: 'roles', label: 'Roles/responsibilities', type: 'textarea' },
      { name: 'decision', label: 'Decision-making method' }, { name: 'accounting', label: 'Bank/accounting responsibility' },
      { name: 'exit', label: 'Exit terms' }, { name: 'dispute', label: 'Dispute resolution' }, { name: 'jurisdiction', label: 'Governing law', required: true },
    ],
    initial: {},
    required: ['partnership', 'partners', 'purpose', 'jurisdiction'],
    render: v => documentText('Partnership Agreement', [
      ['Partnership Formation', `${asText(v.partnership, '[Partnership]')} is formed by: ${asText(v.partners, '[Partners]')}.`],
      ['Business Purpose', asText(v.purpose)], ['Contributions', asText(v.contributions)], ['Profit and Loss Sharing', asText(v.profit)],
      ['Duties', asText(v.roles)], ['Decision-Making', asText(v.decision)], ['Accounts', asText(v.accounting)], ['Partner Exit', asText(v.exit)],
      ['Dispute Resolution', commonClauses.dispute(asText(v.dispute))], ['Governing Law', commonClauses.governingLaw(asText(v.jurisdiction))],
    ], signatureBlock(asText(v.partners), true)),
  }),
  cofounder: config({
    title: 'Co-founder Agreement Generator',
    subtitle: 'Generate a startup co-founder agreement draft and legal review checklist for roles, equity, vesting, IP, decisions, and exit terms.',
    storageKey: 'legal-cofounder-agreement-draft',
    disclaimer: 'strong',
    fields: [
      { name: 'startup', label: 'Startup name', required: true }, { name: 'founders', label: 'Founder names', type: 'textarea', required: true },
      { name: 'roles', label: 'Roles', type: 'textarea', required: true }, { name: 'equity', label: 'Equity split', type: 'textarea', required: true },
      { name: 'vesting', label: 'Vesting period' }, { name: 'cliff', label: 'Cliff period' }, { name: 'ip', label: 'IP ownership' },
      { name: 'decision', label: 'Decision-making' }, { name: 'exit', label: 'Founder exit terms', type: 'textarea' },
      { name: 'confidentiality', label: 'Confidentiality' }, { name: 'nonCompete', label: 'Non-compete optional warning' }, { name: 'jurisdiction', label: 'Governing law', required: true },
    ],
    initial: {},
    required: ['startup', 'founders', 'roles', 'equity', 'jurisdiction'],
    render: v => documentText('Co-founder Agreement Draft', [
      ['Founder Roles', `${asText(v.startup, '[Startup]')} founders: ${asText(v.founders, '[Founders]')}. Roles: ${asText(v.roles)}.`],
      ['Equity Split', asText(v.equity)], ['Vesting', `Vesting: ${asText(v.vesting)}. Cliff: ${asText(v.cliff)}.`],
      ['IP Ownership', asText(v.ip, 'All startup-related intellectual property should be assigned to the company where appropriate.')],
      ['Decision-Making', asText(v.decision)], ['Founder Exit Terms', asText(v.exit)], ['Confidentiality', asText(v.confidentiality, commonClauses.confidentiality)],
      ['Non-Compete Warning', asText(v.nonCompete, 'Non-compete clauses may be restricted or unenforceable in some jurisdictions; get legal review.')],
      ['Legal Review Checklist', 'Review company formation, share issuance, vesting documents, tax impact, IP assignment, restrictions, and dispute resolution with a lawyer.'],
      ['Governing Law', commonClauses.governingLaw(asText(v.jurisdiction))],
    ], signatureBlock(asText(v.founders), true)),
  }),
};

const employmentConfigs = {
  employment: config({
    title: 'Employment Contract Generator',
    subtitle: 'Generate a basic employment contract template with duties, compensation, working hours, probation, leave, confidentiality, and termination.',
    storageKey: 'legal-employment-contract-draft',
    disclaimer: 'strong',
    fields: [
      { name: 'employer', label: 'Employer name', required: true }, { name: 'employee', label: 'Employee name', required: true },
      { name: 'jobTitle', label: 'Job title', required: true }, { name: 'start', label: 'Start date', type: 'date' }, { name: 'location', label: 'Work location' },
      { name: 'employmentType', label: 'Employment type', type: 'select', options: ['full-time', 'part-time', 'contract', 'internship'] },
      { name: 'salary', label: 'Salary/compensation' }, { name: 'hours', label: 'Working hours' }, { name: 'probation', label: 'Probation period' },
      { name: 'leave', label: 'Leave policy summary', type: 'textarea' }, { name: 'confidentiality', label: 'Confidentiality clause', type: 'select', options: ['yes', 'no'] },
      { name: 'notice', label: 'Notice period' }, { name: 'jurisdiction', label: 'Governing law', required: true },
    ],
    initial: { employmentType: 'full-time', confidentiality: 'yes' },
    required: ['employer', 'employee', 'jobTitle', 'jurisdiction'],
    render: v => documentText('Employment Contract', [
      ['Employment Terms', `${asText(v.employer, '[Employer]')} employs ${asText(v.employee, '[Employee]')} as ${asText(v.jobTitle, '[Job Title]')} starting ${formatDate(asText(v.start))}. Type: ${asText(v.employmentType)}. Location: ${asText(v.location)}.`],
      ['Duties', 'The employee will perform duties reasonably associated with the role and lawful instructions of the employer.'],
      ['Compensation', asText(v.salary)], ['Work Hours', asText(v.hours)], ['Leave and Probation', `Probation: ${asText(v.probation)}. Leave: ${asText(v.leave)}.`],
      ['Confidentiality', asText(v.confidentiality) === 'yes' ? commonClauses.confidentiality : 'No confidentiality clause selected.'],
      ['Termination', commonClauses.termination(asText(v.notice))], ['Governing Law', commonClauses.governingLaw(asText(v.jurisdiction))],
    ], signatureBlock(`${asText(v.employer)}, ${asText(v.employee)}`)),
  }),
  offer: config({
    title: 'Offer Letter Generator',
    subtitle: 'Create a job offer letter with compensation, joining details, reporting manager, work location, probation, and acceptance instructions.',
    disclaimer: 'standard',
    fields: [
      { name: 'company', label: 'Company name', required: true }, { name: 'candidate', label: 'Candidate name', required: true },
      { name: 'jobTitle', label: 'Job title', required: true }, { name: 'start', label: 'Start date', type: 'date' }, { name: 'salary', label: 'Salary' },
      { name: 'employmentType', label: 'Employment type' }, { name: 'manager', label: 'Reporting manager' }, { name: 'location', label: 'Work location' },
      { name: 'probation', label: 'Probation period' }, { name: 'deadline', label: 'Acceptance deadline', type: 'date' }, { name: 'email', label: 'Contact email', type: 'email' },
    ],
    initial: {},
    required: ['company', 'candidate', 'jobTitle'],
    render: v => documentText('Job Offer Letter', [
      ['Offer', `${asText(v.company, '[Company]')} is pleased to offer ${asText(v.candidate, '[Candidate]')} the position of ${asText(v.jobTitle, '[Job Title]')}.`],
      ['Joining Details', `Start date: ${formatDate(asText(v.start))}. Employment type: ${asText(v.employmentType)}. Work location: ${asText(v.location)}. Reporting manager: ${asText(v.manager)}.`],
      ['Compensation Summary', asText(v.salary)], ['Probation', asText(v.probation)], ['Acceptance Instructions', `Please confirm acceptance by ${formatDate(asText(v.deadline))}. Contact ${asText(v.email, '[Email]')} for questions.`],
    ], signatureBlock(asText(v.company))),
  }),
  experience: config({
    title: 'Experience Letter Generator',
    subtitle: 'Generate an employee experience letter with role, employment duration, conduct/performance note, and signature block.',
    disclaimer: 'standard',
    fields: [
      { name: 'company', label: 'Company name', required: true }, { name: 'employee', label: 'Employee name', required: true },
      { name: 'jobTitle', label: 'Job title', required: true }, { name: 'joining', label: 'Joining date', type: 'date' }, { name: 'last', label: 'Last working date', type: 'date' },
      { name: 'performance', label: 'Performance note', type: 'textarea' }, { name: 'manager', label: 'HR/manager name' }, { name: 'address', label: 'Company address', type: 'textarea' }, { name: 'date', label: 'Date', type: 'date' },
    ],
    initial: {},
    required: ['company', 'employee', 'jobTitle'],
    render: v => documentText('Experience Letter', [
      ['Letter Date', formatDate(asText(v.date))], ['Company Address', asText(v.address)],
      ['Experience Confirmation', `This is to certify that ${asText(v.employee, '[Employee]')} worked with ${asText(v.company, '[Company]')} as ${asText(v.jobTitle, '[Job Title]')} from ${formatDate(asText(v.joining))} to ${formatDate(asText(v.last))}.`],
      ['Conduct and Performance', asText(v.performance, 'During this period, the employee performed assigned duties satisfactorily.')],
      ['Signature', `For ${asText(v.company)}\n${asText(v.manager, '[Authorized Signatory]')}`],
    ]),
  }),
  relieving: config({
    title: 'Relieving Letter Generator',
    subtitle: 'Generate an employee relieving letter confirming resignation, last working day, and handover status.',
    disclaimer: 'standard',
    fields: [
      { name: 'company', label: 'Company name', required: true }, { name: 'employee', label: 'Employee name', required: true }, { name: 'jobTitle', label: 'Job title', required: true },
      { name: 'employeeId', label: 'Employee ID optional' }, { name: 'resignation', label: 'Resignation date', type: 'date' }, { name: 'last', label: 'Last working day', type: 'date' },
      { name: 'handover', label: 'Handover completed', type: 'select', options: ['yes', 'no'] }, { name: 'hr', label: 'HR name' }, { name: 'date', label: 'Date', type: 'date' },
    ],
    initial: { handover: 'yes' },
    required: ['company', 'employee', 'jobTitle'],
    render: v => documentText('Relieving Letter', [
      ['Relieving Confirmation', `${asText(v.company, '[Company]')} confirms that ${asText(v.employee, '[Employee]')} (${asText(v.employeeId, 'Employee ID not provided')}) has been relieved from the position of ${asText(v.jobTitle, '[Job Title]')}.`],
      ['Dates', `Resignation date: ${formatDate(asText(v.resignation))}. Last working day: ${formatDate(asText(v.last))}.`],
      ['Handover', asText(v.handover) === 'yes' ? 'The handover process has been marked complete as per company records.' : 'Handover completion should be verified before issuing final clearance.'],
      ['Signature', `${asText(v.hr, '[HR Name]')}\n${asText(v.company)}\nDate: ${formatDate(asText(v.date))}`],
    ]),
  }),
  resignationAcceptance: config({
    title: 'Resignation Acceptance Letter Generator',
    subtitle: 'Create a resignation acceptance letter from employer or HR with exit process and final working date.',
    disclaimer: 'standard',
    fields: [
      { name: 'company', label: 'Company name', required: true }, { name: 'employee', label: 'Employee name', required: true }, { name: 'jobTitle', label: 'Job title', required: true },
      { name: 'resignation', label: 'Resignation date', type: 'date' }, { name: 'last', label: 'Last working day', type: 'date' },
      { name: 'manager', label: 'HR/manager name' }, { name: 'exitNote', label: 'Exit formalities note', type: 'textarea' }, { name: 'date', label: 'Date', type: 'date' },
    ],
    initial: {},
    required: ['company', 'employee', 'jobTitle'],
    render: v => documentText('Resignation Acceptance Letter', [
      ['Acceptance Confirmation', `${asText(v.company, '[Company]')} accepts the resignation of ${asText(v.employee, '[Employee]')} from the role of ${asText(v.jobTitle, '[Job Title]')}.`],
      ['Last Working Day', `Resignation date: ${formatDate(asText(v.resignation))}. Last working day: ${formatDate(asText(v.last))}.`],
      ['Exit Process', asText(v.exitNote, 'The employee should complete handover, clearance, and all exit formalities as per company policy.')],
      ['Good Wishes', 'We thank the employee for their contribution and wish them success in future endeavors.'],
      ['Signature', `${asText(v.manager, '[Manager/HR]')}\n${asText(v.company)}\nDate: ${formatDate(asText(v.date))}`],
    ]),
  }),
};

const financeLetterConfigs = {
  invoiceTerms: config({
    title: 'Invoice Terms Generator',
    subtitle: 'Generate invoice payment terms with due date, late fee, accepted payment methods, dispute window, and refund note.',
    storageKey: 'legal-invoice-terms-draft',
    disclaimer: 'standard',
    fields: [
      { name: 'business', label: 'Business name', required: true }, { name: 'dueDays', label: 'Payment due days', type: 'select', options: ['due on receipt', '7 days', '15 days', '30 days', 'custom'] },
      { name: 'lateFee', label: 'Late fee percentage optional' }, { name: 'methods', label: 'Accepted payment methods' },
      { name: 'refund', label: 'Refund/cancellation note', type: 'textarea' }, { name: 'dispute', label: 'Dispute window' }, { name: 'email', label: 'Contact email', type: 'email', required: true },
    ],
    initial: { dueDays: '15 days' },
    required: ['business', 'email'],
    render: v => documentText('Invoice Payment Terms', [
      ['Payment Terms', `Invoices issued by ${asText(v.business, '[Business]')} are payable ${asText(v.dueDays, '[Due date]')}.`],
      ['Late Fee Clause', asText(v.lateFee) ? `Late payments may attract a late fee of ${asText(v.lateFee)} where permitted by law and agreed terms.` : 'Late fee terms should be stated on the invoice if applicable.'],
      ['Accepted Payment Methods', asText(v.methods, '[Payment methods]')], ['Refund and Cancellation', asText(v.refund)],
      ['Dispute Terms', `Invoice disputes should be raised within ${asText(v.dispute, '[Dispute window]')}.`], ['Contact', asText(v.email)],
    ]),
  }),
  paymentAgreement: config({
    title: 'Payment Agreement Generator',
    subtitle: 'Create a payment plan agreement with creditor, debtor, amount, schedule, late fee, method, default terms, and signatures.',
    storageKey: 'legal-payment-agreement-draft',
    disclaimer: 'strong',
    fields: [
      { name: 'creditor', label: 'Creditor name', required: true }, { name: 'debtor', label: 'Debtor name', required: true },
      { name: 'amount', label: 'Total amount owed', type: 'number', required: true }, { name: 'schedule', label: 'Payment schedule', type: 'select', options: ['weekly', 'monthly', 'custom'] },
      { name: 'installment', label: 'Installment amount', type: 'number' }, { name: 'start', label: 'Start date', type: 'date' }, { name: 'end', label: 'End date', type: 'date' },
      { name: 'lateFee', label: 'Late fee' }, { name: 'method', label: 'Payment method' }, { name: 'jurisdiction', label: 'Governing law', required: true },
    ],
    initial: { schedule: 'monthly' },
    required: ['creditor', 'debtor', 'amount', 'jurisdiction'],
    render: v => documentText('Payment Agreement', [
      ['Payment Obligation', `${asText(v.debtor, '[Debtor]')} agrees to pay ${money(v.amount)} to ${asText(v.creditor, '[Creditor]')}.`],
      ['Schedule', `Payments will be made ${asText(v.schedule)} in installments of ${money(v.installment)} from ${formatDate(asText(v.start))} to ${formatDate(asText(v.end))}.`],
      ['Late Fees', asText(v.lateFee)], ['Payment Method', asText(v.method)], ['Default Terms', 'Failure to make payments may constitute default and may allow the creditor to pursue available remedies.'],
      ['Governing Law', commonClauses.governingLaw(asText(v.jurisdiction))],
    ], signatureBlock(`${asText(v.creditor)}, ${asText(v.debtor)}`)),
  }),
  loan: config({
    title: 'Loan Agreement Generator',
    subtitle: 'Generate a simple loan agreement template with amount, interest, repayment, collateral, default, and signatures.',
    storageKey: 'legal-loan-agreement-draft',
    disclaimer: 'strong',
    fields: [
      { name: 'lender', label: 'Lender name', required: true }, { name: 'borrower', label: 'Borrower name', required: true },
      { name: 'amount', label: 'Loan amount', type: 'number', required: true }, { name: 'interest', label: 'Interest rate' }, { name: 'schedule', label: 'Repayment schedule' },
      { name: 'start', label: 'Start date', type: 'date' }, { name: 'maturity', label: 'Maturity date', type: 'date' }, { name: 'collateral', label: 'Collateral optional' },
      { name: 'late', label: 'Late payment terms' }, { name: 'jurisdiction', label: 'Governing law', required: true },
    ],
    initial: {},
    required: ['lender', 'borrower', 'amount', 'jurisdiction'],
    render: v => documentText('Loan Agreement', [
      ['Loan Terms', `${asText(v.lender, '[Lender]')} lends ${money(v.amount)} to ${asText(v.borrower, '[Borrower]')}.`],
      ['Interest', asText(v.interest, '[Interest rate]')], ['Repayment Schedule', asText(v.schedule, '[Repayment schedule]')],
      ['Dates', `Start date: ${formatDate(asText(v.start))}. Maturity date: ${formatDate(asText(v.maturity))}.`],
      ['Default and Late Payment', asText(v.late, 'Late or missed payments may constitute default under this agreement.')],
      ['Collateral', asText(v.collateral, 'No collateral stated unless added by the parties.')], ['Governing Law', commonClauses.governingLaw(asText(v.jurisdiction))],
    ], signatureBlock(`${asText(v.lender)}, ${asText(v.borrower)}`, true)),
  }),
};

const noticeConfigs = {
  demand: config({
    title: 'Demand Letter Generator',
    subtitle: 'Generate a demand letter for payment or service issues with facts, demand, deadline, and next-step warning.',
    disclaimer: 'strong',
    fields: [
      { name: 'sender', label: 'Sender name', required: true }, { name: 'recipient', label: 'Recipient name', required: true },
      { name: 'amountIssue', label: 'Amount owed or issue', required: true }, { name: 'reason', label: 'Reason for demand', type: 'textarea', required: true },
      { name: 'dueDate', label: 'Due date for response/payment', type: 'date' }, { name: 'details', label: 'Supporting details', type: 'textarea' },
      { name: 'contact', label: 'Contact information', required: true }, { name: 'tone', label: 'Tone', type: 'select', options: ['formal', 'firm', 'polite'] },
    ],
    initial: { tone: 'formal' },
    required: ['sender', 'recipient', 'amountIssue', 'reason', 'contact'],
    render: v => documentText('Demand Letter', [
      ['To', asText(v.recipient)], ['From', asText(v.sender)], ['Facts', asText(v.details, asText(v.reason))],
      ['Demand', `${asText(v.sender)} demands resolution of: ${asText(v.amountIssue)}. Reason: ${asText(v.reason)}.`],
      ['Deadline', `Please respond or make payment by ${formatDate(asText(v.dueDate))}.`],
      ['Next Steps Warning', asText(v.tone) === 'firm' ? 'If this matter is not resolved, the sender may consider available legal remedies.' : 'If unresolved, the sender may evaluate appropriate next steps.'],
      ['Contact', asText(v.contact)],
    ]),
  }),
  cease: config({
    title: 'Cease and Desist Letter Generator',
    subtitle: 'Create a cease and desist letter template for unauthorized use, infringement, harassment, defamation, or breach issues.',
    disclaimer: 'very',
    fields: [
      { name: 'sender', label: 'Sender name', required: true }, { name: 'recipient', label: 'Recipient name', required: true },
      { name: 'issueType', label: 'Issue type', type: 'select', options: ['copyright infringement', 'trademark misuse', 'harassment', 'defamation', 'unauthorized use', 'breach of agreement'] },
      { name: 'description', label: 'Description of issue', type: 'textarea', required: true }, { name: 'action', label: 'Requested action', type: 'textarea', required: true },
      { name: 'deadline', label: 'Deadline', type: 'date' }, { name: 'contact', label: 'Contact info', required: true },
    ],
    initial: { issueType: 'unauthorized use' },
    required: ['sender', 'recipient', 'description', 'action', 'contact'],
    render: v => documentText('Cease and Desist Letter', [
      ['To', asText(v.recipient)], ['From', asText(v.sender)], ['Issue', `This letter concerns ${asText(v.issueType)}. Details: ${asText(v.description)}.`],
      ['Required Action', asText(v.action)], ['Deadline', `Please comply or respond by ${formatDate(asText(v.deadline))}.`],
      ['Rights Reservation', 'The sender reserves all rights and remedies available under applicable law. This template should be reviewed by a lawyer before sending.'],
      ['Contact', asText(v.contact)],
    ]),
  }),
  authorization: config({
    title: 'Authorization Letter Generator',
    subtitle: 'Generate an authorization letter for a person to perform a task or collect documents on your behalf.',
    disclaimer: 'standard',
    fields: [
      { name: 'authorizer', label: 'Authorizer name', required: true }, { name: 'authorized', label: 'Authorized person name', required: true },
      { name: 'purpose', label: 'Purpose of authorization', required: true }, { name: 'details', label: 'Document/task details', type: 'textarea' },
      { name: 'from', label: 'Valid from date', type: 'date' }, { name: 'until', label: 'Valid until date', type: 'date' },
      { name: 'idProof', label: 'ID proof details optional' }, { name: 'contact', label: 'Contact info' },
    ],
    initial: {},
    required: ['authorizer', 'authorized', 'purpose'],
    render: v => documentText('Authorization Letter', [
      ['Authorization', `${asText(v.authorizer, '[Authorizer]')} authorizes ${asText(v.authorized, '[Authorized Person]')} to ${asText(v.purpose, '[Purpose]')}.`],
      ['Details', asText(v.details)], ['Validity', `Valid from ${formatDate(asText(v.from))} until ${formatDate(asText(v.until))}.`],
      ['Identification', asText(v.idProof, 'ID proof details may be attached if required.')], ['Contact', asText(v.contact)],
    ], signatureBlock(asText(v.authorizer))),
  }),
  consent: config({
    title: 'Consent Letter Generator',
    subtitle: 'Create a consent letter for child travel, school activity, medical consent, event participation, data/photo consent, or general permission.',
    disclaimer: 'standard',
    fields: [
      { name: 'consenter', label: 'Consenter name', required: true }, { name: 'receiver', label: 'Person receiving consent', required: true },
      { name: 'purpose', label: 'Consent purpose', type: 'select', options: ['child travel', 'school activity', 'medical consent', 'event participation', 'data/photo consent', 'general permission'] },
      { name: 'details', label: 'Details', type: 'textarea', required: true }, { name: 'validity', label: 'Validity dates' }, { name: 'contact', label: 'Contact information' },
    ],
    initial: { purpose: 'general permission' },
    required: ['consenter', 'receiver', 'details'],
    render: v => documentText('Consent Letter', [
      ['Consent', `${asText(v.consenter, '[Consenter]')} gives consent to ${asText(v.receiver, '[Receiver]')} for ${asText(v.purpose, '[Purpose]')}.`],
      ['Details and Conditions', asText(v.details)], ['Validity', asText(v.validity)], ['Contact', asText(v.contact)],
    ], signatureBlock(asText(v.consenter))),
  }),
  affidavit: config({
    title: 'Affidavit Template Generator',
    subtitle: 'Create a basic affidavit format with deponent details, statement of facts, verification, and optional notary/witness section.',
    disclaimer: 'very',
    fields: [
      { name: 'deponent', label: 'Deponent name', required: true }, { name: 'address', label: 'Address', type: 'textarea', required: true },
      { name: 'facts', label: 'Statement/facts', type: 'textarea', required: true }, { name: 'purpose', label: 'Purpose of affidavit', required: true },
      { name: 'date', label: 'Date', type: 'date' }, { name: 'place', label: 'Place', required: true }, { name: 'notary', label: 'Notary/witness section', type: 'select', options: ['yes', 'no'] },
    ],
    initial: { notary: 'yes' },
    required: ['deponent', 'address', 'facts', 'purpose', 'place'],
    render: v => documentText('Affidavit Template', [
      ['Deponent', `${asText(v.deponent, '[Name]')}, residing at ${asText(v.address, '[Address]')}, states as follows.`],
      ['Purpose', asText(v.purpose)], ['Statement of Facts', asText(v.facts)],
      ['Verification', `I verify that the above statements are true to the best of my knowledge and belief. Place: ${asText(v.place)}. Date: ${formatDate(asText(v.date))}.`],
      ['Notary/Witness', asText(v.notary) === 'yes' ? 'Notary/witness section should be completed according to local requirements.' : 'No notary/witness section selected.'],
    ], signatureBlock(asText(v.deponent), asText(v.notary) === 'yes')),
  }),
  legalNotice: config({
    title: 'Legal Notice Generator',
    subtitle: 'Generate a legal notice draft for payment, property, contract, service, employment, or general disputes.',
    disclaimer: 'very',
    fields: [
      { name: 'sender', label: 'Sender name', required: true }, { name: 'recipient', label: 'Recipient name', required: true },
      { name: 'issueType', label: 'Issue type', type: 'select', options: ['payment dispute', 'property dispute', 'contract breach', 'service dispute', 'employment dispute', 'general dispute'] },
      { name: 'facts', label: 'Facts of matter', type: 'textarea', required: true }, { name: 'demand', label: 'Demand/request', type: 'textarea', required: true },
      { name: 'deadline', label: 'Deadline', type: 'date' }, { name: 'contact', label: 'Contact info', required: true }, { name: 'jurisdiction', label: 'City/state/country', required: true },
    ],
    initial: { issueType: 'general dispute' },
    required: ['sender', 'recipient', 'facts', 'demand', 'contact', 'jurisdiction'],
    render: v => documentText('Legal Notice Draft', [
      ['Parties', `Sender: ${asText(v.sender)}. Recipient: ${asText(v.recipient)}.`],
      ['Issue Type', asText(v.issueType)], ['Facts of Matter', asText(v.facts)],
      ['Demand/Request', asText(v.demand)], ['Deadline', `Please respond by ${formatDate(asText(v.deadline))}.`],
      ['Reservation of Rights', 'The sender reserves the right to pursue remedies available under applicable law. This draft must be reviewed by a lawyer before sending.'],
      ['Jurisdiction and Contact', `${asText(v.jurisdiction)}. Contact: ${asText(v.contact)}.`],
    ]),
  }),
  poa: config({
    title: 'Power of Attorney Checklist',
    subtitle: 'Prepare a Power of Attorney checklist. This is not a final POA document and should be reviewed by a lawyer or notary.',
    disclaimer: 'very',
    fields: [
      { name: 'principal', label: 'Principal name', required: true }, { name: 'agent', label: 'Agent/attorney name', required: true },
      { name: 'purpose', label: 'Purpose', type: 'select', options: ['property', 'banking', 'business', 'medical', 'travel', 'general'] },
      { name: 'powers', label: 'Powers to include', type: 'textarea', required: true }, { name: 'duration', label: 'Duration' },
      { name: 'revocation', label: 'Revocation conditions' }, { name: 'notary', label: 'Witness/notary requirement', type: 'select', options: ['yes', 'no'] }, { name: 'jurisdiction', label: 'Country/state', required: true },
    ],
    initial: { purpose: 'general', notary: 'yes' },
    required: ['principal', 'agent', 'powers', 'jurisdiction'],
    render: v => documentText('Power of Attorney Preparation Checklist', [
      ['Required Details', `Principal: ${asText(v.principal)}. Agent/Attorney: ${asText(v.agent)}. Jurisdiction: ${asText(v.jurisdiction)}.`],
      ['Purpose', asText(v.purpose)], ['Powers Summary', asText(v.powers)], ['Duration', asText(v.duration)],
      ['Revocation Conditions', asText(v.revocation)], ['Documents to Prepare', 'Identity proof, address proof, property/business/medical details if applicable, witnesses, notarization/registration requirements, and lawyer-reviewed POA draft.'],
      ['Legal Review Reminder', asText(v.notary) === 'yes' ? 'Confirm witness, notary, stamp, and registration requirements locally.' : 'Even without selected notary requirement, local law may require formal execution.'],
    ]),
  }),
};

const policyMore = {
  ...configs,
  ...agreementFields,
  ...simpleConfigs,
  ...employmentConfigs,
  ...financeLetterConfigs,
  ...noticeConfigs,
};

export const PrivacyPolicyGenerator = () => <LegalTool config={policyMore.privacy} />;
export const TermsAndConditionsGenerator = () => <LegalTool config={policyMore.terms} />;
export const RefundPolicyGenerator = () => <LegalTool config={policyMore.refund} />;
export const DisclaimerGenerator = () => <LegalTool config={policyMore.disclaimer} />;
export const CookiePolicyGenerator = () => <LegalTool config={policyMore.cookie} />;
export const ShippingPolicyGenerator = () => <LegalTool config={policyMore.shipping} />;
export const ReturnPolicyGenerator = () => <LegalTool config={policyMore.returnPolicy} />;
export const RentAgreementGenerator = () => <LegalTool config={policyMore.rent} />;
export const LeaseAgreementGenerator = () => <LegalTool config={policyMore.lease} />;
export const NDAGenerator = () => <LegalTool config={policyMore.nda} />;
export const FreelanceContractGenerator = () => <LegalTool config={policyMore.freelance} />;
export const ServiceAgreementGenerator = () => <LegalTool config={policyMore.service} />;
export const BusinessAgreementGenerator = () => <LegalTool config={policyMore.business} />;
export const PartnershipAgreementGenerator = () => <LegalTool config={policyMore.partnership} />;
export const CoFounderAgreementGenerator = () => <LegalTool config={policyMore.cofounder} />;
export const EmploymentContractGenerator = () => <LegalTool config={policyMore.employment} />;
export const OfferLetterGenerator = () => <LegalTool config={policyMore.offer} />;
export const ExperienceLetterGenerator = () => <LegalTool config={policyMore.experience} />;
export const RelievingLetterGenerator = () => <LegalTool config={policyMore.relieving} />;
export const ResignationAcceptanceLetterGenerator = () => <LegalTool config={policyMore.resignationAcceptance} />;
export const InvoiceTermsGenerator = () => <LegalTool config={policyMore.invoiceTerms} />;
export const PaymentAgreementGenerator = () => <LegalTool config={policyMore.paymentAgreement} />;
export const LoanAgreementGenerator = () => <LegalTool config={policyMore.loan} />;
export const DemandLetterGenerator = () => <LegalTool config={policyMore.demand} />;
export const CeaseAndDesistLetterGenerator = () => <LegalTool config={policyMore.cease} />;
export const AuthorizationLetterGenerator = () => <LegalTool config={policyMore.authorization} />;
export const ConsentLetterGenerator = () => <LegalTool config={policyMore.consent} />;
export const AffidavitTemplateGenerator = () => <LegalTool config={policyMore.affidavit} />;
export const LegalNoticeGenerator = () => <LegalTool config={policyMore.legalNotice} />;
export const PowerOfAttorneyChecklist = () => <LegalTool config={policyMore.poa} />;
