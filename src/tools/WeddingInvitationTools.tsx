import { useEffect, useMemo, useState } from 'react';
import { Copy, Download, Heart, Printer, RotateCcw, Save, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { currentStoredCurrency, formatStoredMoney } from '../utils/currency/localizedMoney';
import {
  cardSizes,
  colorPalettes,
  menuData,
  moneySymbol,
  packingItems,
  photoShotList,
  planningChecklist,
  safeReadStorage,
  safeWriteStorage,
  slugify,
  splitList,
  toNumber,
  venueChecklist,
  weddingCurrencies,
  weddingDisclaimer,
  weddingEvents,
} from '../data/weddingData';

type FieldType = 'text' | 'email' | 'url' | 'number' | 'date' | 'time' | 'textarea' | 'select';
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
  render: (values: Values) => string;
  csv?: (values: Values) => string;
  html?: (values: Values, output: string) => string;
};

const currencyCodes = weddingCurrencies.map(item => item.code);
const currencyField: Field = { name: 'currency', label: 'Currency', type: 'select', options: currencyCodes };
const t = (value?: string, fallback = '') => (value || '').trim() || fallback;
const n = (value?: string | number, fallback = 0) => toNumber(value, fallback);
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
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>body{font-family:Georgia,serif;max-width:920px;margin:32px auto;padding:0 24px;line-height:1.7;color:#3f1f2f;background:#fffafc}pre{white-space:pre-wrap;font-family:inherit}.card{border:1px solid #f3c6d8;border-radius:20px;padding:28px;background:#fff}</style></head><body><h1>${escapeHtml(title)}</h1><div class="card"><pre>${escapeHtml(output)}</pre></div></body></html>`;
}

function csvFromRows(tableRows: string[][]) {
  return tableRows.map(row => row.map(cell => `"${String(cell || '').replace(/"/g, '""')}"`).join(',')).join('\n');
}

function WeddingTool({ config }: { config: ToolConfig }) {
  const { currency, darkMode } = useApp();
  const initialValues = config.initial.currency ? { ...config.initial, currency } : config.initial;
  const [values, setValues] = useState<Values>(() => config.storageKey ? safeReadStorage(config.storageKey, initialValues) : initialValues);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!config.title.includes('Countdown')) return undefined;
    const timer = window.setInterval(() => setTick(current => current + 1), 1000);
    return () => window.clearInterval(timer);
  }, [config.title]);
  const output = useMemo(() => config.render(values), [config, values, tick]);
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
      if (field.type === 'url' && value && !/^https?:\/\/.+\..+/i.test(value)) next.push('Please enter a valid invitation URL.');
      if (field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) next.push('Please enter a valid email address.');
      if (field.type === 'number' && value && Number(value) < 0) next.push(`${field.label} cannot be negative.`);
    });
    if ((values.bride !== undefined || values.groom !== undefined) && (!t(values.bride) || !t(values.groom))) next.push('Please enter bride and groom names.');
    return next;
  }, [config.fields, config.required, values]);

  const update = (name: string, value: string) => setValues(current => ({ ...current, [name]: value }));
  const save = () => {
    if (!config.storageKey) return;
    setMessage(safeWriteStorage(config.storageKey, values) ? 'Draft saved in this browser only.' : 'Could not save in this browser.');
  };
  const clear = () => {
    if (config.storageKey) localStorage.removeItem(config.storageKey);
    setValues(initialValues);
    setMessage('Saved draft cleared.');
  };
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
  const lineField = config.fields.find(field => ['events', 'guests', 'vendors', 'gifts', 'items', 'parties', 'groups'].includes(field.name));

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-6">
        <div className={`mb-2 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold uppercase ${darkMode ? 'bg-rose-500/20 text-rose-200' : 'bg-rose-50 text-rose-700'}`}>
          <Heart className="h-4 w-4" /> Wedding & Invitation Tools
        </div>
        <h1 className={`text-3xl font-extrabold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{config.title}</h1>
        <p className={`mt-2 max-w-3xl text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{config.subtitle}</p>
        <p className={`mt-3 rounded-2xl border p-3 text-sm ${darkMode ? 'border-amber-500/30 bg-amber-500/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>{config.note || weddingDisclaimer}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.9fr)]">
        <section className={`rounded-2xl border p-4 sm:p-5 ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-rose-100 bg-white'}`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Wedding details</h2>
            {config.storageKey && <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Saved in this browser only.</span>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {config.fields.map(field => (
              <label key={field.name} className={field.type === 'textarea' ? 'sm:col-span-2' : ''}>
                <span className={`mb-1 block text-sm font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{field.label}{field.required ? ' *' : ''}</span>
                {field.type === 'textarea' ? (
                  <textarea value={values[field.name] || ''} onChange={event => update(field.name, event.target.value)} placeholder={field.placeholder} className={`min-h-[96px] w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-rose-500 ${darkMode ? 'border-gray-700 bg-gray-900 text-white' : 'border-rose-200 bg-white text-gray-900'}`} />
                ) : field.type === 'select' ? (
                  <select value={values[field.name] || ''} onChange={event => update(field.name, event.target.value)} className={`w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-rose-500 ${darkMode ? 'border-gray-700 bg-gray-900 text-white' : 'border-rose-200 bg-white text-gray-900'}`}>
                    {(field.options || []).map(option => <option key={option} value={option}>{option}</option>)}
                  </select>
                ) : (
                  <input type={field.type || 'text'} value={values[field.name] || ''} onChange={event => update(field.name, event.target.value)} placeholder={field.placeholder} className={`w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-rose-500 ${darkMode ? 'border-gray-700 bg-gray-900 text-white' : 'border-rose-200 bg-white text-gray-900'}`} />
                )}
              </label>
            ))}
          </div>
          {lineField && (
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => update(lineField.name, `${values[lineField.name] ? `${values[lineField.name]}\n` : ''}Sample | Detail | 1 | 0 | note`)} className="rounded-xl bg-rose-600 px-3 py-2 text-sm font-bold text-white">Add row</button>
              <button type="button" onClick={() => update(lineField.name, (values[lineField.name] || '').split('\n').slice(0, -1).join('\n'))} className={`rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200' : 'bg-rose-50 text-rose-700'}`}>Remove last row</button>
            </div>
          )}
          {errors.length > 0 && (
            <div className={`mt-4 rounded-xl border p-3 text-sm ${darkMode ? 'border-red-500/30 bg-red-500/10 text-red-100' : 'border-red-200 bg-red-50 text-red-700'}`}>
              {errors.slice(0, 4).map(error => <div key={error}>{error}</div>)}
            </div>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            {config.storageKey && (
              <>
                <button type="button" onClick={save} className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-bold text-white hover:bg-rose-700"><Save className="h-4 w-4" />Save draft</button>
                <button type="button" onClick={clear} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-rose-50 text-rose-700 hover:bg-rose-100'}`}><Trash2 className="h-4 w-4" />Clear saved</button>
              </>
            )}
            <button type="button" onClick={() => { setValues(initialValues); setMessage('Form reset.'); }} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><RotateCcw className="h-4 w-4" />Reset</button>
          </div>
        </section>

        <aside className={`rounded-2xl border p-4 sm:p-5 lg:sticky lg:top-24 lg:self-start ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-rose-100 bg-white'}`}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Elegant preview</h2>
            <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{edited.length} chars</span>
          </div>
          <textarea aria-label={`${config.title} editable result`} value={edited} onChange={event => setEdited(event.target.value)} className={`min-h-[420px] w-full rounded-2xl border p-4 text-sm leading-6 outline-none focus:ring-2 focus:ring-rose-500 ${darkMode ? 'border-gray-700 bg-gray-950 text-gray-100' : 'border-rose-100 bg-rose-50/60 text-gray-800'}`} />
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" onClick={copy} className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-3 py-2 text-sm font-bold text-white hover:bg-rose-700"><Copy className="h-4 w-4" />Copy</button>
            <button type="button" onClick={() => downloadFile(`${slugify(config.title)}.txt`, edited, 'text/plain')} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-rose-50 text-rose-700 hover:bg-rose-100'}`}><Download className="h-4 w-4" />TXT</button>
            {config.csv ? (
              <button type="button" onClick={() => downloadFile(`${slugify(config.title)}.csv`, config.csv?.(values) || '', 'text/csv')} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-rose-50 text-rose-700 hover:bg-rose-100'}`}><Download className="h-4 w-4" />CSV</button>
            ) : (
              <button type="button" onClick={() => downloadFile(`${slugify(config.title)}.html`, config.html ? config.html(values, edited) : asHtml(config.title, edited), 'text/html')} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-rose-50 text-rose-700 hover:bg-rose-100'}`}><Download className="h-4 w-4" />HTML</button>
            )}
            <button type="button" onClick={print} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-rose-50 text-rose-700 hover:bg-rose-100'}`}><Printer className="h-4 w-4" />Print</button>
          </div>
          {message && <p className={`mt-3 text-sm ${darkMode ? 'text-rose-200' : 'text-rose-700'}`}>{message}</p>}
        </aside>
      </div>
      <InfoSections />
    </div>
  );
}

function InfoSections() {
  const { darkMode } = useApp();
  const cards = [
    ['How to use', ['Enter wedding, guest, event, budget, or message details.', 'Review the live preview and edit the final text.', 'Copy, download, export, print, or save supported drafts locally.']],
    ['Logic used', ['Uses local templates, formulas, and checklist datasets.', 'No RSVP cloud saving, message sending, QR tracking, or image generation is claimed.', 'Backend/API integration can be added later for live workflows.']],
    ['Wedding tips', ['Keep one source of truth for guests, vendors, and events.', 'Share venue links and RSVP instructions clearly.', 'Export CSV backups before clearing browser data.']],
  ];
  return (
    <div className="mt-8 grid gap-4 md:grid-cols-3">
      {cards.map(([title, items]) => (
        <div key={title as string} className={`rounded-2xl border p-5 ${darkMode ? 'border-gray-700 bg-gray-800 text-gray-300' : 'border-rose-100 bg-white text-gray-700'}`}>
          <h2 className={`mb-3 text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{title as string}</h2>
          <ul className="space-y-2 text-sm">{(items as string[]).map(item => <li key={item} className="flex gap-2"><span className="text-rose-500">-</span><span>{item}</span></li>)}</ul>
        </div>
      ))}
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

const couple = (v: Values) => [t(v.bride), t(v.groom)].filter(Boolean).join(' & ') || t(v.couple, 'The Couple');
const eventFields: Field[] = [{ name: 'events', label: 'Rows (event | date | time | venue | note)', type: 'textarea' }];

const inviteConfigs: Record<string, ToolConfig> = {
  invitation: make('Wedding Invitation Text Generator', 'Generate wedding invitation wording in formal, royal, modern, traditional, Hindi-English, Gujarati-English, and short styles.', [
    { name: 'bride', label: 'Bride name', required: true },
    { name: 'groom', label: 'Groom name', required: true },
    { name: 'families', label: 'Family names optional' },
    { name: 'date', label: 'Wedding date', type: 'date', required: true },
    { name: 'time', label: 'Wedding time', type: 'time' },
    { name: 'venue', label: 'Venue name' },
    { name: 'address', label: 'Venue address', type: 'textarea' },
    { name: 'city', label: 'City/state' },
    { name: 'host', label: 'Host line', type: 'select', options: ['with parents', 'couple inviting', 'family inviting', 'simple'] },
    { name: 'style', label: 'Language style', type: 'select', options: ['English', 'Hindi-English', 'Gujarati-English', 'formal', 'royal', 'modern', 'traditional', 'short'] },
    { name: 'event', label: 'Event type', type: 'select', options: ['wedding', 'engagement', 'reception', 'mehndi', 'sangeet', 'mandap', 'haldi', 'all functions'] },
    { name: 'rsvp', label: 'RSVP contact optional' },
  ], { host: 'with parents', style: 'English', event: 'wedding' }, ['bride', 'groom', 'date'], v => `Invitation headline:\nTogether with their families, ${couple(v)} invite you to celebrate their ${t(v.event, 'wedding')}.\n\nMain invitation text:\n${t(v.families, 'Our families')} request the pleasure of your presence as ${couple(v)} begin a beautiful new journey together.\n\nEvent details:\nDate: ${t(v.date)}\nTime: ${t(v.time, 'To be announced')}\nVenue: ${t(v.venue, 'Venue to be announced')}\nAddress: ${t(v.address)}\nCity/State: ${t(v.city)}\n\nRSVP line:\nKindly RSVP ${t(v.rsvp, 'with the family')}.\n\nShort WhatsApp version:\nYou are warmly invited to the ${t(v.event)} of ${couple(v)} on ${t(v.date)} at ${t(v.venue, 'our venue')}. Your blessings mean a lot.\n\nFormal card version:\nWith joyful hearts, ${t(v.families, 'the families')} cordially invite you to grace the auspicious occasion of ${couple(v)}.`, { html: (_, output) => asHtml('Wedding Invitation', output) }),
  saveDate: make('Save the Date Message Generator', 'Generate save-the-date messages for WhatsApp, Instagram, cards, email, or SMS.', [
    { name: 'couple', label: 'Couple names', required: true },
    { name: 'date', label: 'Wedding date', type: 'date', required: true },
    { name: 'location', label: 'Location/city' },
    { name: 'note', label: 'Short note' },
    { name: 'style', label: 'Style', type: 'select', options: ['romantic', 'modern', 'traditional', 'funny', 'royal', 'simple'] },
    { name: 'platform', label: 'Platform', type: 'select', options: ['WhatsApp', 'Instagram', 'card', 'email', 'SMS'] },
  ], { style: 'romantic', platform: 'WhatsApp' }, ['couple', 'date'], v => `Short save-the-date message:\nSave the date for ${t(v.couple)} - ${t(v.date)} in ${t(v.location, 'our city')}.\n\nSocial media caption:\nA beautiful beginning is on the calendar. ${t(v.couple)} are getting married on ${t(v.date)}. ${t(v.note)}\n\nWhatsApp message:\nPlease save the date: ${t(v.date)} for ${t(v.couple)}. Formal invitation coming soon.\n\nFormal version:\nWith blessings and joy, we request you to reserve ${t(v.date)} for the wedding celebration of ${t(v.couple)}.\n\nCTA line: Mark your calendar and join the celebration.`),
  card: make('Wedding Card Content Generator', 'Generate complete wedding card content with event schedule, RSVP, blessing, and closing note.', [
    { name: 'couple', label: 'Couple names', required: true },
    { name: 'families', label: 'Parents/family names' },
    { name: 'dateTime', label: 'Wedding date/time' },
    { name: 'venue', label: 'Venue' },
    ...eventFields,
    { name: 'welcome', label: 'Welcome line' },
    { name: 'blessing', label: 'Blessing line' },
    { name: 'rsvp', label: 'RSVP details' },
    { name: 'dress', label: 'Dress code optional' },
    { name: 'gift', label: 'Gift note optional' },
    { name: 'style', label: 'Style', type: 'select', options: ['royal', 'elegant', 'floral', 'traditional Indian', 'modern minimal', 'Gujarati', 'Hindi-English'] },
  ], { style: 'elegant', events: 'Wedding | 2026-12-01 | 7:00 PM | Main Hall | Blessings requested' }, ['couple'], v => {
    const schedule = rows(v.events).map(row => `- ${row[0]}: ${row[1]} at ${row[2]} | ${row[3]} ${row[4] ? `(${row[4]})` : ''}`).join('\n');
    return `Opening blessing:\n${t(v.blessing, 'With the blessings of our elders and the love of our families')}\n\nCouple names:\n${t(v.couple)}\n\nInvitation wording:\n${t(v.welcome, 'We joyfully invite you to celebrate this special occasion with us.')}\n\nEvent schedule:\n${schedule || 'Add event rows to build the schedule.'}\n\nVenue details:\n${t(v.venue)}\n${t(v.dateTime)}\n\nRSVP:\n${t(v.rsvp)}\nDress code: ${t(v.dress, 'Optional')}\nGift note: ${t(v.gift, 'Your blessings are the greatest gift.')}\n\nClosing note:\nWe look forward to celebrating with you.`;
  }, { storageKey: 'wedding-card-content-draft' }),
  website: make('Wedding Website Content Generator', 'Generate wedding website content sections.', [
    { name: 'couple', label: 'Couple names', required: true },
    { name: 'date', label: 'Wedding date', type: 'date' },
    { name: 'tagline', label: 'Tagline' },
    { name: 'story', label: 'Our story', type: 'textarea' },
    { name: 'intro', label: 'Bride/groom intro', type: 'textarea' },
    { name: 'events', label: 'Event details', type: 'textarea' },
    { name: 'venue', label: 'Venue address', type: 'textarea' },
    { name: 'rsvp', label: 'RSVP contact' },
    { name: 'gallery', label: 'Gallery note' },
    { name: 'family', label: 'Blessing/family note' },
    { name: 'theme', label: 'Theme', type: 'select', options: ['romantic', 'luxury', 'Indian', 'floral', 'modern', 'royal', 'minimal'] },
  ], { theme: 'romantic' }, ['couple'], v => `Hero text:\n${t(v.tagline, 'Two hearts, one beautiful beginning')} - ${t(v.couple)}\n\nCouple intro:\n${t(v.intro, `${t(v.couple)} invite you to join their wedding celebration.`)}\n\nOur story:\n${t(v.story, 'Add your love story here.')}\n\nEvent section copy:\n${t(v.events, 'Explore the wedding events and timings.')}\n\nCountdown section text:\nCounting down to ${t(v.date, 'the big day')}.\n\nVenue section text:\nJoin us at ${t(v.venue, 'our venue')}.\n\nRSVP section text:\nPlease RSVP using ${t(v.rsvp, 'the contact shared by the family')}.\n\nGallery section text:\n${t(v.gallery, 'A few moments from our journey together.')}\n\nFooter message:\n${t(v.family, 'With love and blessings from our families.')}`),
  rsvp: make('RSVP Form Generator', 'Generate RSVP form fields, HTML snippet, database fields, and backend integration notes.', [
    { name: 'event', label: 'Couple/event name', required: true },
    { name: 'events', label: 'Events to RSVP', type: 'textarea', placeholder: weddingEvents.join(', ') },
    { name: 'fields', label: 'Required fields', type: 'textarea', placeholder: 'guest name, phone, email, number of guests, attending yes/no, meal preference, message/blessing' },
    { name: 'style', label: 'Style', type: 'select', options: ['simple', 'premium', 'Indian wedding', 'minimal'] },
  ], { style: 'premium', fields: 'guest name\nphone\nemail\nnumber of guests\nattending yes/no\nmeal preference\nmessage/blessing' }, ['event'], v => {
    const fields = splitList(v.fields);
    const inputs = fields.map(field => `<label>${escapeHtml(field)}<input name="${slugify(field)}" /></label>`).join('\n');
    return `Form field list:\n${fields.map(field => `- ${field}`).join('\n')}\n\nHTML form preview/snippet:\n<form data-event="${escapeHtml(t(v.event))}">\n${inputs}\n<button type="submit">Send RSVP</button>\n</form>\n\nSuggested database fields:\nid, event_name, guest_name, phone, email, guest_count, attending, meal_preference, message, submitted_at\n\nBackend integration notes:\nForm submissions need backend/database integration. This local tool only generates the structure.`;
  }, { note: 'RSVP response saving requires backend/database integration. This tool generates local form structure only.' }),
};

const trackerConfigs: Record<string, ToolConfig> = {
  guests: make('Wedding Guest List Manager', 'Manage guest rows locally with RSVP status, headcount, search-ready CSV, and browser saving.', [
    { name: 'guests', label: 'Guests (name | group | phone | email | side | status | count | notes)', type: 'textarea', required: true },
  ], { guests: 'Asha Patel | Family | 9999999999 | asha@example.com | bride side | confirmed | 2 | vegetarian' }, ['guests'], v => {
    const data = rows(v.guests);
    const total = data.length;
    const confirmed = data.filter(row => row[5] === 'confirmed').length;
    const declined = data.filter(row => row[5] === 'declined').length;
    const headcount = data.reduce((sum, row) => sum + n(row[6], 1), 0);
    return `Guest list dashboard\nTotal guest entries: ${total}\nConfirmed: ${confirmed}\nPending: ${data.filter(row => !['confirmed', 'declined'].includes(row[5])).length}\nDeclined: ${declined}\nTotal headcount: ${headcount}\n\nGuests:\n${data.map(row => `- ${row[0]} (${row[4]}): ${row[5]} - ${row[6] || 1} guests`).join('\n')}\n\nSaved in this browser only. Edit rows directly, add rows, remove rows, or export CSV.`;
  }, { storageKey: 'wedding-guest-list', csv: v => csvFromRows([['Name', 'Group', 'Phone', 'Email', 'Side', 'Status', 'Count', 'Notes'], ...rows(v.guests)]) }),
  budget: make('Wedding Budget Calculator', 'Calculate total wedding budget and category percentage breakdown.', [
    { name: 'venue', label: 'Venue', type: 'number' },
    { name: 'catering', label: 'Catering', type: 'number' },
    { name: 'decoration', label: 'Decoration', type: 'number' },
    { name: 'photo', label: 'Photography/videography', type: 'number' },
    { name: 'outfits', label: 'Clothes/outfits', type: 'number' },
    { name: 'makeup', label: 'Makeup', type: 'number' },
    { name: 'invites', label: 'Invitations', type: 'number' },
    { name: 'music', label: 'Music/DJ', type: 'number' },
    { name: 'gifts', label: 'Gifts', type: 'number' },
    { name: 'travel', label: 'Travel', type: 'number' },
    { name: 'hotel', label: 'Hotel/stay', type: 'number' },
    { name: 'ritual', label: 'Priest/ritual', type: 'number' },
    { name: 'planner', label: 'Event planner', type: 'number' },
    { name: 'misc', label: 'Miscellaneous', type: 'number' },
    { name: 'items', label: 'Custom categories (name | amount)', type: 'textarea' },
    currencyField,
  ], { currency: 'INR' }, [], v => {
    const base: Array<[string, number]> = [['Venue', n(v.venue)], ['Catering', n(v.catering)], ['Decoration', n(v.decoration)], ['Photography', n(v.photo)], ['Outfits', n(v.outfits)], ['Makeup', n(v.makeup)], ['Invitations', n(v.invites)], ['Music/DJ', n(v.music)], ['Gifts', n(v.gifts)], ['Travel', n(v.travel)], ['Hotel/stay', n(v.hotel)], ['Priest/ritual', n(v.ritual)], ['Planner', n(v.planner)], ['Misc', n(v.misc)], ...rows(v.items).map(row => [row[0], n(row[1])] as [string, number])];
    const total = base.reduce((sum, item) => sum + item[1], 0);
    return `Total wedding budget: ${fmt(total, v.currency)}\n\nCategory breakdown:\n${base.filter(item => item[1] > 0).map(item => `- ${item[0]}: ${fmt(item[1], v.currency)} (${total ? (item[1] / total * 100).toFixed(2) : '0.00'}%)`).join('\n') || 'Add budget amounts to see the breakdown.'}`;
  }, { storageKey: 'wedding-budget-draft', csv: v => csvFromRows([['Category', 'Amount'], ...Object.entries(v).filter(([key]) => !['currency', 'items'].includes(key)).map(([key, value]) => [key, value]), ...rows(v.items)]) }),
  schedule: make('Wedding Event Schedule Generator', 'Create, sort, copy, download, and print a multi-event wedding timeline.', [
    { name: 'couple', label: 'Couple names', required: true },
    ...eventFields,
    { name: 'style', label: 'Style', type: 'select', options: ['simple', 'royal', 'modern', 'traditional'] },
  ], { style: 'royal', events: 'Mehndi | 2026-11-29 | 18:00 | Garden Lawn | Green theme\nWedding | 2026-12-01 | 19:00 | Main Hall | Traditional' }, ['couple'], v => {
    const data = rows(v.events).sort((a, b) => `${a[1]} ${a[2]}`.localeCompare(`${b[1]} ${b[2]}`));
    return `Event timeline for ${t(v.couple)}\n\n${data.map(row => `${row[1]} ${row[2]} - ${row[0]}\nVenue: ${row[3]}\nDress/notes: ${row[4]}`).join('\n\n')}\n\nWhatsApp schedule message:\nWedding schedule for ${t(v.couple)}:\n${data.map(row => `${row[0]}: ${row[1]} ${row[2]} at ${row[3]}`).join('\n')}`;
  }, { storageKey: 'wedding-event-schedule-draft' }),
  vendors: make('Wedding Vendor Checklist', 'Track vendors and payments locally with quoted, advance, and pending totals.', [
    { name: 'vendors', label: 'Vendors (type | name | contact | quoted | advance | status | notes)', type: 'textarea', required: true },
  ], { vendors: 'photographer | Studio A | 9999999999 | 50000 | 10000 | advance paid | candid package' }, ['vendors'], v => {
    const data = rows(v.vendors);
    const quoted = data.reduce((sum, row) => sum + n(row[3]), 0);
    const advance = data.reduce((sum, row) => sum + n(row[4]), 0);
    return `Vendor tracker\nTotal vendors: ${data.length}\nTotal quoted cost: ${fmt(quoted)}\nTotal advance paid: ${fmt(advance)}\nPending amount: ${fmt(quoted - advance)}\n\n${data.map(row => `- ${row[0]}: ${row[1]} | ${row[5]} | pending ${fmt(n(row[3]) - n(row[4]))}`).join('\n')}`;
  }, { storageKey: 'wedding-vendor-tracker', csv: v => csvFromRows([['Type', 'Name', 'Contact', 'Quoted', 'Advance', 'Status', 'Notes'], ...rows(v.vendors)]) }),
  gifts: make('Wedding Gift Tracker', 'Track gifts, estimated values, and thank-you status locally.', [
    { name: 'gifts', label: 'Gifts (guest | type | value | thank-you yes/no | notes)', type: 'textarea', required: true },
  ], { gifts: 'Asha Patel | cash | 5100 | no | send thank you' }, ['gifts'], v => {
    const data = rows(v.gifts);
    const total = data.reduce((sum, row) => sum + n(row[2]), 0);
    const pending = data.filter(row => row[3] !== 'yes').length;
    return `Gift tracker\nTotal gift entries: ${data.length}\nTotal value estimate: ${fmt(total)}\nThank-you pending: ${pending}\n\n${data.map(row => `- ${row[0]}: ${row[1]} ${fmt(n(row[2]))} | thank-you sent: ${row[3]}`).join('\n')}`;
  }, { storageKey: 'wedding-gift-tracker', csv: v => csvFromRows([['Guest', 'Type', 'Value', 'Thank You Sent', 'Notes'], ...rows(v.gifts)]) }),
};

const hashtagAndMessageConfigs: Record<string, ToolConfig> = {
  hashtag: make('Wedding Hashtag Generator', 'Generate wedding hashtag ideas from names, nicknames, year, city, and style.', [
    { name: 'bride', label: 'Bride name', required: true },
    { name: 'groom', label: 'Groom name', required: true },
    { name: 'nick', label: 'Nicknames optional' },
    { name: 'year', label: 'Wedding year' },
    { name: 'city', label: 'City optional' },
    { name: 'style', label: 'Style', type: 'select', options: ['romantic', 'funny', 'royal', 'short', 'Hinglish', 'Gujarati', 'modern'] },
    { name: 'count', label: 'Number of hashtags', type: 'select', options: ['10', '20', '50'] },
  ], { style: 'romantic', count: '20' }, ['bride', 'groom'], v => {
    const b = t(v.bride).replace(/\s/g, '');
    const g = t(v.groom).replace(/\s/g, '');
    const seeds = [`${b}Weds${g}`, `${b}And${g}`, `${g}Ki${b}`, `${b}${g}${t(v.year)}`, `${b}Found${g}`, `${g}LeGaya${b}`, `${b}${g}Forever`, `${b}${g}${t(v.city)}`];
    return `Hashtag ideas:\n${Array.from({ length: n(v.count, 20) }, (_, i) => `#${seeds[i % seeds.length]}${i >= seeds.length ? i + 1 : ''}`).join('\n')}\n\nShort hashtags:\n#${b}${g}\n#${b[0] || ''}${g[0] || ''}${t(v.year)}\n\nEvent hashtags:\n#${b}${g}Mehndi #${b}${g}Sangeet #${b}${g}Reception\n\nNote: Availability/uniqueness requires social platform search or API.`;
  }),
  logo: make('Couple Name Logo Text Generator', 'Generate couple name monogram and logo text ideas.', [
    { name: 'bride', label: 'Bride name', required: true },
    { name: 'groom', label: 'Groom name', required: true },
    { name: 'initials', label: 'Initials' },
    { name: 'style', label: 'Style', type: 'select', options: ['royal', 'minimal', 'floral', 'luxury', 'traditional', 'modern'] },
    { name: 'separator', label: 'Separator', type: 'select', options: ['&', '+', 'x', 'custom'] },
    { name: 'custom', label: 'Custom separator' },
    { name: 'type', label: 'Output type', type: 'select', options: ['full names', 'initials', 'short monogram'] },
  ], { style: 'royal', separator: '&', type: 'full names' }, ['bride', 'groom'], v => {
    const sep = v.separator === 'custom' ? t(v.custom, '&') : v.separator;
    const initials = t(v.initials, `${t(v.bride)[0] || ''}${sep}${t(v.groom)[0] || ''}`);
    return `Logo text ideas:\n- ${t(v.bride)} ${sep} ${t(v.groom)}\n- ${t(v.bride)} weds ${t(v.groom)}\n- ${t(v.groom)} and ${t(v.bride)} forever\n\nMonogram combinations:\n- ${initials}\n- ${t(v.bride)[0] || ''}${t(v.groom)[0] || ''}\n- ${t(v.bride)[0] || ''} ${sep} ${t(v.groom)[0] || ''}\n\nCard title variations:\n- The Wedding of ${couple(v)}\n- Celebrating ${couple(v)}\n\nInstagram bio style:\n${couple(v)} | ${t(v.style)} wedding celebration`;
  }),
  countdown: make('Wedding Countdown Generator', 'Create a live countdown message and HTML snippet for a wedding date.', [
    { name: 'date', label: 'Wedding date', type: 'date', required: true },
    { name: 'time', label: 'Wedding time optional', type: 'time' },
    { name: 'couple', label: 'Couple names' },
    { name: 'style', label: 'Style', type: 'select', options: ['romantic', 'simple', 'royal', 'social media'] },
  ], { style: 'romantic' }, ['date'], v => {
    const target = new Date(`${v.date}T${t(v.time, '00:00')}`);
    const diff = target.getTime() - Date.now();
    if (!v.date) return 'Please enter a valid wedding date.';
    if (diff <= 0) return `Congratulations ${t(v.couple, 'to the couple')}! The wedding date has arrived or passed.`;
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor(diff % 86400000 / 3600000);
    const minutes = Math.floor(diff % 3600000 / 60000);
    const seconds = Math.floor(diff % 60000 / 1000);
    return `Live countdown:\n${days} days, ${hours} hours, ${minutes} minutes, ${seconds} seconds\n\nCountdown message:\nCounting down to ${t(v.couple, 'the wedding')} - ${days} days to go.\n\nHTML snippet:\n<div data-wedding-countdown="${escapeHtml(v.date)}">${days} days to go for ${escapeHtml(t(v.couple, 'the wedding'))}</div>`;
  }),
  thanks: make('Wedding Thank You Message Generator', 'Generate post-wedding thank-you messages.', [
    { name: 'couple', label: 'Couple names', required: true },
    { name: 'guest', label: 'Guest name optional' },
    { name: 'event', label: 'Event name' },
    { name: 'tone', label: 'Tone', type: 'select', options: ['heartfelt', 'formal', 'short', 'family', 'WhatsApp', 'social media'] },
    { name: 'gift', label: 'Include gift thanks yes/no', type: 'select', options: ['yes', 'no'] },
  ], { tone: 'heartfelt', gift: 'yes' }, ['couple'], v => `Personal thank-you message:\nDear ${t(v.guest, 'family and friends')}, thank you for joining ${t(v.event, 'our wedding celebration')} and blessing ${t(v.couple)}. ${v.gift === 'yes' ? 'Your thoughtful gift and presence mean so much to us.' : 'Your presence made the day special.'}\n\nGroup message:\nThank you everyone for your love, blessings, and beautiful wishes.\n\nSocial media caption:\nGrateful for every blessing, smile, and memory from our celebration.\n\nShort WhatsApp version:\nThank you for your love and blessings. - ${t(v.couple)}`),
  whatsapp: make('Wedding WhatsApp Message Generator', 'Generate WhatsApp invitation, reminder, schedule, and RSVP follow-up messages.', [
    { name: 'couple', label: 'Couple names', required: true },
    { name: 'details', label: 'Event details', type: 'textarea' },
    { name: 'venue', label: 'Venue' },
    { name: 'date', label: 'Date/time' },
    { name: 'link', label: 'Invitation link', type: 'url' },
    { name: 'map', label: 'Map link optional', type: 'url' },
    { name: 'rsvp', label: 'RSVP contact' },
    { name: 'tone', label: 'Tone', type: 'select', options: ['short', 'formal', 'family', 'friendly', 'Gujarati-English', 'Hindi-English'] },
  ], { tone: 'family' }, ['couple'], v => {
    const msg = `You are warmly invited to the wedding celebration of ${t(v.couple)}.\n${t(v.date)}\nVenue: ${t(v.venue)}\n${t(v.link)}\nMap: ${t(v.map)}\nRSVP: ${t(v.rsvp)}`;
    return `WhatsApp invite message:\n${msg}\n\nShort reminder message:\nReminder: ${t(v.couple)} wedding celebration is on ${t(v.date)} at ${t(v.venue)}.\n\nEvent schedule message:\n${t(v.details, 'Schedule will be shared soon.')}\n\nRSVP follow-up message:\nPlease confirm your presence with ${t(v.rsvp, 'the family')}.\n\nWhatsApp share link:\nhttps://wa.me/?text=${encodeURIComponent(msg)}`;
  }),
  email: make('Wedding Email Invitation Generator', 'Generate wedding invitation email subject, body, short version, and reminder.', [
    { name: 'couple', label: 'Couple names', required: true },
    { name: 'guest', label: 'Recipient/guest name optional' },
    { name: 'date', label: 'Wedding date/time' },
    { name: 'venue', label: 'Venue' },
    { name: 'link', label: 'Invitation link', type: 'url' },
    { name: 'rsvp', label: 'RSVP link', type: 'url' },
    { name: 'tone', label: 'Tone', type: 'select', options: ['formal', 'modern', 'family', 'elegant'] },
    { name: 'sender', label: 'Sender name' },
  ], { tone: 'formal' }, ['couple'], v => `Email subject:\nInvitation to the wedding celebration of ${t(v.couple)}\n\nEmail body:\nDear ${t(v.guest, 'Guest')},\n\nWith joy, we invite you to celebrate the wedding of ${t(v.couple)} on ${t(v.date)} at ${t(v.venue)}.\nInvitation: ${t(v.link)}\nRSVP: ${t(v.rsvp)}\n\nWarm regards,\n${t(v.sender, 'Family')}\n\nShort version:\nPlease join us for ${t(v.couple)} wedding celebration.\n\nReminder email:\nA gentle reminder to RSVP for ${t(v.couple)} wedding celebration.\n\nNote: Sending email requires backend/email integration.`),
  sms: make('Wedding SMS Invitation Generator', 'Generate short SMS invitations with character count warnings.', [
    { name: 'couple', label: 'Couple names', required: true },
    { name: 'date', label: 'Date' },
    { name: 'venue', label: 'Venue' },
    { name: 'link', label: 'Invitation link', type: 'url' },
    { name: 'rsvp', label: 'RSVP number' },
    { name: 'limit', label: 'Character limit', type: 'select', options: ['160', '320', 'custom'] },
    { name: 'custom', label: 'Custom limit', type: 'number' },
  ], { limit: '160' }, ['couple'], v => {
    const limit = v.limit === 'custom' ? n(v.custom, 160) : n(v.limit, 160);
    const msg = `Inviting you to ${t(v.couple)} wedding on ${t(v.date)} at ${t(v.venue)}. Invite: ${t(v.link)} RSVP: ${t(v.rsvp)}`;
    return `SMS invite:\n${msg}\n\nCharacter count: ${msg.length}/${limit}${msg.length > limit ? ' - warning: shorten this SMS' : ''}\n\nShort reminder SMS:\nReminder: ${t(v.couple)} wedding on ${t(v.date)}. Your blessings are requested.`;
  }),
};

const checklistConfigs: Record<string, ToolConfig> = {
  timeline: make('Wedding Timeline Generator', 'Create a planning timeline before wedding day.', [
    { name: 'date', label: 'Wedding date', type: 'date', required: true },
    { name: 'start', label: 'Planning start date', type: 'date' },
    { name: 'type', label: 'Wedding type', type: 'select', options: ['small', 'medium', 'large', 'destination', 'traditional Indian'] },
    { name: 'depth', label: 'Checklist depth', type: 'select', options: ['basic', 'detailed'] },
  ], { type: 'medium', depth: 'detailed' }, ['date'], v => `Wedding planning timeline for ${t(v.date)}\n\n12 months before:\n- Set budget, guest count, venue shortlist.\n\n6 months before:\n- Book vendors, plan outfits, finalize invitation direction.\n\n3 months before:\n- Confirm menus, rituals, guest travel, website/RSVP.\n\n1 month before:\n- Confirm schedule, vendor payments, packing, seating.\n\n1 week before:\n- Share reminders, map links, emergency contacts.\n\nWedding day:\n- Follow program timeline, stay hydrated, enjoy the celebration.`, { storageKey: 'wedding-timeline-progress' }),
  venue: make('Wedding Venue Checklist', 'Create and track a venue booking checklist.', [
    { name: 'venueType', label: 'Venue type', type: 'select', options: ['banquet', 'hotel', 'farmhouse', 'temple', 'outdoor', 'destination', 'home'] },
    { name: 'guests', label: 'Guest count', type: 'number' },
    { name: 'event', label: 'Event type' },
    { name: 'depth', label: 'Checklist depth', type: 'select', options: ['basic', 'detailed'] },
  ], { venueType: 'banquet', depth: 'detailed' }, [], v => `Venue checklist for ${t(v.venueType)} (${t(v.guests, 'guest count not set')} guests)\n\n${venueChecklist.map(item => `- [ ] ${item}`).join('\n')}`, { storageKey: 'wedding-venue-checklist-progress' }),
  photo: make('Wedding Photography Shot List', 'Generate wedding photography shot checklist.', [
    { name: 'type', label: 'Wedding type', type: 'select', options: ['Indian', 'Gujarati', 'modern', 'destination', 'simple'] },
    { name: 'events', label: 'Events', type: 'textarea', placeholder: weddingEvents.join(', ') },
    { name: 'style', label: 'Shot style', type: 'select', options: ['traditional', 'candid', 'cinematic', 'family-focused'] },
  ], { type: 'Indian', style: 'candid', events: 'mehndi\nhaldi\nwedding\nreception' }, [], v => `Photography shot list (${t(v.type)} - ${t(v.style)})\n\n${photoShotList.map(item => `- [ ] ${item}`).join('\n')}\n\nEvent focus:\n${splitList(v.events).map(item => `- ${item}: key rituals, candid reactions, family photos, details`).join('\n')}`, { storageKey: 'wedding-photo-shot-list' }),
  packing: make('Wedding Packing Checklist', 'Create packing checklist for bride, groom, family, guests, or photographers.', [
    { name: 'person', label: 'Person', type: 'select', options: ['bride', 'groom', 'family', 'guest', 'photographer'] },
    { name: 'events', label: 'Events' },
    { name: 'travel', label: 'Travel required yes/no', type: 'select', options: ['yes', 'no'] },
    { name: 'days', label: 'Days count', type: 'number' },
  ], { person: 'bride', travel: 'yes', days: '3' }, [], v => `Packing checklist for ${t(v.person)}\nEvents: ${t(v.events)}\nTravel: ${t(v.travel)} | Days: ${t(v.days)}\n\n${packingItems.map(item => `- [ ] ${item}`).join('\n')}`, { storageKey: 'wedding-packing-checklist' }),
  planning: make('Wedding Planning Checklist', 'Create complete wedding planning checklist with priority and progress.', [
    { name: 'date', label: 'Wedding date', type: 'date' },
    { name: 'size', label: 'Wedding size', type: 'select', options: ['small', 'medium', 'large'] },
    { name: 'style', label: 'Wedding style', type: 'select', options: ['traditional', 'modern', 'destination', 'Indian', 'simple'] },
    { name: 'stage', label: 'Planning stage', type: 'select', options: ['just started', '6 months left', '3 months left', '1 month left', 'final week'] },
  ], { size: 'medium', style: 'traditional', stage: 'just started' }, [], v => `Wedding planning checklist\nDate: ${t(v.date)} | Size: ${t(v.size)} | Style: ${t(v.style)} | Stage: ${t(v.stage)}\n\n${planningChecklist.map((item, index) => `- [ ] Priority ${index < 4 ? 'High' : index < 9 ? 'Medium' : 'Final'}: ${item}`).join('\n')}`, { storageKey: 'wedding-planning-checklist' }),
};

const planningConfigs: Record<string, ToolConfig> = {
  menu: make('Wedding Menu Planner', 'Plan wedding food menu and estimate food budget.', [
    { name: 'cuisine', label: 'Cuisine', type: 'select', options: Object.keys(menuData) },
    { name: 'meal', label: 'Meal type', type: 'select', options: ['breakfast', 'lunch', 'dinner', 'reception', 'snacks'] },
    { name: 'guests', label: 'Guest count', type: 'number', required: true },
    { name: 'plate', label: 'Budget per plate', type: 'number' },
    { name: 'categories', label: 'Include categories', type: 'textarea' },
    currencyField,
  ], { cuisine: 'Gujarati', meal: 'dinner', currency: 'INR', categories: 'starters\nmain course\nbreads\nrice\nsweets\ndrinks' }, ['guests'], v => `Suggested ${t(v.cuisine)} ${t(v.meal)} menu:\n${(menuData[v.cuisine] || menuData.mixed).map(item => `- ${item}`).join('\n')}\n\nEstimated food budget: ${fmt(n(v.guests) * n(v.plate), v.currency)}\nPer plate budget: ${fmt(n(v.plate), v.currency)}\nGuest count: ${n(v.guests)}\n\nCategory-wise notes:\n${splitList(v.categories).map(item => `- ${item}: confirm quantity, service style, and dietary options`).join('\n')}\n\nNotes for caterer:\nConfirm Jain/vegan options, live counters, service timings, tasting, and wastage buffer.`),
  seating: make('Wedding Seating Plan Helper', 'Create a rule-based seating/table plan.', [
    { name: 'groups', label: 'Guest groups (group | count | priority)', type: 'textarea', required: true },
    { name: 'total', label: 'Total guests', type: 'number', required: true },
    { name: 'table', label: 'Table size', type: 'number', required: true },
    { name: 'priority', label: 'Priority groups', type: 'textarea' },
  ], { table: '8', groups: 'Bride family | 40 | family\nGroom family | 40 | family\nFriends | 24 | friends' }, ['total', 'table'], v => {
    const tables = n(v.table) > 0 ? Math.ceil(n(v.total) / n(v.table)) : 0;
    return `Tables needed: ${tables}\nRemaining seats estimate: ${tables * n(v.table) - n(v.total)}\n\nSuggested table groups:\n${rows(v.groups).map((row, i) => `Table group ${i + 1}: ${row[0]} (${row[1]} guests) - ${row[2]}`).join('\n')}\n\nSeating notes:\nKeep elders near access points, VIP/family near stage, friends together, and children near parents.`;
  }, { csv: v => csvFromRows([['Group', 'Count', 'Priority'], ...rows(v.groups)]) }),
  split: make('Wedding Expense Split Calculator', 'Split wedding expenses between families or people.', [
    { name: 'total', label: 'Total expense', type: 'number', required: true },
    { name: 'type', label: 'Split type', type: 'select', options: ['equal', 'percentage', 'custom amount'] },
    { name: 'parties', label: 'Parties (name | percent/custom amount)', type: 'textarea', required: true },
    currencyField,
  ], { type: 'equal', currency: 'INR', parties: 'Bride family | 50\nGroom family | 50' }, ['total', 'parties'], v => {
    const data = rows(v.parties);
    const each = data.length ? n(v.total) / data.length : 0;
    const shares = data.map(row => {
      const amount = v.type === 'equal' ? each : v.type === 'percentage' ? n(v.total) * n(row[1]) / 100 : n(row[1]);
      return [row[0], amount] as [string, number];
    });
    const used = shares.reduce((sum, item) => sum + item[1], 0);
    const percentTotal = data.reduce((sum, row) => sum + n(row[1]), 0);
    return `Split summary:\n${shares.map(item => `- ${item[0]}: ${fmt(item[1], v.currency)}`).join('\n')}\n\nRemaining amount: ${fmt(n(v.total) - used, v.currency)}\n${v.type === 'percentage' && percentTotal !== 100 ? 'Warning: percentage split should total 100%.' : ''}`;
  }, { csv: v => csvFromRows([['Party', 'Share'], ...rows(v.parties)]) }),
  cardSize: make('Invitation Card Size Guide', 'Show invitation card dimensions for print and digital formats.', [
    { name: 'type', label: 'Card type', type: 'select', options: Object.keys(cardSizes) },
    { name: 'unit', label: 'Unit', type: 'select', options: ['pixels', 'inches', 'mm'] },
    { name: 'orientation', label: 'Orientation', type: 'select', options: ['portrait', 'landscape', 'square'] },
  ], { type: 'digital WhatsApp', unit: 'pixels', orientation: 'portrait' }, [], v => `Recommended size: ${cardSizes[v.type]?.[v.unit] || 'Custom size'}\nAspect ratio: ${v.orientation === 'square' ? '1:1' : v.orientation === 'landscape' ? '16:9 or 7:5' : '4:5 or 9:16'}\nPrint/digital notes:\n- Use high resolution for print.\n- Keep important text away from edges.\n- Export separate versions for WhatsApp, Instagram, and print.\n\nCopy size: ${cardSizes[v.type]?.[v.unit] || 'Custom'}`),
  palette: make('Wedding Color Palette Generator', 'Generate wedding color palette ideas with hex codes and usage suggestions.', [
    { name: 'theme', label: 'Theme', type: 'select', options: Object.keys(colorPalettes) },
    { name: 'main', label: 'Main color optional' },
    { name: 'season', label: 'Season', type: 'select', options: ['summer', 'winter', 'monsoon', 'spring'] },
    { name: 'mood', label: 'Mood', type: 'select', options: ['romantic', 'elegant', 'vibrant', 'soft', 'premium'] },
  ], { theme: 'royal', season: 'winter', mood: 'elegant' }, [], v => {
    const palette = [t(v.main), ...(colorPalettes[v.theme] || colorPalettes.royal)].filter(Boolean).slice(0, 5);
    return `5 palette ideas for ${t(v.theme)} ${t(v.mood)} wedding:\n${palette.map((hex, i) => `Palette color ${i + 1}: ${hex}`).join('\n')}\n\nUsage suggestions:\nBackground: ${palette[2] || palette[0]}\nText: ${palette[3] || '#111827'}\nAccent: ${palette[1] || palette[0]}\nButton: ${palette[0]}\nBorder: ${palette[1] || palette[0]}\n\nCopy hex codes:\n${palette.join(', ')}`;
  }),
  theme: make('Wedding Theme Idea Generator', 'Generate wedding theme ideas by style, budget, venue, and season.', [
    { name: 'style', label: 'Wedding style', type: 'select', options: ['traditional', 'modern', 'royal', 'destination', 'garden', 'beach', 'night', 'minimal', 'Gujarati', 'Bollywood'] },
    { name: 'budget', label: 'Budget level', type: 'select', options: ['low', 'medium', 'premium', 'luxury'] },
    { name: 'venue', label: 'Venue type' },
    { name: 'season', label: 'Season' },
  ], { style: 'royal', budget: 'premium' }, [], v => `10 wedding theme ideas:\n${Array.from({ length: 10 }, (_, i) => `Theme ${i + 1}: ${t(v.style)} ${['Rose', 'Palace', 'Garden', 'Moonlight', 'Heritage'][i % 5]}\n- Color palette: ${Object.values(colorPalettes)[i % Object.values(colorPalettes).length].join(', ')}\n- Decoration: florals, lights, entry arch, coordinated stage.\n- Dress code: ${t(v.budget)} festive.\n- Invitation style: matching ${t(v.style)} card.\n- Photo booth: themed backdrop for ${t(v.venue, 'venue')}.`).join('\n\n')}`),
  prompt: make('Wedding Photo Prompt Generator', 'Generate prompts for wedding-style image and design tools.', [
    { name: 'subject', label: 'Subject', type: 'select', options: ['couple', 'invitation background', 'mandap', 'rings', 'floral frame', 'royal palace', 'Gujarati wedding', 'romantic portrait'] },
    { name: 'style', label: 'Style', type: 'select', options: ['realistic', 'cinematic', 'watercolor', 'oil painting', '3D', 'luxury invitation', 'minimal', 'traditional Indian'] },
    { name: 'mood', label: 'Mood', type: 'select', options: ['romantic', 'royal', 'soft', 'vibrant', 'dreamy'] },
    { name: 'ratio', label: 'Aspect ratio', type: 'select', options: ['1:1', '3:4', '4:5', '9:16', '16:9'] },
    { name: 'avoid', label: 'Avoid text yes/no', type: 'select', options: ['yes', 'no'] },
  ], { subject: 'couple', style: 'cinematic', mood: 'romantic', ratio: '4:5', avoid: 'yes' }, [], v => `Detailed image prompt:\n${t(v.mood)} ${t(v.style)} wedding image of ${t(v.subject)}, elegant lighting, premium composition, wedding invitation friendly, detailed textures, graceful colors, aspect ratio ${t(v.ratio)}.\n\nNegative prompt:\nblurry, low quality, extra fingers, distorted faces, harsh text, watermark${v.avoid === 'yes' ? ', visible text, misspelled words' : ''}\n\nSuggested aspect ratio: ${t(v.ratio)}\nUse-case note: This only generates prompts. It does not generate images unless an image generation tool/API exists.`),
  story: make('Couple Story Generator', 'Generate Our Story text for wedding websites.', [
    { name: 'couple', label: 'Couple names', required: true },
    { name: 'met', label: 'How they met', type: 'textarea' },
    { name: 'place', label: 'First meeting year/place' },
    { name: 'proposal', label: 'Proposal story optional', type: 'textarea' },
    { name: 'interests', label: 'Shared interests' },
    { name: 'tone', label: 'Tone', type: 'select', options: ['romantic', 'simple', 'funny', 'emotional', 'royal', 'modern'] },
    { name: 'length', label: 'Length', type: 'select', options: ['short', 'medium', 'detailed'] },
  ], { tone: 'romantic', length: 'medium' }, ['couple'], v => `Short story:\n${t(v.couple)} met ${t(v.place)} and found a connection that grew beautifully over time.\n\nWebsite section version:\n${t(v.met, 'Their journey began with a simple meeting and grew into a story filled with trust, laughter, and shared dreams.')} ${t(v.proposal, '')}\n\nSocial caption version:\nFrom ${t(v.place, 'the first hello')} to forever - ${t(v.couple)}.\n\nTimeline version:\n- First meeting: ${t(v.place)}\n- Shared interests: ${t(v.interests)}\n- Proposal: ${t(v.proposal, 'A beautiful yes')}\n- Wedding: The next chapter begins.`),
  vows: make('Wedding Vows Generator', 'Generate editable wedding vows.', [
    { name: 'partner', label: 'Partner name', required: true },
    { name: 'your', label: 'Your name optional' },
    { name: 'traits', label: 'Relationship traits', type: 'textarea' },
    { name: 'promises', label: 'Promises', type: 'textarea' },
    { name: 'memory', label: 'Memory', type: 'textarea' },
    { name: 'tone', label: 'Tone', type: 'select', options: ['romantic', 'emotional', 'simple', 'funny', 'spiritual', 'modern'] },
    { name: 'length', label: 'Length', type: 'select', options: ['short', 'medium', 'detailed'] },
  ], { tone: 'romantic', length: 'medium' }, ['partner'], v => `Wedding vows:\n${t(v.partner)}, from ${t(v.memory, 'the moments we have shared')} to this day, I am grateful for your ${t(v.traits, 'love, kindness, and strength')}. I promise ${t(v.promises, 'to stand by you, support you, and choose you every day')}.\n\nShort vows:\nI choose you today and always.\n\nEmotional version:\nYou are my home, my joy, and my forever promise.\n\nSimple version:\nI promise love, respect, patience, and partnership.`, { html: (_, output) => asHtml('Wedding Vows', output) }),
  program: make('Wedding Program Generator', 'Create wedding ceremony/program sequence.', [
    { name: 'event', label: 'Event name', required: true },
    { name: 'couple', label: 'Couple names', required: true },
    { name: 'date', label: 'Date', type: 'date' },
    { name: 'venue', label: 'Venue' },
    { name: 'type', label: 'Ceremony type', type: 'select', options: ['Hindu wedding', 'Gujarati wedding', 'modern ceremony', 'reception', 'engagement', 'custom'] },
    { name: 'items', label: 'Program items', type: 'textarea' },
  ], { type: 'Gujarati wedding', items: 'welcome\nentry\nrituals\nvows\nblessings\ndinner\ndance\nphoto session\nthank you' }, ['event', 'couple'], v => `Program timeline:\n${splitList(v.items).map((item, i) => `${i + 1}. ${item}`).join('\n')}\n\nPrintable program text:\n${t(v.event)} of ${t(v.couple)}\nDate: ${t(v.date)}\nVenue: ${t(v.venue)}\nCeremony type: ${t(v.type)}\n\nGuest-friendly schedule:\n${splitList(v.items).join(' -> ')}`, { html: (_, output) => asHtml('Wedding Program', output) }),
  map: make('Wedding Location Map Link Generator', 'Generate Google Maps search and directions links for a wedding venue.', [
    { name: 'venue', label: 'Venue name', required: true },
    { name: 'address', label: 'Full address', type: 'textarea', required: true },
    { name: 'city', label: 'City/state' },
    { name: 'type', label: 'Map type', type: 'select', options: ['Google Maps search link', 'query link', 'directions link'] },
    { name: 'origin', label: 'Starting location optional' },
    { name: 'label', label: 'Label' },
  ], { type: 'Google Maps search link' }, ['venue', 'address'], v => {
    const destination = `${t(v.venue)} ${t(v.address)} ${t(v.city)}`.trim();
    const search = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination)}`;
    const directions = `https://www.google.com/maps/dir/?api=1${t(v.origin) ? `&origin=${encodeURIComponent(t(v.origin))}` : ''}&destination=${encodeURIComponent(destination)}`;
    return `Map link:\n${search}\n\nDirection link:\n${directions}\n\nShort venue text:\n${t(v.label, t(v.venue))}: ${t(v.address)}, ${t(v.city)}\n\nCopy-ready venue block:\n${t(v.venue)}\n${t(v.address)}\n${t(v.city)}\nMap: ${search}`;
  }),
};

const qrConfig = make('Wedding QR Code Generator', 'Generate QR content payloads for wedding website, venue map, RSVP, WhatsApp, phone, email, or plain text.', [
  { name: 'type', label: 'QR type', type: 'select', options: ['website link', 'venue map link', 'RSVP link', 'WhatsApp contact', 'phone', 'email', 'plain text'] },
  { name: 'value', label: 'URL/text/contact details', required: true },
  { name: 'label', label: 'Label' },
  { name: 'style', label: 'Style note optional' },
], { type: 'website link' }, ['value'], v => {
  const payload = v.type === 'WhatsApp contact' ? `https://wa.me/${t(v.value).replace(/\D/g, '')}` : v.type === 'phone' ? `tel:${t(v.value)}` : v.type === 'email' ? `mailto:${t(v.value)}` : t(v.value);
  return `QR payload:\n${payload}\n\nLabel: ${t(v.label)}\nStyle note: ${t(v.style, 'Use wedding colors and keep enough quiet space around the QR.')}\n\nIntegration note:\nNo QR rendering library is currently wired into this category. This tool generates the real QR data payload. Add a QR rendering library/component later for PNG/SVG download and tracking.\n\nDo not claim QR tracking unless backend analytics exists.`;
}, { note: 'This tool generates QR payload data. QR image rendering/tracking needs a QR component and backend integration.' });

const configs: Record<string, ToolConfig> = { ...inviteConfigs, ...trackerConfigs, ...hashtagAndMessageConfigs, ...checklistConfigs, ...planningConfigs, qr: qrConfig };

export const WeddingInvitationTextGenerator = () => <WeddingTool config={configs.invitation} />;
export const SaveTheDateMessageGenerator = () => <WeddingTool config={configs.saveDate} />;
export const WeddingCardContentGenerator = () => <WeddingTool config={configs.card} />;
export const WeddingWebsiteContentGenerator = () => <WeddingTool config={configs.website} />;
export const RSVPFormGenerator = () => <WeddingTool config={configs.rsvp} />;
export const GuestListManager = () => <WeddingTool config={configs.guests} />;
export const WeddingBudgetCalculator = () => <WeddingTool config={configs.budget} />;
export const WeddingEventScheduleGenerator = () => <WeddingTool config={configs.schedule} />;
export const WeddingHashtagGenerator = () => <WeddingTool config={configs.hashtag} />;
export const CoupleNameLogoTextGenerator = () => <WeddingTool config={configs.logo} />;
export const WeddingCountdownGenerator = () => <WeddingTool config={configs.countdown} />;
export const WeddingTimelineGenerator = () => <WeddingTool config={configs.timeline} />;
export const InvitationLinkNamePersonalizer = () => <WeddingTool config={make('Invitation Link Name Personalizer', 'Generate personalized invitation links and frontend URL parameter parsing snippets.', [
  { name: 'url', label: 'Base invitation URL', type: 'url', required: true },
  { name: 'guest', label: 'Guest name', required: true },
  { name: 'family', label: 'Guest surname/family name optional' },
  { name: 'param', label: 'Parameter name', type: 'select', options: ['name', 'guest', 'invitee', 'custom'] },
  { name: 'custom', label: 'Custom parameter name' },
  { name: 'style', label: 'Greeting style', type: 'select', options: ['Dear {name}', 'Welcome {name}', 'Inviting {name}', 'Family invite'] },
], { param: 'name', style: 'Dear {name}' }, ['url', 'guest'], v => {
  try {
    const url = new URL(v.url);
    const key = v.param === 'custom' ? t(v.custom, 'name') : v.param;
    const name = `${t(v.guest)} ${t(v.family)}`.trim();
    url.searchParams.set(key, name);
    return `Personalized link:\n${url.toString()}\n\nJavaScript snippet:\nconst params = new URLSearchParams(window.location.search);\nconst guestName = params.get('${key}') || 'Guest';\ndocument.querySelector('[data-guest-name]').textContent = guestName;\n\nHTML placeholder example:\n<span data-guest-name>Guest</span>\n\nUsage instructions:\nAdd the snippet to your invitation website and share guest-specific links. No backend is required for simple query-parameter personalization.`;
  } catch {
    return 'Please enter a valid invitation URL.';
  }
})} />;
export const WeddingQRCodeGenerator = () => <WeddingTool config={configs.qr} />;
export const WeddingThankYouMessageGenerator = () => <WeddingTool config={configs.thanks} />;
export const WeddingWhatsAppMessageGenerator = () => <WeddingTool config={configs.whatsapp} />;
export const WeddingEmailInvitationGenerator = () => <WeddingTool config={configs.email} />;
export const WeddingSMSInvitationGenerator = () => <WeddingTool config={configs.sms} />;
export const WeddingVenueChecklist = () => <WeddingTool config={configs.venue} />;
export const WeddingVendorChecklist = () => <WeddingTool config={configs.vendors} />;
export const WeddingPhotographyShotList = () => <WeddingTool config={configs.photo} />;
export const WeddingPackingChecklist = () => <WeddingTool config={configs.packing} />;
export const WeddingPlanningChecklist = () => <WeddingTool config={configs.planning} />;
export const WeddingMenuPlanner = () => <WeddingTool config={configs.menu} />;
export const WeddingSeatingPlanHelper = () => <WeddingTool config={configs.seating} />;
export const WeddingExpenseSplitCalculator = () => <WeddingTool config={configs.split} />;
export const WeddingGiftTracker = () => <WeddingTool config={configs.gifts} />;
export const InvitationCardSizeGuide = () => <WeddingTool config={configs.cardSize} />;
export const WeddingColorPaletteGenerator = () => <WeddingTool config={configs.palette} />;
export const WeddingThemeIdeaGenerator = () => <WeddingTool config={configs.theme} />;
export const WeddingPhotoPromptGenerator = () => <WeddingTool config={configs.prompt} />;
export const CoupleStoryGenerator = () => <WeddingTool config={configs.story} />;
export const WeddingVowsGenerator = () => <WeddingTool config={configs.vows} />;
export const WeddingProgramGenerator = () => <WeddingTool config={configs.program} />;
export const WeddingLocationMapLinkGenerator = () => <WeddingTool config={configs.map} />;



