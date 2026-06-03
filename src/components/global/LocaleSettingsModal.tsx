import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { globalCurrencies } from '../../data/currencies';
import { globalLanguages } from '../../data/languages';
import CountrySelector from './CountrySelector';
import CurrencySwitcher from './CurrencySwitcher';
import LanguageSwitcher from './LanguageSwitcher';
import TimezoneSelector from './TimezoneSelector';

export default function LocaleSettingsModal({ open, onClose, firstVisit = false }: { open: boolean; onClose: () => void; firstVisit?: boolean }) {
  const app = useApp();
  const { darkMode } = app;
  if (!open) return null;
  const sampleAmount = 1234567.89;
  const sampleDate = new Date('2026-05-23T10:30:00Z');
  const close = () => {
    app.setLocaleSetupComplete(true);
    onClose();
  };
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4" onClick={close}>
      <div
        className={`max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-lg border p-5 shadow-2xl ${darkMode ? 'border-white/10 bg-slate-950 text-white' : 'border-slate-200 bg-white text-slate-950'}`}
        onClick={event => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-black">{firstVisit ? 'Choose your language and currency' : 'Global Settings'}</h2>
            <p className={`mt-1 text-sm ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
              Set language, country, currency, number/date/time format, timezone, units, and assistant preferences.
            </p>
          </div>
          <button type="button" onClick={close} className={`rounded-lg p-2 ${darkMode ? 'hover:bg-white/10' : 'hover:bg-slate-100'}`} aria-label="Close global settings">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="space-y-4">
            <LanguageSwitcher />
            <CountrySelector />
            <CurrencySwitcher />
            <TimezoneSelector />
          </div>
          <div className="space-y-4">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Number format</span>
              <select value={app.numberFormat} onChange={event => app.setNumberFormat(event.target.value as typeof app.numberFormat)} className={`w-full rounded-lg border px-3 py-2 text-sm ${darkMode ? 'border-white/10 bg-slate-900 text-white' : 'border-slate-200 bg-white'}`}>
                <option value="auto">Locale automatic</option>
                <option value="us">1,234,567.89</option>
                <option value="indian">12,34,567.89</option>
                <option value="european">1.234.567,89</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Date format</span>
              <select value={app.dateFormat} onChange={event => app.setDateFormat(event.target.value as typeof app.dateFormat)} className={`w-full rounded-lg border px-3 py-2 text-sm ${darkMode ? 'border-white/10 bg-slate-900 text-white' : 'border-slate-200 bg-white'}`}>
                <option value="auto">Locale automatic</option>
                <option value="dd-mm-yyyy">DD/MM/YYYY</option>
                <option value="mm-dd-yyyy">MM/DD/YYYY</option>
                <option value="yyyy-mm-dd">YYYY-MM-DD</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Time format</span>
              <select value={app.timeFormat} onChange={event => app.setTimeFormat(event.target.value as typeof app.timeFormat)} className={`w-full rounded-lg border px-3 py-2 text-sm ${darkMode ? 'border-white/10 bg-slate-900 text-white' : 'border-slate-200 bg-white'}`}>
                <option value="auto">Locale automatic</option>
                <option value="12">12-hour</option>
                <option value="24">24-hour</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Unit system</span>
              <select value={app.unitSystem} onChange={event => app.setUnitSystem(event.target.value as typeof app.unitSystem)} className={`w-full rounded-lg border px-3 py-2 text-sm ${darkMode ? 'border-white/10 bg-slate-900 text-white' : 'border-slate-200 bg-white'}`}>
                <option value="metric">Metric</option>
                <option value="imperial">Imperial</option>
              </select>
            </label>
          </div>
        </div>

        <div className={`mt-5 rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-white/[0.04]' : 'border-slate-200 bg-slate-50'}`}>
          <h3 className="font-black">Assistant Preferences</h3>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Assistant language</span>
              <select value={app.aiAssistantLanguage} onChange={event => app.setAiAssistantLanguage(event.target.value)} className={`w-full rounded-lg border px-3 py-2 text-sm ${darkMode ? 'border-white/10 bg-slate-900 text-white' : 'border-slate-200 bg-white'}`}>
                {globalLanguages.filter(item => item.enabled).map(item => <option key={item.code} value={item.code}>{item.nativeName} / {item.englishName}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Assistant currency</span>
              <select value={app.aiAssistantCurrency} onChange={event => app.setAiAssistantCurrency(event.target.value)} className={`w-full rounded-lg border px-3 py-2 text-sm ${darkMode ? 'border-white/10 bg-slate-900 text-white' : 'border-slate-200 bg-white'}`}>
                {globalCurrencies.filter(item => item.enabled).map(item => <option key={item.code} value={item.code}>{item.code} - {item.name}</option>)}
              </select>
            </label>
          </div>
        </div>

        <div className={`mt-5 rounded-lg border p-4 text-sm ${darkMode ? 'border-cyan-400/20 bg-cyan-400/10 text-cyan-100' : 'border-cyan-200 bg-cyan-50 text-cyan-900'}`}>
          <div className="font-bold">Preview</div>
          <div className="mt-2 grid gap-2 md:grid-cols-3">
            <div>Money: {app.formatCurrency(sampleAmount, app.currency, true)}</div>
            <div>Number: {app.formatNumber(sampleAmount)}</div>
            <div>Date/time: {app.formatDate(sampleDate)} {app.formatTime(sampleDate)}</div>
          </div>
          <p className="mt-3">{app.exchangeApiMessage}</p>
        </div>

        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" onClick={close} className="rounded-lg bg-cyan-600 px-5 py-2.5 text-sm font-bold text-white">Save settings</button>
        </div>
      </div>
    </div>
  );
}
