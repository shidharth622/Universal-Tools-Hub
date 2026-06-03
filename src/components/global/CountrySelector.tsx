import { MapPin } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { globalCountries } from '../../data/countries';

export default function CountrySelector() {
  const { darkMode, country, setCountry } = useApp();
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold">Country / Region</span>
      <div className="relative">
        <MapPin className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`} />
        <select
          value={country}
          onChange={event => setCountry(event.target.value)}
          className={`w-full rounded-lg border py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-cyan-400 ${darkMode ? 'border-white/10 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-900'}`}
        >
          {globalCountries.map(item => (
            <option key={item.countryCode} value={item.countryCode}>{item.name} ({item.defaultCurrency})</option>
          ))}
        </select>
      </div>
    </label>
  );
}
