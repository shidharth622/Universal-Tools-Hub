import { Download, Globe2, Languages, RefreshCw, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { globalCountries } from '../../data/countries';
import { globalCurrencies } from '../../data/currencies';
import { globalLanguages } from '../../data/languages';
import { translations } from '../../data/translations';
import { downloadBlobNow } from '../../utils/download';
import LocaleSettingsModal from '../../components/global/LocaleSettingsModal';

export default function GlobalSettingsPage() {
  const app = useApp();
  const { darkMode } = app;
  const [settingsOpen, setSettingsOpen] = useState(false);
  const missingKeys = useMemo(() => {
    const englishKeys = Object.keys(translations.en || {});
    return Object.entries(translations).flatMap(([lang, table]) =>
      englishKeys.filter(key => !table[key]).map(key => ({ lang, key })),
    );
  }, []);

  const exportLocalization = () => {
    const payload = {
      preferences: {
        language: app.language,
        locale: app.locale,
        country: app.country,
        currency: app.currency,
        timezone: app.timezone,
        unitSystem: app.unitSystem,
        numberFormat: app.numberFormat,
        dateFormat: app.dateFormat,
        timeFormat: app.timeFormat,
        aiAssistantLanguage: app.aiAssistantLanguage,
        aiAssistantCurrency: app.aiAssistantCurrency,
      },
      languages: globalLanguages,
      currencies: globalCurrencies,
      countries: globalCountries,
      missingKeys,
      exportedAt: new Date().toISOString(),
    };
    downloadBlobNow(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }), 'global-localization-settings.json');
  };

  return (
    <div className={`min-h-screen pt-20 ${darkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-950'}`}>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-black uppercase tracking-wide text-cyan-500">
              <Globe2 className="h-3.5 w-3.5" /> Global-ready
            </div>
            <h1 className="text-3xl font-black">Global Localization Settings</h1>
            <p className={`mt-2 max-w-3xl text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              Manage global language, country, currency, number/date/time format, timezone, units, assistant preferences, and backend exchange-rate status.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setSettingsOpen(true)} className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-sm font-bold text-white">
              <RefreshCw className="h-4 w-4" /> Open settings
            </button>
            <button type="button" onClick={exportLocalization} className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-bold ${darkMode ? 'border-white/10 bg-white/10' : 'border-slate-200 bg-white'}`}>
              <Download className="h-4 w-4" /> Export JSON
            </button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          {[
            ['Languages', globalLanguages.filter(item => item.enabled).length],
            ['Currencies', globalCurrencies.filter(item => item.enabled).length],
            ['Countries', globalCountries.length],
            ['Missing keys', missingKeys.length],
          ].map(([label, value]) => (
            <div key={label} className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-slate-200 bg-white'}`}>
              <div className="text-2xl font-black text-cyan-500">{value}</div>
              <div className={`text-xs font-bold uppercase tracking-wide ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{label}</div>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-slate-200 bg-white'}`}>
            <div className="mb-3 flex items-center gap-2">
              <Languages className="h-5 w-5 text-cyan-500" />
              <h2 className="text-xl font-black">Current User Locale</h2>
            </div>
            <dl className="grid gap-2 text-sm sm:grid-cols-2">
              {[
                ['Language', app.language],
                ['Locale', app.locale],
                ['Country', app.country],
                ['Currency', app.currency],
                ['Timezone', app.timezone],
                ['Unit system', app.unitSystem],
                ['Number format', app.numberFormat],
                ['Date/time', `${app.dateFormat} / ${app.timeFormat}`],
                ['Assistant', `${app.aiAssistantLanguage} / ${app.aiAssistantCurrency}`],
              ].map(([label, value]) => (
                <div key={label} className={`rounded-lg p-3 ${darkMode ? 'bg-white/[0.05]' : 'bg-slate-50'}`}>
                  <dt className="text-xs font-bold uppercase text-slate-500">{label}</dt>
                  <dd className="mt-1 font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-slate-200 bg-white'}`}>
            <div className="mb-3 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-500" />
              <h2 className="text-xl font-black">Exchange Rate Status</h2>
            </div>
            <p className={`text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{app.exchangeApiMessage}</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <div className={`rounded-lg p-3 ${darkMode ? 'bg-white/[0.05]' : 'bg-slate-50'}`}>
                <div className="text-xs font-bold uppercase text-slate-500">API status</div>
                <div className="mt-1 font-black">{app.exchangeApiStatus}</div>
              </div>
              <div className={`rounded-lg p-3 ${darkMode ? 'bg-white/[0.05]' : 'bg-slate-50'}`}>
                <div className="text-xs font-bold uppercase text-slate-500">Manual rates</div>
                <div className="mt-1 font-black">{Object.keys(app.manualExchangeRates).length}</div>
              </div>
            </div>
            <p className={`mt-4 text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Frontend never stores or exposes exchange-rate API keys. Live conversion must come from backend endpoints.</p>
          </section>
        </div>

        <section className={`mt-6 rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-slate-900/70' : 'border-slate-200 bg-white'}`}>
          <h2 className="text-xl font-black">Missing Translation Keys</h2>
          {missingKeys.length === 0 ? (
            <p className={`mt-2 text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>No missing keys against the current English fallback table.</p>
          ) : (
            <div className="mt-3 max-h-72 overflow-auto rounded-lg border border-current/10">
              <table className="w-full text-sm">
                <thead className={darkMode ? 'bg-white/[0.06]' : 'bg-slate-100'}>
                  <tr><th className="p-2 text-left">Language</th><th className="p-2 text-left">Missing key</th></tr>
                </thead>
                <tbody>
                  {missingKeys.slice(0, 200).map(item => (
                    <tr key={`${item.lang}-${item.key}`} className="border-t border-current/10">
                      <td className="p-2 font-semibold">{item.lang}</td>
                      <td className="p-2 font-mono text-xs">{item.key}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
      <LocaleSettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
