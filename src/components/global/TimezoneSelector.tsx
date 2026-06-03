import { Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { globalCountries } from '../../data/countries';

const commonTimezones = Array.from(new Set(globalCountries.flatMap(country => country.timezones).concat([
  'UTC',
  'Europe/London',
  'Europe/Paris',
  'Asia/Kolkata',
  'Asia/Dubai',
  'Asia/Singapore',
  'Asia/Tokyo',
  'America/New_York',
  'America/Los_Angeles',
  'Australia/Sydney',
])));

export default function TimezoneSelector() {
  const { darkMode, timezone, setTimezone } = useApp();
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold">Timezone</span>
      <div className="relative">
        <Clock className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`} />
        <select
          value={timezone}
          onChange={event => setTimezone(event.target.value)}
          className={`w-full rounded-lg border py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-cyan-400 ${darkMode ? 'border-white/10 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-900'}`}
        >
          {commonTimezones.map(item => <option key={item} value={item}>{item}</option>)}
        </select>
      </div>
    </label>
  );
}
