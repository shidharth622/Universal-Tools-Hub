import { CircleDollarSign } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { globalCurrencies } from '../../data/currencies';

export default function CurrencySwitcher({ compact = false }: { compact?: boolean }) {
  const { darkMode, currency, setCurrency } = useApp();
  return (
    <label className="block">
      <span className="sr-only">Currency</span>
      <div className="relative">
        <CircleDollarSign className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`} />
        <select
          value={currency}
          onChange={event => setCurrency(event.target.value)}
          className={`${compact ? 'w-28' : 'w-full'} rounded-lg border py-2 pl-9 pr-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-cyan-400 ${darkMode ? 'border-white/10 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-900'}`}
        >
          {globalCurrencies.filter(item => item.enabled).map(item => (
            <option key={item.code} value={item.code}>{item.code} - {item.name}</option>
          ))}
        </select>
      </div>
    </label>
  );
}
