import { useEffect, useMemo, useState } from 'react';
import { Copy, Download, MapPin, Plane, Printer, RotateCcw, Save, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { currentStoredCurrency, formatStoredMoney } from '../utils/currency/localizedMoney';
import {
  destinationIdeasData,
  hotelChecklistData,
  itineraryTemplatesData,
  liveDataDisclaimer,
  moneySymbol,
  packingChecklistData,
  photoShotListData,
  safeReadStorage,
  safeWriteStorage,
  slugify,
  splitList,
  toNumber,
  travelCurrencies,
  travelDisclaimer,
  travelInsuranceChecklistData,
  travelMealData,
  visaChecklistData,
  visaDisclaimer,
} from '../data/travelData';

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

const currencyField: Field = { name: 'currency', label: 'Currency', type: 'select', options: travelCurrencies.map(item => item.code) };
const t = (value?: string, fallback = '') => (value || '').trim() || fallback;
const n = (value?: string | number, fallback = 0) => toNumber(value, fallback);
const fmt = (value: number, currency = currentStoredCurrency()) => formatStoredMoney(value, currency);
const rows = (value?: string) => (value || '').split('\n').map(line => line.split('|').map(cell => cell.trim())).filter(row => row.some(Boolean));
const escapeHtml = (input: string) => input.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const field = (name: string, label: string, type: FieldType = 'text', options?: string[], required?: boolean, placeholder?: string): Field => ({ name, label, type, options, required, placeholder });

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
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>body{font-family:Inter,Arial,sans-serif;max-width:960px;margin:32px auto;padding:0 24px;line-height:1.65;color:#102033;background:#f8fbff}pre{white-space:pre-wrap;font-family:inherit}.card{border:1px solid #bfdbfe;border-radius:18px;padding:28px;background:#fff}</style></head><body><h1>${escapeHtml(title)}</h1><div class="card"><pre>${escapeHtml(output)}</pre></div></body></html>`;
}

function csvFromRows(tableRows: string[][]) {
  return tableRows.map(row => row.map(cell => `"${String(cell || '').replace(/"/g, '""')}"`).join(',')).join('\n');
}

function daysBetween(start?: string, end?: string) {
  if (!start || !end) return 1;
  const s = new Date(start);
  const e = new Date(end);
  const diff = Math.ceil((e.getTime() - s.getTime()) / 86400000) + 1;
  return Number.isFinite(diff) && diff > 0 ? diff : 1;
}

function checklist(title: string, items: string[]) {
  return `${title}\n\n${items.map(item => `- [ ] ${item}`).join('\n')}`;
}

function mapLink(query: string, destination?: string, stops?: string, mode = 'driving') {
  const enc = encodeURIComponent;
  if (destination) {
    const waypoints = splitList(stops || '').map(enc).join('|');
    return `https://www.google.com/maps/dir/?api=1&origin=${enc(query)}&destination=${enc(destination)}${waypoints ? `&waypoints=${waypoints}` : ''}&travelmode=${enc(mode)}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${enc(query)}`;
}

function settlement(people: string[], expenseRows: string[][]) {
  const paid: Record<string, number> = Object.fromEntries(people.map(person => [person, 0]));
  let total = 0;
  expenseRows.forEach(row => {
    const payer = row[0] || people[0] || 'Traveler';
    const amount = n(row[1]);
    paid[payer] = (paid[payer] || 0) + amount;
    total += amount;
  });
  const share = people.length ? total / people.length : 0;
  const balances = people.map(person => ({ person, balance: (paid[person] || 0) - share }));
  const debtors = balances.filter(item => item.balance < -0.01).map(item => ({ ...item }));
  const creditors = balances.filter(item => item.balance > 0.01).map(item => ({ ...item }));
  const lines: string[] = [];
  debtors.forEach(debtor => {
    let owed = Math.abs(debtor.balance);
    creditors.forEach(creditor => {
      if (owed <= 0 || creditor.balance <= 0) return;
      const amount = Math.min(owed, creditor.balance);
      owed -= amount;
      creditor.balance -= amount;
      lines.push(`${debtor.person} pays ${creditor.person}: ${amount.toFixed(2)}`);
    });
  });
  return { total, share, paid, balances, lines };
}

function TravelTool({ config }: { config: ToolConfig }) {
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
      if (!t(values[key])) next.push(`Please enter ${config.fields.find(item => item.name === key)?.label.toLowerCase() || key}.`);
    });
    config.fields.forEach(item => {
      const value = values[item.name];
      if (item.type === 'url' && value && !/^https?:\/\/.+\..+/i.test(value)) next.push('Please enter a valid URL.');
      if (item.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) next.push('Please enter a valid email address.');
      if (item.type === 'number' && value && Number(value) < 0) next.push(`${item.label} cannot be negative.`);
    });
    if (values.travelers !== undefined && n(values.travelers) <= 0) next.push('Travelers must be greater than 0.');
    if (values.days !== undefined && n(values.days) <= 0) next.push('Days must be greater than 0.');
    if (values.startDate && values.endDate && new Date(values.endDate) < new Date(values.startDate)) next.push('Trip end date cannot be before start date.');
    return next;
  }, [config.fields, config.required, values]);
  const checklistStats = useMemo(() => {
    const total = (edited.match(/- \[[ x]\]/g) || []).length;
    const done = (edited.match(/- \[x\]/gi) || []).length;
    return { total, done, percent: total ? Math.round(done / total * 100) : 0 };
  }, [edited]);

  const update = (name: string, value: string) => setValues(current => ({ ...current, [name]: value }));
  const save = () => {
    if (!config.storageKey) return;
    setMessage(safeWriteStorage(config.storageKey, values) ? 'Draft saved in this browser only.' : 'Could not save in this browser.');
  };
  const clear = () => {
    try {
      if (config.storageKey) localStorage.removeItem(config.storageKey);
      setValues(initialValues);
      setMessage('Saved draft cleared.');
    } catch {
      setMessage('Could not clear browser storage.');
    }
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
  const lineField = config.fields.find(item => ['expenses', 'people', 'stops', 'documents', 'items', 'customItems'].includes(item.name));

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-6">
        <div className={`mb-2 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold uppercase ${darkMode ? 'bg-sky-500/20 text-sky-200' : 'bg-sky-50 text-sky-700'}`}>
          <Plane className="h-4 w-4" /> Travel Tools
        </div>
        <h1 className={`text-3xl font-extrabold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{config.title}</h1>
        <p className={`mt-2 max-w-3xl text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{config.subtitle}</p>
        <p className={`mt-3 rounded-2xl border p-3 text-sm ${darkMode ? 'border-amber-500/30 bg-amber-500/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>{config.note || travelDisclaimer}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.9fr)]">
        <section className={`rounded-2xl border p-4 sm:p-5 ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-sky-100 bg-white'}`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Travel details</h2>
            {config.storageKey && <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Saved in this browser only.</span>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {config.fields.map(item => (
              <label key={item.name} className={item.type === 'textarea' ? 'sm:col-span-2' : ''}>
                <span className={`mb-1 block text-sm font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{item.label}{item.required ? ' *' : ''}</span>
                {item.type === 'textarea' ? (
                  <textarea value={values[item.name] || ''} onChange={event => update(item.name, event.target.value)} placeholder={item.placeholder} className={`min-h-[96px] w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500 ${darkMode ? 'border-gray-700 bg-gray-900 text-white' : 'border-sky-200 bg-white text-gray-900'}`} />
                ) : item.type === 'select' ? (
                  <select value={values[item.name] || ''} onChange={event => update(item.name, event.target.value)} className={`w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500 ${darkMode ? 'border-gray-700 bg-gray-900 text-white' : 'border-sky-200 bg-white text-gray-900'}`}>
                    {(item.options || []).map(option => <option key={option} value={option}>{option}</option>)}
                  </select>
                ) : (
                  <input type={item.type || 'text'} value={values[item.name] || ''} onChange={event => update(item.name, event.target.value)} placeholder={item.placeholder} className={`w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500 ${darkMode ? 'border-gray-700 bg-gray-900 text-white' : 'border-sky-200 bg-white text-gray-900'}`} />
                )}
              </label>
            ))}
          </div>
          {lineField && (
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => update(lineField.name, `${values[lineField.name] ? `${values[lineField.name]}\n` : ''}Sample | 100 | food | note`)} className="rounded-xl bg-sky-600 px-3 py-2 text-sm font-bold text-white">Add row</button>
              <button type="button" onClick={() => update(lineField.name, (values[lineField.name] || '').split('\n').slice(0, -1).join('\n'))} className={`rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200' : 'bg-sky-50 text-sky-700'}`}>Remove last row</button>
            </div>
          )}
          {errors.length > 0 && (
            <div className={`mt-4 rounded-xl border p-3 text-sm ${darkMode ? 'border-red-500/30 bg-red-500/10 text-red-100' : 'border-red-200 bg-red-50 text-red-700'}`}>
              {errors.slice(0, 5).map(error => <div key={error}>{error}</div>)}
            </div>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            {config.storageKey && (
              <>
                <button type="button" onClick={save} className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-bold text-white hover:bg-sky-700"><Save className="h-4 w-4" />Save draft</button>
                <button type="button" onClick={clear} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-sky-50 text-sky-700 hover:bg-sky-100'}`}><Trash2 className="h-4 w-4" />Clear saved</button>
              </>
            )}
            <button type="button" onClick={() => { setValues(initialValues); setMessage('Form reset.'); }} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}><RotateCcw className="h-4 w-4" />Reset</button>
          </div>
        </section>

        <aside className={`rounded-2xl border p-4 sm:p-5 lg:sticky lg:top-24 lg:self-start ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-sky-100 bg-white'}`}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Travel preview</h2>
            <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{edited.length} chars</span>
          </div>
          {checklistStats.total > 0 && (
            <div className={`mb-4 rounded-2xl border p-3 ${darkMode ? 'border-gray-700 bg-gray-900/70' : 'border-sky-100 bg-sky-50'}`}>
              <div className="mb-2 flex items-center justify-between text-sm font-bold">
                <span className={darkMode ? 'text-gray-100' : 'text-gray-800'}>Checklist progress</span>
                <span className={darkMode ? 'text-sky-200' : 'text-sky-700'}>{checklistStats.percent}%</span>
              </div>
              <div className={`h-2 overflow-hidden rounded-full ${darkMode ? 'bg-gray-700' : 'bg-white'}`}>
                <div className="h-full rounded-full bg-sky-600" style={{ width: `${checklistStats.percent}%` }} />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => setEdited(current => current.replace('- [ ]', '- [x]'))} className="rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-bold text-white">Check next</button>
                <button type="button" onClick={() => setEdited(current => current.replace('- [x]', '- [ ]'))} className={`rounded-xl px-3 py-1.5 text-xs font-bold ${darkMode ? 'bg-gray-800 text-gray-200' : 'bg-white text-sky-700'}`}>Uncheck one</button>
                <button type="button" onClick={() => setEdited(current => current.replace(/- \[x\]/gi, '- [ ]'))} className={`rounded-xl px-3 py-1.5 text-xs font-bold ${darkMode ? 'bg-gray-800 text-gray-200' : 'bg-white text-sky-700'}`}>Clear checks</button>
              </div>
            </div>
          )}
          <textarea aria-label={`${config.title} editable result`} value={edited} onChange={event => setEdited(event.target.value)} className={`min-h-[420px] w-full rounded-2xl border p-4 text-sm leading-6 outline-none focus:ring-2 focus:ring-sky-500 ${darkMode ? 'border-gray-700 bg-gray-950 text-gray-100' : 'border-sky-100 bg-sky-50/60 text-gray-800'}`} />
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" onClick={copy} className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-3 py-2 text-sm font-bold text-white hover:bg-sky-700"><Copy className="h-4 w-4" />Copy</button>
            <button type="button" onClick={() => downloadFile(`${slugify(config.title)}.txt`, edited, 'text/plain')} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-sky-50 text-sky-700 hover:bg-sky-100'}`}><Download className="h-4 w-4" />TXT</button>
            {config.csv ? (
              <button type="button" onClick={() => downloadFile(`${slugify(config.title)}.csv`, config.csv?.(values) || '', 'text/csv')} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-sky-50 text-sky-700 hover:bg-sky-100'}`}><Download className="h-4 w-4" />CSV</button>
            ) : (
              <button type="button" onClick={() => downloadFile(`${slugify(config.title)}.html`, config.html ? config.html(values, edited) : asHtml(config.title, edited), 'text/html')} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-sky-50 text-sky-700 hover:bg-sky-100'}`}><Download className="h-4 w-4" />HTML</button>
            )}
            <button type="button" onClick={print} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${darkMode ? 'bg-gray-900 text-gray-200 hover:bg-gray-700' : 'bg-sky-50 text-sky-700 hover:bg-sky-100'}`}><Printer className="h-4 w-4" />Print</button>
          </div>
          {message && <p className={`mt-3 text-sm ${darkMode ? 'text-sky-200' : 'text-sky-700'}`}>{message}</p>}
        </aside>
      </div>
      <InfoSections />
    </div>
  );
}

function InfoSections() {
  const { darkMode } = useApp();
  const cards = [
    ['How to use', ['Enter destination, dates, costs, travelers, or checklist details.', 'Review and edit the live travel preview.', 'Copy, download, print, export CSV, or save supported drafts locally.']],
    ['Logic used', ['Calculators use transparent formulas from your inputs.', 'Planners use local templates and datasets only.', 'Live prices, maps, weather, visa rules, and rates need backend/API integrations.']],
    ['Travel tips', ['Verify bookings and official rules before travel.', 'Export backups for expenses and documents.', 'Keep offline copies of emergency contacts and map links.']],
  ];
  return (
    <div className="mt-8 grid gap-4 md:grid-cols-3">
      {cards.map(([title, items]) => (
        <div key={title as string} className={`rounded-2xl border p-5 ${darkMode ? 'border-gray-700 bg-gray-800 text-gray-300' : 'border-sky-100 bg-white text-gray-700'}`}>
          <h2 className={`mb-3 text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{title as string}</h2>
          <ul className="space-y-2 text-sm">{(items as string[]).map(item => <li key={item} className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" /><span>{item}</span></li>)}</ul>
        </div>
      ))}
    </div>
  );
}

function make(title: string, subtitle: string, fields: Field[], initial: Values, required: string[], render: (values: Values) => string, extra: Partial<ToolConfig> = {}): ToolConfig {
  return { title, subtitle, fields, initial, required, render, ...extra };
}

const configs = {
  tripBudget: make('Trip Budget Calculator', 'Calculate total travel budget, per-person cost, per-day cost, and category breakdown.', [
    field('destination', 'Destination', 'text', undefined, true), field('travelers', 'Number of travelers', 'number'), field('days', 'Number of days', 'number'), currencyField,
    field('transport', 'Transport cost', 'number'), field('hotelNight', 'Hotel cost per night', 'number'), field('foodDay', 'Food per person per day', 'number'), field('localTransport', 'Local transport per day', 'number'),
    field('activities', 'Activities/sightseeing total', 'number'), field('shopping', 'Shopping budget', 'number'), field('visa', 'Visa/document cost', 'number'), field('insurance', 'Insurance cost', 'number'), field('misc', 'Miscellaneous cost', 'number'), field('buffer', 'Emergency buffer %', 'number'),
  ], { travelers: '2', days: '5', currency: 'INR', buffer: '10' }, ['destination'], v => {
    const travelers = Math.max(n(v.travelers), 1);
    const days = Math.max(n(v.days), 1);
    const hotel = n(v.hotelNight) * Math.max(days - 1, 0);
    const food = n(v.foodDay) * travelers * days;
    const local = n(v.localTransport) * days;
    const subtotal = n(v.transport) + hotel + food + local + n(v.activities) + n(v.shopping) + n(v.visa) + n(v.insurance) + n(v.misc);
    const buffer = subtotal * n(v.buffer) / 100;
    const total = subtotal + buffer;
    return `Trip budget for ${t(v.destination)}\n\nTotal budget: ${fmt(total, v.currency)}\nPer person: ${fmt(total / travelers, v.currency)}\nPer day: ${fmt(total / days, v.currency)}\n\nBreakdown:\nTransport: ${fmt(n(v.transport), v.currency)}\nHotel (${Math.max(days - 1, 0)} nights): ${fmt(hotel, v.currency)}\nFood: ${fmt(food, v.currency)}\nLocal transport: ${fmt(local, v.currency)}\nActivities: ${fmt(n(v.activities), v.currency)}\nShopping: ${fmt(n(v.shopping), v.currency)}\nVisa/documents: ${fmt(n(v.visa), v.currency)}\nInsurance: ${fmt(n(v.insurance), v.currency)}\nMiscellaneous: ${fmt(n(v.misc), v.currency)}\nEmergency buffer: ${fmt(buffer, v.currency)}\n\nFormula: subtotal + emergency buffer.`;
  }, { storageKey: 'travel-trip-budget' }),
  itinerary: make('Travel Itinerary Planner', 'Create a day-wise travel itinerary with morning, afternoon, evening, and night blocks.', [
    field('destination', 'Destination', 'text', undefined, true), field('startDate', 'Start date', 'date'), field('endDate', 'End date', 'date'), field('travelers', 'Travelers', 'number'),
    field('style', 'Travel style', 'select', Object.keys(itineraryTemplatesData)), field('interests', 'Interests', 'textarea'), field('startTime', 'Daily start time', 'time'), field('endTime', 'Daily end time', 'time'), field('places', 'Custom places, one per line', 'textarea'),
  ], { travelers: '2', style: 'balanced', startTime: '09:00', endTime: '21:00' }, ['destination'], v => {
    const days = daysBetween(v.startDate, v.endDate);
    const places = splitList(v.places);
    const base = itineraryTemplatesData[v.style] || itineraryTemplatesData.balanced;
    return `Day-wise itinerary for ${t(v.destination)}\nTravel style: ${t(v.style)} | Travelers: ${t(v.travelers, '1')}\n${liveDataDisclaimer}\n\n${Array.from({ length: days }, (_, i) => {
      const custom = places[i % Math.max(places.length, 1)] || base[i % base.length];
      return `Day ${i + 1}\nMorning: ${base[0]} near ${t(v.destination)}\nAfternoon: ${custom}\nEvening: ${base[2] || 'local experience'}\nNight: ${base[4] || 'dinner and rest'}\nNotes: Add bookings, travel time, and official opening hours manually.`;
    }).join('\n\n')}`;
  }, { storageKey: 'travel-itinerary', html: (_, output) => asHtml('Travel Itinerary', output) }),
  packing: make('Packing List Generator', 'Generate a packing checklist by trip type, weather, travelers, and travel mode.', [
    field('tripType', 'Trip type', 'select', Object.keys(packingChecklistData)), field('days', 'Number of days', 'number'), field('travelerType', 'Travelers', 'select', ['solo', 'couple', 'family', 'kids', 'senior citizen']), field('weather', 'Weather', 'select', ['hot', 'cold', 'rainy', 'mixed']), field('mode', 'Travel mode', 'select', ['flight', 'train', 'car', 'bus']), field('customItems', 'Custom items, one per line', 'textarea'),
  ], { tripType: 'city', days: '3', travelerType: 'solo', weather: 'mixed', mode: 'flight' }, [], v => checklist(`Packing checklist for ${t(v.tripType)} trip`, [...(packingChecklistData[v.tripType] || []), `${t(v.weather)} weather clothes`, `${t(v.mode)} travel essentials`, ...splitList(v.customItems)]), { storageKey: 'travel-packing-checklist' }),
  fuel: make('Fuel Cost Calculator', 'Calculate fuel needed and total trip fuel cost from manual distance, mileage, and price.', [
    field('distance', 'Distance', 'number'), field('distanceUnit', 'Distance unit', 'select', ['km', 'miles']), field('mileage', 'Vehicle mileage/fuel efficiency', 'number'), field('mileageUnit', 'Mileage unit', 'select', ['km/l', 'miles/gallon', 'l/100km']), field('fuelPrice', 'Fuel price per liter/gallon', 'number'), field('vehicles', 'Number of vehicles', 'number'), field('toll', 'Toll/parking optional', 'number'), currencyField,
  ], { distanceUnit: 'km', mileageUnit: 'km/l', vehicles: '1', currency: 'INR' }, [], v => {
    const distanceKm = v.distanceUnit === 'miles' ? n(v.distance) * 1.60934 : n(v.distance);
    const distanceMiles = v.distanceUnit === 'miles' ? n(v.distance) : n(v.distance) / 1.60934;
    const fuel = v.mileageUnit === 'l/100km' ? distanceKm * n(v.mileage) / 100 : v.mileageUnit === 'miles/gallon' ? distanceMiles / Math.max(n(v.mileage), 0.01) : distanceKm / Math.max(n(v.mileage), 0.01);
    const total = fuel * n(v.fuelPrice) * Math.max(n(v.vehicles), 1) + n(v.toll);
    return `Fuel needed: ${fuel.toFixed(2)} ${v.mileageUnit === 'miles/gallon' ? 'gallons' : 'liters'}\nFuel and toll cost: ${fmt(total, v.currency)}\n\nFormula changes by mileage unit and uses your manual inputs only.`;
  }),
  roadTrip: make('Road Trip Cost Calculator', 'Estimate car travel cost including fuel, tolls, hotels, food, parking, and maintenance.', [
    field('distance', 'Total distance', 'number'), field('mileage', 'Fuel mileage', 'number'), field('fuelPrice', 'Fuel price', 'number'), field('toll', 'Toll cost', 'number'), field('parking', 'Parking cost', 'number'), field('hotelNights', 'Hotel nights', 'number'), field('hotelNight', 'Hotel cost per night', 'number'), field('foodDay', 'Food cost per day per traveler', 'number'), field('travelers', 'Travelers', 'number'), field('days', 'Days', 'number'), field('maintenance', 'Vehicle maintenance buffer', 'number'), currencyField,
  ], { travelers: '2', days: '3', currency: 'INR' }, [], v => {
    const fuel = n(v.distance) / Math.max(n(v.mileage), 0.01) * n(v.fuelPrice);
    const hotel = n(v.hotelNights) * n(v.hotelNight);
    const food = n(v.foodDay) * Math.max(n(v.days), 1) * Math.max(n(v.travelers), 1);
    const total = fuel + n(v.toll) + n(v.parking) + hotel + food + n(v.maintenance);
    return `Road trip cost: ${fmt(total, v.currency)}\nPer person: ${fmt(total / Math.max(n(v.travelers), 1), v.currency)}\n\nFuel: ${fmt(fuel, v.currency)}\nToll: ${fmt(n(v.toll), v.currency)}\nParking: ${fmt(n(v.parking), v.currency)}\nHotel: ${fmt(hotel, v.currency)}\nFood: ${fmt(food, v.currency)}\nMaintenance buffer: ${fmt(n(v.maintenance), v.currency)}`;
  }),
  expense: make('Travel Expense Splitter', 'Track trip expenses and calculate who owes whom.', [
    field('trip', 'Trip name'), field('people', 'People names, one per line', 'textarea'), field('expenses', 'Expenses: paid by | amount | category | note', 'textarea'), currencyField,
  ], { people: 'Asha\nRohan\nMeera', expenses: 'Asha | 3000 | hotel | advance\nRohan | 1200 | food | lunch', currency: 'INR' }, ['people'], v => {
    const people = splitList(v.people);
    const result = settlement(people, rows(v.expenses));
    return `Expense split for ${t(v.trip, 'Trip')}\n\nTotal expense: ${fmt(result.total, v.currency)}\nEqual share: ${fmt(result.share, v.currency)}\n\nPaid amounts:\n${people.map(person => `${person}: ${fmt(result.paid[person] || 0, v.currency)}`).join('\n')}\n\nBalances:\n${result.balances.map(item => `${item.person}: ${fmt(item.balance, v.currency)} ${item.balance >= 0 ? 'to receive' : 'to pay'}`).join('\n')}\n\nSettlement:\n${result.lines.length ? result.lines.map(line => line.replace(/: ([0-9.]+)/, (_, amount) => `: ${fmt(Number(amount), v.currency)}`)).join('\n') : 'All settled.'}`;
  }, { storageKey: 'travel-expense-splitter', csv: v => csvFromRows([['paid by', 'amount', 'category', 'note'], ...rows(v.expenses)]) }),
  hotel: make('Hotel Checklist Generator', 'Generate and save a hotel booking checklist.', [
    field('tripType', 'Trip type', 'select', ['family', 'couple', 'business', 'solo', 'honeymoon', 'budget', 'luxury']), field('duration', 'Stay duration', 'number'), field('preferences', 'Important preferences', 'textarea'), field('budget', 'Budget range'), field('location', 'Location preference'),
  ], { tripType: 'family' }, [], v => checklist(`Hotel checklist for ${t(v.tripType)} stay`, [...hotelChecklistData, ...splitList(v.preferences), `Budget range: ${t(v.budget, 'manual')}`, `Location preference: ${t(v.location, 'manual')}`]), { storageKey: 'travel-hotel-checklist' }),
  visa: make('Visa Document Checklist', 'Generate a general visa document checklist by visa type and traveler status.', [
    field('country', 'Destination country', 'text', undefined, true), field('nationality', 'Traveler nationality'), field('visaType', 'Visa type', 'select', Object.keys(visaChecklistData)), field('duration', 'Trip duration'), field('status', 'Employment status', 'select', ['student', 'salaried', 'business owner', 'freelancer', 'retired']), field('sponsored', 'Sponsored trip yes/no', 'select', ['no', 'yes']), field('customItems', 'Custom documents', 'textarea'),
  ], { visaType: 'tourist', status: 'salaried', sponsored: 'no' }, ['country'], v => checklist(`Visa checklist for ${t(v.country)} (${t(v.visaType)})`, [...(visaChecklistData[v.visaType] || []), `${t(v.status)} proof if required`, v.sponsored === 'yes' ? 'sponsor letter and sponsor financial proof' : 'self-funded financial proof', ...splitList(v.customItems), visaDisclaimer]), { storageKey: 'travel-visa-checklist', note: visaDisclaimer }),
  honeymoon: make('Honeymoon Planner', 'Create a romantic couple trip plan with local templates and manual budget.', [
    field('couple', 'Couple names'), field('budget', 'Budget', 'number'), field('days', 'Duration days', 'number'), field('season', 'Travel month/season'), field('destinationType', 'Preferred destination type', 'select', ['beach', 'mountain', 'luxury', 'adventure', 'romantic city', 'international', 'India', 'budget']), field('style', 'Travel style', 'select', ['relaxed', 'romantic', 'adventure', 'luxury', 'sightseeing']), currencyField,
  ], { days: '5', destinationType: 'beach', style: 'romantic', currency: 'INR' }, [], v => `Honeymoon plan for ${t(v.couple, 'the couple')}\n\nRecommended trip style: ${t(v.destinationType)} + ${t(v.style)}\nBudget allocation:\nStay 40%: ${fmt(n(v.budget) * 0.4, v.currency)}\nTransport 25%: ${fmt(n(v.budget) * 0.25, v.currency)}\nFood 15%: ${fmt(n(v.budget) * 0.15, v.currency)}\nActivities 15%: ${fmt(n(v.budget) * 0.15, v.currency)}\nBuffer 5%: ${fmt(n(v.budget) * 0.05, v.currency)}\n\nDay-wise idea:\n${Array.from({ length: Math.max(n(v.days), 1) }, (_, i) => `Day ${i + 1}: relaxed breakfast, couple photo stop, signature experience, romantic dinner`).join('\n')}\n\nPacking suggestions: dinner outfits, documents, camera, medicine kit, chargers.\nRomantic activity ideas: sunset walk, private dinner, spa, scenic viewpoint.\n${liveDataDisclaimer}`, { html: (_, output) => asHtml('Honeymoon Planner', output) }),
  weekend: make('Weekend Trip Planner', 'Plan a short 1-3 day weekend trip.', [field('start', 'Start city'), field('destination', 'Destination'), field('days', 'Number of days', 'select', ['1', '2', '3']), field('budget', 'Budget', 'number'), field('style', 'Travel style', 'select', ['relaxing', 'adventure', 'food', 'family', 'couple', 'road trip']), field('mode', 'Transport mode'), currencyField], { days: '2', style: 'relaxing', currency: 'INR' }, [], v => `Weekend plan: ${t(v.start)} to ${t(v.destination, 'your chosen destination')}\nBudget: ${fmt(n(v.budget), v.currency)}\n\nDay 1: travel, check-in, local food, evening walk.\nDay 2: main activity, cafe/market, return buffer.\n${n(v.days) > 2 ? 'Day 3: relaxed morning, short attraction, return.\n' : ''}\nPacking essentials: ID, clothes, toiletries, charger, medicine, snacks.\nTravel tip: confirm distance/time manually because live route data needs API.`),
  destination: make('Destination Idea Generator', 'Find destination ideas from a local dataset by region, budget, season, and travel style.', [field('type', 'Travel type', 'select', ['honeymoon', 'family', 'solo', 'friends', 'adventure', 'spiritual', 'budget', 'luxury']), field('region', 'Preferred region', 'select', ['India', 'Asia', 'Europe', 'global', 'custom']), field('season', 'Season', 'select', ['summer', 'winter', 'monsoon', 'spring']), field('budget', 'Budget level', 'select', ['low', 'medium', 'premium', 'luxury']), field('interests', 'Interests')], { type: 'family', region: 'India', season: 'winter', budget: 'medium' }, [], v => `Destination ideas for ${t(v.type)} travel\n${liveDataDisclaimer}\n\n${(destinationIdeasData[v.region] || destinationIdeasData.global).concat(splitList(v.interests).map(item => `${item} themed custom idea`)).slice(0, 10).map((idea, i) => `${i + 1}. ${idea}\nBest for: ${t(v.type)} | Suggested duration: 3-6 days | Budget: ${t(v.budget)}\nTravel note: verify weather, safety, and prices before booking.`).join('\n\n')}`),
  route: make('Travel Route Planner', 'Create a route sequence and encoded Google Maps multi-stop link.', [field('start', 'Start location', 'text', undefined, true), field('stops', 'Stops list, one per line', 'textarea'), field('end', 'End location', 'text', undefined, true), field('mode', 'Travel mode', 'select', ['car', 'train', 'bus', 'flight', 'walking']), field('notes', 'Notes per stop', 'textarea')], { mode: 'car' }, ['start', 'end'], v => `Route order:\nStart: ${t(v.start)}\n${splitList(v.stops).map((stop, i) => `Stop ${i + 1}: ${stop}`).join('\n')}\nEnd: ${t(v.end)}\n\nMap link:\n${mapLink(t(v.start), t(v.end), v.stops, v.mode === 'car' ? 'driving' : v.mode)}\n\nStop notes:\n${t(v.notes, 'Add manual distance, timing, food, and fuel notes.')}\n\n${liveDataDisclaimer}`),
  countdown: make('Travel Countdown Generator', 'Create a live countdown to a trip date.', [field('trip', 'Trip name'), field('date', 'Start date', 'date', undefined, true), field('time', 'Start time', 'time'), field('destination', 'Destination'), field('style', 'Style', 'select', ['fun', 'romantic', 'family', 'professional', 'simple'])], { style: 'fun' }, ['date'], v => {
    const target = new Date(`${v.date}T${v.time || '00:00'}`).getTime();
    const diff = target - Date.now();
    if (!Number.isFinite(diff) || diff <= 0) return `Trip started: ${t(v.trip, 'Your trip')} to ${t(v.destination)}.\nHave a safe journey.`;
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor(diff % 86400000 / 3600000);
    const minutes = Math.floor(diff % 3600000 / 60000);
    const seconds = Math.floor(diff % 60000 / 1000);
    return `${t(v.trip, 'Vacation')} countdown\nDestination: ${t(v.destination)}\n\n${days} days, ${hours} hours, ${minutes} minutes, ${seconds} seconds left.\n\nMessage: ${days} days to go for ${t(v.destination, 'the trip')}!\n\nHTML snippet:\n<div data-trip-countdown="${escapeHtml(t(v.date))}">${days} days to go</div>`;
  }),
  savings: make('Travel Savings Planner', 'Plan monthly and weekly saving targets for a trip.', [field('target', 'Target trip budget', 'number'), field('current', 'Current savings', 'number'), field('date', 'Trip date', 'date'), field('monthly', 'Monthly saving ability', 'number'), currencyField], { currency: 'INR' }, [], v => {
    const months = Math.max(Math.ceil((new Date(v.date).getTime() - Date.now()) / 2629800000), 1);
    const remaining = Math.max(n(v.target) - n(v.current), 0);
    const required = remaining / months;
    return `Remaining amount: ${fmt(remaining, v.currency)}\nMonths left: ${months}\nRequired monthly saving: ${fmt(required, v.currency)}\nWeekly saving target: ${fmt(required / 4.345, v.currency)}\nSavings gap: ${fmt(Math.max(required - n(v.monthly), 0), v.currency)}\nStatus: ${n(v.monthly) >= required ? 'Current plan is enough.' : 'Increase savings or reduce trip budget.'}`;
  }),
  currency: make('Travel Currency Calculator', 'Estimate foreign currency conversion manually with forex markup and card fees.', [field('home', 'Home currency'), field('dest', 'Destination currency'), field('amount', 'Amount', 'number'), field('rate', 'Exchange rate manual input', 'number'), field('markup', 'Forex markup %', 'number'), field('cardFee', 'ATM/card fee %', 'number'), field('fixedFee', 'Fixed fee', 'number')], { rate: '1', markup: '0', cardFee: '0' }, [], v => {
    const converted = n(v.amount) * n(v.rate);
    const markup = converted * n(v.markup) / 100;
    const fee = converted * n(v.cardFee) / 100 + n(v.fixedFee);
    return `Manual conversion: ${n(v.amount).toFixed(2)} ${t(v.home)} = ${converted.toFixed(2)} ${t(v.dest)}\nMarkup cost: ${markup.toFixed(2)} ${t(v.dest)}\nCard/ATM fee: ${fee.toFixed(2)} ${t(v.dest)}\nFinal amount after fees: ${(converted - markup - fee).toFixed(2)} ${t(v.dest)}\n\nLive rates require API integration.`;
  }, { note: liveDataDisclaimer }),
  insurance: make('Travel Insurance Checklist', 'Create a travel insurance buying checklist.', [field('tripType', 'Trip type', 'select', ['domestic', 'international', 'adventure', 'family', 'senior citizen', 'student', 'business']), field('duration', 'Duration'), field('travelers', 'Travelers', 'number'), field('risks', 'Risk factors', 'textarea')], { tripType: 'international', travelers: '2' }, [], v => checklist(`Travel insurance checklist for ${t(v.tripType)} trip`, [...travelInsuranceChecklistData, ...splitList(v.risks), 'Not insurance advice. Compare policy terms carefully.']), { storageKey: 'travel-insurance-checklist' }),
  flight: make('Flight Packing Checklist', 'Generate a flight-specific packing checklist.', [field('type', 'Flight type', 'select', ['domestic', 'international', 'long-haul', 'budget airline']), field('cabin', 'Cabin baggage yes/no', 'select', ['yes', 'no']), field('checkin', 'Check-in baggage yes/no', 'select', ['yes', 'no']), field('travelers', 'Travelers', 'select', ['solo', 'couple', 'family', 'kids']), field('duration', 'Duration')], { type: 'domestic', cabin: 'yes', checkin: 'yes' }, [], v => checklist(`Flight packing checklist (${t(v.type)})`, ['passport/ID', 'tickets/boarding pass', 'visa if international', 'power bank rules note', 'liquids rule note', 'medications', 'neck pillow', 'earphones', 'chargers', 'snacks', 'important documents', 'baggage tags']), { storageKey: 'travel-flight-checklist' }),
  train: make('Train Travel Checklist', 'Generate a train journey checklist.', [field('duration', 'Journey duration'), field('travelers', 'Travelers'), field('class', 'Sleeper/AC/general'), field('overnight', 'Overnight journey yes/no', 'select', ['no', 'yes']), field('food', 'Food needed yes/no', 'select', ['yes', 'no'])], { overnight: 'yes', food: 'yes' }, [], () => checklist('Train travel checklist', ['ticket/PNR', 'ID proof', 'water', 'snacks/meal', 'blanket/shawl', 'lock/chain', 'charger', 'medicine', 'hygiene items', 'entertainment', 'cash', 'platform/station timing'])),
  international: make('International Travel Checklist', 'Generate international travel document and packing checklist.', [field('country', 'Destination country'), field('duration', 'Duration'), field('purpose', 'Purpose', 'select', ['tourism', 'business', 'study', 'family visit']), field('first', 'First international trip yes/no', 'select', ['no', 'yes'])], { purpose: 'tourism', first: 'no' }, [], v => checklist(`International travel checklist for ${t(v.country)}`, ['passport validity', 'visa', 'flight tickets', 'hotel booking', 'travel insurance', 'forex/card', 'SIM/eSIM', 'power adapter', 'vaccination/health docs if needed', 'emergency contacts', 'embassy contact', 'copies of documents', visaDisclaimer]), { storageKey: 'travel-international-checklist', note: visaDisclaimer }),
  family: make('Family Trip Planner', 'Plan a family-friendly trip.', [field('destination', 'Destination'), field('adults', 'Adults', 'number'), field('children', 'Children', 'number'), field('seniors', 'Seniors', 'number'), field('days', 'Days', 'number'), field('budget', 'Budget', 'number'), field('interests', 'Interests', 'textarea'), field('pace', 'Travel pace', 'select', ['slow', 'balanced', 'packed']), currencyField], { adults: '2', children: '1', seniors: '0', days: '4', pace: 'balanced', currency: 'INR' }, [], v => `Family trip plan for ${t(v.destination)}\nTravelers: ${n(v.adults) + n(v.children) + n(v.seniors)} | Pace: ${t(v.pace)}\nBudget estimate: ${fmt(n(v.budget), v.currency)}\n\nItinerary: kid-friendly mornings, rest breaks, safe evening activities.\nPacking: medicine, snacks, documents, chargers, comfort items.\nSafety tips: save hotel address, emergency contacts, and offline map links.`),
  couple: make('Couple Trip Planner', 'Create a romantic couple travel plan.', [field('destination', 'Destination'), field('days', 'Days', 'number'), field('budget', 'Budget', 'number'), field('style', 'Style', 'select', ['romantic', 'adventure', 'luxury', 'budget', 'nature', 'city']), field('occasion', 'Special occasion', 'select', ['honeymoon', 'anniversary', 'birthday', 'proposal', 'normal trip']), currencyField], { days: '4', style: 'romantic', occasion: 'normal trip', currency: 'INR' }, [], v => `Couple trip plan for ${t(v.destination)}\nOccasion: ${t(v.occasion)} | Style: ${t(v.style)}\nBudget: ${fmt(n(v.budget), v.currency)}\n\nItinerary: scenic morning, signature local experience, relaxed afternoon, dinner date.\nRomantic activities: sunset viewpoint, photos, cafe hopping, spa, handwritten note.\nPhoto ideas: hands-in-frame, walking shot, landmark portrait, meal memory.`),
  solo: make('Solo Travel Planner', 'Plan a solo trip with safety and emergency preparation.', [field('destination', 'Destination'), field('days', 'Days', 'number'), field('budget', 'Budget', 'number'), field('style', 'Travel style'), field('safety', 'Safety priority', 'select', ['normal', 'high']), field('interests', 'Interests'), currencyField], { days: '3', safety: 'high', currency: 'INR' }, [], v => `Solo trip plan for ${t(v.destination)}\nBudget: ${fmt(n(v.budget), v.currency)} | Safety priority: ${t(v.safety)}\n\nItinerary: public areas in daytime, verified stays, one main activity per day, early return buffer.\nSafety checklist: share itinerary, save emergency contacts, keep cash/card split, avoid risky late travel.\nPacking: light bag, medicine, lock, power bank, offline documents.`),
  business: make('Business Travel Checklist', 'Create a work trip packing and document checklist.', [field('destination', 'Destination'), field('days', 'Number of days', 'number'), field('meeting', 'Meeting type', 'select', ['conference', 'client meeting', 'sales visit', 'training', 'interview']), field('scope', 'Domestic/international'), field('presentation', 'Presentation needed yes/no', 'select', ['yes', 'no'])], { meeting: 'client meeting', presentation: 'yes' }, [], v => checklist(`Business travel checklist for ${t(v.destination)}`, ['laptop', 'charger', 'business cards', v.presentation === 'yes' ? 'presentation and backup copy' : 'meeting notes', 'documents', 'formal outfits', 'hotel confirmation', 'transport plan', 'expense receipts folder', 'travel policy', 'passport/visa if international']), { storageKey: 'travel-business-checklist' }),
  documents: make('Travel Document Organizer', 'Track travel documents, expiry dates, and ready status locally.', [field('tripType', 'Trip type'), field('travelers', 'Travelers'), field('destination', 'Destination'), field('documents', 'Documents: name | expiry date | ready yes/no | note', 'textarea')], { documents: 'Passport | 2030-01-01 | yes | copy saved\nVisa | 2026-12-01 | no | check embassy site' }, [], v => {
    const today = Date.now();
    return `Travel document organizer for ${t(v.destination)}\n\n${rows(v.documents).map(row => {
      const days = row[1] ? Math.ceil((new Date(row[1]).getTime() - today) / 86400000) : 9999;
      return `- ${row[0]} | Expiry: ${row[1] || 'not set'} | Ready: ${row[2] || 'no'} | ${days < 180 ? 'Warning: check validity.' : 'Validity looks okay from entered date.'} | ${row[3] || ''}`;
    }).join('\n')}`;
  }, { storageKey: 'travel-document-organizer', csv: v => csvFromRows([['document', 'expiry', 'ready', 'note'], ...rows(v.documents)]) }),
  emergency: make('Emergency Contact Card Generator', 'Generate a printable travel emergency contact card.', [field('name', 'Traveler name', 'text', undefined, true), field('blood', 'Blood group'), field('contact', 'Emergency contact name'), field('phone', 'Emergency contact phone'), field('address', 'Hotel/address'), field('medical', 'Medical notes'), field('insurance', 'Insurance number'), field('embassy', 'Embassy/contact'), field('destination', 'Trip destination'), field('style', 'Language style', 'select', ['simple', 'detailed'])], { style: 'simple' }, ['name'], v => `Emergency contact card\n\nTraveler: ${t(v.name)}\nDestination: ${t(v.destination)}\nBlood group: ${t(v.blood, 'Not provided')}\nEmergency contact: ${t(v.contact)} - ${t(v.phone)}\nHotel/address: ${t(v.address)}\nMedical notes: ${t(v.medical, 'None provided')}\nInsurance: ${t(v.insurance, 'Not provided')}\nEmbassy/local contact: ${t(v.embassy, 'Verify official contact')}\n\nPhone note version:\nIf found, please contact ${t(v.contact)} at ${t(v.phone)}.`, { html: (_, output) => asHtml('Emergency Contact Card', output) }),
  journal: make('Travel Journal Prompt Generator', 'Generate travel diary and memory prompts.', [field('destination', 'Destination'), field('type', 'Trip type'), field('mood', 'Mood', 'select', ['reflective', 'fun', 'romantic', 'adventure', 'spiritual', 'family']), field('count', 'Number of prompts', 'select', ['10', '20', '30'])], { mood: 'reflective', count: '10' }, [], v => Array.from({ length: n(v.count, 10) }, (_, i) => `${i + 1}. What did ${t(v.destination, 'this place')} make you notice about ${t(v.mood)} travel today?`).join('\n')),
  caption: make('Travel Caption Generator', 'Generate travel captions for social media.', [field('destination', 'Destination'), field('type', 'Travel type', 'select', ['beach', 'mountain', 'city', 'road trip', 'honeymoon', 'family', 'solo', 'adventure']), field('tone', 'Tone', 'select', ['funny', 'romantic', 'luxury', 'short', 'inspirational', 'Hinglish']), field('platform', 'Platform', 'select', ['Instagram', 'Facebook', 'TikTok', 'WhatsApp'])], { type: 'city', tone: 'short', platform: 'Instagram' }, [], v => `Travel captions for ${t(v.destination)}\n\n${Array.from({ length: 20 }, (_, i) => `${i + 1}. ${t(v.destination, 'This place')} moments, ${t(v.tone)} memories, and a little more wander in the heart.`).join('\n')}\n\nCTA lines:\n- Save this for your next trip.\n- Who is coming here with you?`),
  hashtag: make('Travel Hashtag Generator', 'Generate travel hashtags from local templates.', [field('destination', 'Destination'), field('type', 'Travel type'), field('platform', 'Platform'), field('style', 'Style', 'select', ['popular', 'niche', 'couple', 'luxury', 'adventure', 'India']), field('count', 'Number', 'select', ['10', '20', '50'])], { style: 'popular', count: '20' }, [], v => Array.from({ length: n(v.count, 20) }, (_, i) => `#${slugify(`${t(v.destination, 'travel')} ${t(v.type, 'trip')} ${t(v.style)} ${i + 1}`).replace(/-/g, '')}`).join(' ')),
  photo: make('Travel Photo Shot List', 'Generate a vacation photography checklist.', [field('type', 'Destination type', 'select', ['beach', 'mountain', 'city', 'heritage', 'religious', 'honeymoon', 'family', 'road trip']), field('camera', 'Camera type', 'select', ['phone', 'DSLR', 'drone', 'action camera']), field('style', 'Style', 'select', ['cinematic', 'candid', 'Instagram', 'documentary', 'family memories'])], { type: 'city', camera: 'phone', style: 'candid' }, [], v => checklist(`Travel photo shot list (${t(v.type)} / ${t(v.style)})`, [...photoShotListData, `${t(v.camera)} setup shot`, 'golden hour notes']), { storageKey: 'travel-photo-shot-list' }),
  camping: make('Camping Checklist Generator', 'Generate camping packing checklist.', [field('type', 'Camping type', 'select', ['tent camping', 'car camping', 'trekking', 'family camping', 'winter camping']), field('days', 'Number of days', 'number'), field('weather', 'Weather'), field('cooking', 'Cooking needed yes/no', 'select', ['yes', 'no'])], { type: 'tent camping', cooking: 'yes' }, [], v => checklist(`Camping checklist for ${t(v.type)}`, [...packingChecklistData.camping, v.cooking === 'yes' ? 'camping stove and cooking fuel' : 'ready-to-eat meals', `${t(v.weather, 'mixed')} weather gear`]), { storageKey: 'travel-camping-checklist' }),
  beach: make('Beach Trip Checklist', 'Generate beach vacation packing checklist.', [field('days', 'Days', 'number'), field('travelers', 'Travelers'), field('kids', 'Kids yes/no', 'select', ['no', 'yes']), field('water', 'Water activities yes/no', 'select', ['yes', 'no'])], { kids: 'no', water: 'yes' }, [], v => checklist('Beach trip checklist', [...packingChecklistData.beach, v.kids === 'yes' ? 'beach toys and kids snacks' : 'light day bag', v.water === 'yes' ? 'water activity clothes and waterproof pouch' : 'casual beach walk items']), { storageKey: 'travel-beach-checklist' }),
  mountain: make('Mountain Trip Checklist', 'Generate mountain or hill station packing checklist.', [field('weather', 'Weather', 'select', ['cold', 'rainy', 'snowy', 'mixed']), field('trekking', 'Trekking yes/no', 'select', ['no', 'yes']), field('days', 'Days', 'number'), field('travelers', 'Travelers')], { weather: 'cold', trekking: 'no' }, [], v => checklist('Mountain trip checklist', [...packingChecklistData.mountain, v.trekking === 'yes' ? 'trekking pole and trail snacks' : 'comfortable walking shoes', `${t(v.weather)} weather prep`]), { storageKey: 'travel-mountain-checklist' }),
  pilgrimage: make('Pilgrimage Trip Planner', 'Plan a religious or spiritual trip.', [field('destination', 'Destination/temple/place'), field('days', 'Number of days', 'number'), field('travelers', 'Travelers', 'number'), field('seniors', 'Seniors included yes/no', 'select', ['no', 'yes']), field('mode', 'Travel mode'), field('rituals', 'Ritual/visit preferences'), field('budget', 'Budget', 'number'), currencyField], { days: '2', travelers: '2', seniors: 'no', currency: 'INR' }, [], v => `Pilgrimage plan for ${t(v.destination)}\nBudget estimate: ${fmt(n(v.budget), v.currency)}\n\nDay-wise plan:\n${Array.from({ length: Math.max(n(v.days), 1) }, (_, i) => `Day ${i + 1}: early darshan/visit, rest break, local meal, evening prayer or nearby visit.`).join('\n')}\n\nEssentials: ID proof, simple clothing, water, medicines, cash, ritual items.\nSenior-friendly tips: ${v.seniors === 'yes' ? 'keep wheelchair/access info, avoid peak queues, add rest time.' : 'keep comfortable walking pace.'}\nDress/ritual notes: ${t(v.rituals, 'Verify local rules before visiting.')}`),
  meal: make('Travel Meal Planner', 'Plan travel meals and snacks.', [field('type', 'Trip type', 'select', ['road trip', 'train', 'flight', 'camping', 'family', 'kids', 'budget']), field('days', 'Days', 'number'), field('travelers', 'Travelers', 'number'), field('diet', 'Diet', 'select', Object.keys(travelMealData)), field('cooking', 'Cooking access', 'select', ['none', 'hotel kettle', 'kitchen', 'camping stove']), field('budget', 'Budget estimate', 'number'), currencyField], { type: 'road trip', diet: 'vegetarian', cooking: 'none', days: '2', travelers: '2', currency: 'INR' }, [], v => `Travel meal plan\nTrip type: ${t(v.type)} | Diet: ${t(v.diet)} | Cooking: ${t(v.cooking)}\nBudget estimate: ${fmt(n(v.budget), v.currency)}\n\nMeal ideas:\n${(travelMealData[v.diet] || travelMealData.normal).map(item => `- ${item}`).join('\n')}\n\nGrocery/snack list: water, fruit, dry snacks, napkins, reusable bottle.\nStorage tips: keep dry food separate, avoid leaky containers, carry small trash bags.`),
  map: make('Travel Map Link Generator', 'Generate encoded Google Maps search, directions, or multi-stop links.', [field('place', 'Place name or address'), field('type', 'Map type', 'select', ['search link', 'directions link', 'multi-stop route']), field('start', 'Start location'), field('stops', 'Stops optional, one per line', 'textarea'), field('destination', 'Destination'), field('mode', 'Travel mode', 'select', ['driving', 'walking', 'bicycling', 'transit'])], { type: 'search link', mode: 'driving' }, [], v => {
    const link = v.type === 'search link' ? mapLink(t(v.place || v.destination)) : mapLink(t(v.start), t(v.destination || v.place), v.type === 'multi-stop route' ? v.stops : '', v.mode);
    return `Map link:\n${link}\n\nRoute summary:\nStart: ${t(v.start, 'not required for search')}\nStops: ${splitList(v.stops).join(' -> ') || 'none'}\nDestination/place: ${t(v.destination || v.place)}\nMode: ${t(v.mode)}\n\nLive distance and time are not calculated without Maps/Distance API.`;
  }, { note: liveDataDisclaimer }),
};

export const TripBudgetCalculator = () => <TravelTool config={configs.tripBudget} />;
export const TravelItineraryPlanner = () => <TravelTool config={configs.itinerary} />;
export const PackingListGenerator = () => <TravelTool config={configs.packing} />;
export const FuelCostCalculator = () => <TravelTool config={configs.fuel} />;
export const RoadTripCostCalculator = () => <TravelTool config={configs.roadTrip} />;
export const TravelExpenseSplitter = () => <TravelTool config={configs.expense} />;
export const HotelChecklistGenerator = () => <TravelTool config={configs.hotel} />;
export const VisaDocumentChecklist = () => <TravelTool config={configs.visa} />;
export const HoneymoonPlanner = () => <TravelTool config={configs.honeymoon} />;
export const WeekendTripPlanner = () => <TravelTool config={configs.weekend} />;
export const DestinationIdeaGenerator = () => <TravelTool config={configs.destination} />;
export const TravelRoutePlanner = () => <TravelTool config={configs.route} />;
export const TravelCountdownGenerator = () => <TravelTool config={configs.countdown} />;
export const TravelSavingsPlanner = () => <TravelTool config={configs.savings} />;
export const TravelCurrencyCalculator = () => <TravelTool config={configs.currency} />;
export const TravelInsuranceChecklist = () => <TravelTool config={configs.insurance} />;
export const FlightPackingChecklist = () => <TravelTool config={configs.flight} />;
export const TrainTravelChecklist = () => <TravelTool config={configs.train} />;
export const InternationalTravelChecklist = () => <TravelTool config={configs.international} />;
export const FamilyTripPlanner = () => <TravelTool config={configs.family} />;
export const CoupleTripPlanner = () => <TravelTool config={configs.couple} />;
export const SoloTravelPlanner = () => <TravelTool config={configs.solo} />;
export const BusinessTravelChecklist = () => <TravelTool config={configs.business} />;
export const TravelDocumentOrganizer = () => <TravelTool config={configs.documents} />;
export const EmergencyContactCardGenerator = () => <TravelTool config={configs.emergency} />;
export const TravelJournalPromptGenerator = () => <TravelTool config={configs.journal} />;
export const TravelCaptionGenerator = () => <TravelTool config={configs.caption} />;
export const TravelHashtagGenerator = () => <TravelTool config={configs.hashtag} />;
export const TravelPhotoShotList = () => <TravelTool config={configs.photo} />;
export const CampingChecklistGenerator = () => <TravelTool config={configs.camping} />;
export const BeachTripChecklist = () => <TravelTool config={configs.beach} />;
export const MountainTripChecklist = () => <TravelTool config={configs.mountain} />;
export const PilgrimageTripPlanner = () => <TravelTool config={configs.pilgrimage} />;
export const TravelMealPlanner = () => <TravelTool config={configs.meal} />;
export const TravelMapLinkGenerator = () => <TravelTool config={configs.map} />;



