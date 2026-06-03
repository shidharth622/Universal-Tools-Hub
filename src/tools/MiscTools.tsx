import { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { ModernToolWrapper as ToolWrapper } from '../components/tools/ModernToolWrapper';
import { downloadBlobNow, downloadUrlNow, requestAdGatedDownload } from '../utils/download';
import { fetchCryptoPrices, fetchYouTubeVideoTags, type CryptoPrice } from '../utils/liveData';


// =================== TIME TOOLS ===================
export function WorldClock() {
  const [time, setTime] = useState(new Date());
  const { darkMode } = useApp();

  useEffect(() => { const t = setInterval(() => setTime(new Date()), 1000); return () => clearInterval(t); }, []);

  const zones: { city: string; tz: string; flag: string }[] = [
    { city: 'New York', tz: 'America/New_York', flag: '🇺🇸' },
    { city: 'London', tz: 'Europe/London', flag: '🇬🇧' },
    { city: 'Dubai', tz: 'Asia/Dubai', flag: '🇦🇪' },
    { city: 'Mumbai', tz: 'Asia/Kolkata', flag: '🇮🇳' },
    { city: 'Singapore', tz: 'Asia/Singapore', flag: '🇸🇬' },
    { city: 'Tokyo', tz: 'Asia/Tokyo', flag: '🇯🇵' },
    { city: 'Sydney', tz: 'Australia/Sydney', flag: '🇦🇺' },
    { city: 'Paris', tz: 'Europe/Paris', flag: '🇫🇷' },
    { city: 'São Paulo', tz: 'America/Sao_Paulo', flag: '🇧🇷' },
    { city: 'Los Angeles', tz: 'America/Los_Angeles', flag: '🇺🇸' },
    { city: 'Beijing', tz: 'Asia/Shanghai', flag: '🇨🇳' },
    { city: 'Moscow', tz: 'Europe/Moscow', flag: '🇷🇺' },
  ];

  return (
    <ToolWrapper title="World Clock" icon="🌍">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {zones.map(({ city, tz, flag }) => {
          const timeStr = time.toLocaleTimeString('en-US', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
          const dateStr = time.toLocaleDateString('en-US', { timeZone: tz, month: 'short', day: 'numeric' });
          return (
            <div key={city} className={`rounded-xl p-3 ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <div className="text-sm mb-0.5">{flag} <span className="font-medium">{city}</span></div>
              <div className="text-xl font-bold font-mono text-purple-500">{timeStr}</div>
              <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{dateStr}</div>
            </div>
          );
        })}
      </div>
    </ToolWrapper>
  );
}

export function Stopwatch() {
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [laps, setLaps] = useState<number[]>([]);
  const startRef = useRef(0);
  const rafRef = useRef<number>(0);
  const { darkMode } = useApp();

  useEffect(() => {
    if (running) {
      startRef.current = Date.now() - elapsed;
      const update = () => { setElapsed(Date.now() - startRef.current); rafRef.current = requestAnimationFrame(update); };
      rafRef.current = requestAnimationFrame(update);
    } else {
      cancelAnimationFrame(rafRef.current);
    }
    return () => cancelAnimationFrame(rafRef.current);
  }, [running]);

  const format = (ms: number) => {
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    const cs = Math.floor((ms % 1000) / 10);
    return `${h ? h + ':' : ''}${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
  };

  const reset = () => { setRunning(false); setElapsed(0); setLaps([]); };
  const lap = () => { if (running) setLaps(prev => [...prev, elapsed]); };

  return (
    <ToolWrapper title="Stopwatch" icon="⏱️">
      <div className="space-y-6">
        <div className="text-center">
          <div className={`text-6xl font-bold font-mono ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            {format(elapsed)}
          </div>
        </div>
        <div className="flex gap-3 justify-center">
          <button onClick={() => setRunning(!running)}
            className={`px-8 py-3 rounded-2xl font-bold text-white text-lg transition-all active:scale-95 ${running ? 'bg-red-500 hover:bg-red-600' : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700'}`}>
            {running ? '⏸ Pause' : elapsed > 0 ? '▶ Resume' : '▶ Start'}
          </button>
          <button onClick={lap} disabled={!running}
            className="px-6 py-3 rounded-2xl font-medium bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 disabled:opacity-50 hover:bg-gray-300 dark:hover:bg-gray-600 transition-all active:scale-95">
            🏁 Lap
          </button>
          <button onClick={reset}
            className="px-6 py-3 rounded-2xl font-medium bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 transition-all active:scale-95">
            🔄 Reset
          </button>
        </div>
        {laps.length > 0 && (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {laps.map((lap, i) => (
              <div key={i} className={`flex justify-between items-center p-3 rounded-xl text-sm ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <span className={`font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Lap {i + 1}</span>
                <span className="font-mono font-bold text-purple-500">{format(lap)}</span>
                {i > 0 && <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>+{format(lap - laps[i - 1])}</span>}
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function CountdownTimer() {
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(5);
  const [seconds, setSeconds] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { darkMode } = useApp();

  const total = hours * 3600 + minutes * 60 + seconds;

  const start = () => {
    if (remaining === 0) setRemaining(total);
    setRunning(true);
  };

  useEffect(() => {
    if (running && remaining > 0) {
      intervalRef.current = setInterval(() => {
        setRemaining(prev => {
          if (prev <= 1) { setRunning(false); return 0; }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running]);

  const reset = () => { setRunning(false); setRemaining(0); };
  const h = Math.floor(remaining / 3600);
  const m = Math.floor((remaining % 3600) / 60);
  const s = remaining % 60;
  const pct = total > 0 ? ((total - remaining) / total) * 100 : 0;

  return (
    <ToolWrapper title="Countdown Timer" icon="⏳">
      <div className="space-y-6">
        {!running && remaining === 0 && (
          <div className="grid grid-cols-3 gap-3">
            {([['Hours', hours, setHours, 23], ['Minutes', minutes, setMinutes, 59], ['Seconds', seconds, setSeconds, 59]] as [string, number, React.Dispatch<React.SetStateAction<number>>, number][]).map(([label, val, setter, max]) => (
              <div key={label} className="text-center">
                <label className={`text-xs font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{label}</label>
                <input type="number" value={val} min={0} max={max}
                  onChange={e => setter(Math.min(max, Math.max(0, parseInt(e.target.value) || 0)))}
                  className={`w-full mt-1 text-center text-2xl font-bold py-3 rounded-xl border outline-none focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
              </div>
            ))}
          </div>
        )}
        {(running || remaining > 0) && (
          <div className="text-center space-y-4">
            <div className={`text-7xl font-bold font-mono ${remaining === 0 ? 'text-red-500' : darkMode ? 'text-white' : 'text-gray-900'}`}>
              {String(h).padStart(2, '0')}:{String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}
            </div>
            {remaining === 0 && <div className="text-2xl animate-bounce">🎉 Time's Up!</div>}
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
              <div className="bg-gradient-to-r from-purple-500 to-blue-500 h-3 rounded-full transition-all" style={{ width: `${pct}%` }} />
            </div>
          </div>
        )}
        <div className="flex gap-3 justify-center">
          {!running && remaining === 0 && (
            <button onClick={start} disabled={total === 0}
              className="px-8 py-3 rounded-2xl font-bold text-white bg-gradient-to-r from-purple-600 to-blue-600 hover:opacity-90 disabled:opacity-50 transition-all active:scale-95">
              ▶ Start
            </button>
          )}
          {running && (
            <button onClick={() => setRunning(false)}
              className="px-8 py-3 rounded-2xl font-bold text-white bg-yellow-500 hover:bg-yellow-600 transition-all active:scale-95">
              ⏸ Pause
            </button>
          )}
          {!running && remaining > 0 && (
            <button onClick={() => setRunning(true)}
              className="px-8 py-3 rounded-2xl font-bold text-white bg-gradient-to-r from-purple-600 to-blue-600 hover:opacity-90 transition-all active:scale-95">
              ▶ Resume
            </button>
          )}
          {(running || remaining > 0) && (
            <button onClick={reset} className="px-6 py-3 rounded-2xl font-medium bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
              🔄 Reset
            </button>
          )}
        </div>
      </div>
    </ToolWrapper>
  );
}

export function TimezoneConverter() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 16));
  const [from, setFrom] = useState('UTC');
  const [to, setTo] = useState('America/New_York');
  const { darkMode } = useApp();

  const timezones = [
    'UTC', 'America/New_York', 'America/Los_Angeles', 'America/Chicago', 'America/Denver',
    'America/Sao_Paulo', 'Europe/London', 'Europe/Paris', 'Europe/Moscow',
    'Asia/Kolkata', 'Asia/Dubai', 'Asia/Singapore', 'Asia/Tokyo', 'Asia/Shanghai',
    'Australia/Sydney', 'Pacific/Auckland', 'Africa/Johannesburg', 'Africa/Cairo',
  ];

  const convert = () => {
    try {
      const d = new Date(date);
      return d.toLocaleString('en-US', { timeZone: to, year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true, timeZoneName: 'short' });
    } catch { return 'Invalid date'; }
  };

  return (
    <ToolWrapper title="Timezone Converter" icon="🕐">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Date & Time</label>
          <input type="datetime-local" value={date} onChange={e => setDate(e.target.value)}
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>From Timezone</label>
            <select value={from} onChange={e => setFrom(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`}>
              {timezones.map(tz => <option key={tz} value={tz}>{tz}</option>)}
            </select>
          </div>
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>To Timezone</label>
            <select value={to} onChange={e => setTo(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`}>
              {timezones.map(tz => <option key={tz} value={tz}>{tz}</option>)}
            </select>
          </div>
        </div>
        <div className="rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 p-4 text-white">
          <div className="text-sm opacity-80 mb-1">Converted Time ({to})</div>
          <div className="text-xl font-bold">{convert()}</div>
        </div>
      </div>
    </ToolWrapper>
  );
}

export function UnixTimestamp() {
  const [unix, setUnix] = useState(Math.floor(Date.now() / 1000).toString());
  const [dateInput, setDateInput] = useState(new Date().toISOString().slice(0, 19));
  const { darkMode } = useApp();

  const now = Math.floor(Date.now() / 1000);
  const fromUnix = (() => { try { return new Date(parseInt(unix) * 1000).toLocaleString(); } catch { return 'Invalid'; } })();
  const toUnix = (() => { try { return Math.floor(new Date(dateInput).getTime() / 1000).toString(); } catch { return 'Invalid'; } })();

  return (
    <ToolWrapper title="Unix Timestamp Converter" icon="🔢">
      <div className="space-y-4">
        <div className={`p-4 rounded-xl text-center ${darkMode ? 'bg-gray-700' : 'bg-purple-50'}`}>
          <div className="text-xs text-gray-400 mb-1">Current Unix Timestamp</div>
          <div className="text-3xl font-bold font-mono text-purple-600">{now}</div>
        </div>
        <div className="space-y-3">
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Unix Timestamp → Human Date</label>
            <input value={unix} onChange={e => setUnix(e.target.value)} placeholder="1700000000"
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm font-mono focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
            <div className={`mt-2 p-3 rounded-xl text-sm ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-50 text-gray-700'}`}>{fromUnix}</div>
          </div>
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Date & Time → Unix Timestamp</label>
            <input type="datetime-local" value={dateInput} onChange={e => setDateInput(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
            <div className={`mt-2 p-3 rounded-xl text-sm font-mono ${darkMode ? 'bg-gray-700 text-purple-400' : 'bg-gray-50 text-purple-600'}`}>{toUnix}</div>
          </div>
        </div>
      </div>
    </ToolWrapper>
  );
}

// =================== EDUCATION TOOLS ===================
export function UnitConverter() {
  const [value, setValue] = useState('1');
  const [category, setCategory] = useState('length');
  const [from, setFrom] = useState('meters');
  const [to, setTo] = useState('feet');
  const { darkMode } = useApp();

  const categories: Record<string, Record<string, number>> = {
    length: { meters: 1, feet: 3.28084, inches: 39.3701, km: 0.001, miles: 0.000621371, cm: 100, mm: 1000, yards: 1.09361 },
    weight: { kilograms: 1, pounds: 2.20462, ounces: 35.274, grams: 1000, 'metric tons': 0.001, 'stone': 0.157473 },
    temperature: { Celsius: 1 },
    area: { 'sq meters': 1, 'sq feet': 10.7639, 'sq km': 0.000001, acres: 0.000247105, 'sq inches': 1550, hectares: 0.0001 },
    volume: { liters: 1, milliliters: 1000, gallons: 0.264172, 'fl oz': 33.814, cups: 4.22675, pints: 2.11338 },
    speed: { 'km/h': 1, 'mph': 0.621371, 'm/s': 0.277778, knots: 0.539957 },
    data: { bytes: 1, kilobytes: 0.001, megabytes: 0.000001, gigabytes: 1e-9, terabytes: 1e-12, bits: 8 },
  };

  const units = Object.keys(categories[category] || {});

  const convert = () => {
    const v = parseFloat(value);
    if (isNaN(v)) return '—';
    if (category === 'temperature') {
      if (from === 'Celsius' && to === 'Fahrenheit') return ((v * 9 / 5) + 32).toFixed(4);
      if (from === 'Fahrenheit' && to === 'Celsius') return ((v - 32) * 5 / 9).toFixed(4);
      if (from === 'Celsius' && to === 'Kelvin') return (v + 273.15).toFixed(4);
      if (from === 'Kelvin' && to === 'Celsius') return (v - 273.15).toFixed(4);
      if (from === 'Fahrenheit' && to === 'Kelvin') return ((v - 32) * 5 / 9 + 273.15).toFixed(4);
      if (from === 'Kelvin' && to === 'Fahrenheit') return (((v - 273.15) * 9 / 5) + 32).toFixed(4);
      return v.toFixed(4);
    }
    const cat = categories[category];
    const base = v / cat[from];
    return (base * cat[to]).toFixed(6).replace(/\.?0+$/, '');
  };

  const tempUnits = ['Celsius', 'Fahrenheit', 'Kelvin'];

  return (
    <ToolWrapper title="Unit Converter" icon="📏">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Category</label>
          <div className="flex flex-wrap gap-2">
            {Object.keys(categories).concat(['temperature']).filter((v, i, a) => a.indexOf(v) === i).map(cat => (
              <button key={cat} onClick={() => { setCategory(cat === 'temperature' ? 'temperature' : cat); setFrom(cat === 'temperature' ? 'Celsius' : Object.keys(categories[cat] || {})[0] || ''); setTo(cat === 'temperature' ? 'Fahrenheit' : Object.keys(categories[cat] || {})[1] || ''); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium capitalize transition-all ${category === cat ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                {cat}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Value</label>
          <input type="number" value={value} onChange={e => setValue(e.target.value)}
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>From</label>
            <select value={from} onChange={e => setFrom(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`}>
              {(category === 'temperature' ? tempUnits : units).map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>To</label>
            <select value={to} onChange={e => setTo(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`}>
              {(category === 'temperature' ? tempUnits : units).map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
        </div>
        <div className="rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 p-4 text-white">
          <div className="text-sm opacity-80">{value} {from} =</div>
          <div className="text-3xl font-bold">{convert()} {to}</div>
        </div>
      </div>
    </ToolWrapper>
  );
}

export function NumberConverter() {
  const [value, setValue] = useState('');
  const [from, setFrom] = useState('decimal');
  const { darkMode } = useApp();

  const convert = () => {
    try {
      let decimal: number;
      if (from === 'decimal') decimal = parseInt(value, 10);
      else if (from === 'binary') decimal = parseInt(value, 2);
      else if (from === 'octal') decimal = parseInt(value, 8);
      else decimal = parseInt(value, 16);
      if (isNaN(decimal)) return null;
      return {
        decimal: decimal.toString(10),
        binary: decimal.toString(2),
        octal: decimal.toString(8),
        hex: decimal.toString(16).toUpperCase(),
      };
    } catch { return null; }
  };

  const result = value ? convert() : null;
  const [copied, setCopied] = useState('');
  const copy = (v: string, k: string) => {
    requestAdGatedDownload({
      title: 'Copy',
      action: () => {
        navigator.clipboard.writeText(v);
        setCopied(k);
        setTimeout(() => setCopied(''), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="Number System Converter" icon="🔢">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Input System</label>
          <div className="flex gap-2">
            {[['decimal', 'Decimal'], ['binary', 'Binary'], ['octal', 'Octal'], ['hex', 'Hexadecimal']].map(([val, label]) => (
              <button key={val} onClick={() => setFrom(val)}
                className={`flex-1 py-2 rounded-xl text-xs font-medium transition-all ${from === val ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            Enter {from.charAt(0).toUpperCase() + from.slice(1)} Number
          </label>
          <input value={value} onChange={e => setValue(e.target.value)} placeholder={from === 'decimal' ? '255' : from === 'binary' ? '11111111' : from === 'octal' ? '377' : 'FF'}
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm font-mono focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        {result && (
          <div className="space-y-2">
            {[['Decimal (Base 10)', result.decimal, 'dec'], ['Binary (Base 2)', result.binary, 'bin'], ['Octal (Base 8)', result.octal, 'oct'], ['Hexadecimal (Base 16)', result.hex, 'hex']].map(([label, val, key]) => (
              <div key={key} className={`flex items-center justify-between p-3 rounded-xl ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <div>
                  <div className="text-xs text-gray-400">{label}</div>
                  <code className={`text-sm font-mono font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>{val}</code>
                </div>
                <button onClick={() => copy(val, key)} className={`px-2 py-1 rounded text-xs ${copied === key ? 'text-green-500' : 'text-purple-500'}`}>
                  {copied === key ? '✓' : '📋'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function GPACalculator() {
  const [courses, setCourses] = useState([{ name: '', grade: 'A', credits: '3' }]);
  const { darkMode } = useApp();

  const gradePoints: Record<string, number> = { 'A+': 4.0, 'A': 4.0, 'A-': 3.7, 'B+': 3.3, 'B': 3.0, 'B-': 2.7, 'C+': 2.3, 'C': 2.0, 'C-': 1.7, 'D': 1.0, 'F': 0 };

  const gpa = (() => {
    const valid = courses.filter(c => c.credits && c.grade);
    const totalCredits = valid.reduce((s, c) => s + parseFloat(c.credits || '0'), 0);
    const totalPoints = valid.reduce((s, c) => s + (gradePoints[c.grade] || 0) * parseFloat(c.credits || '0'), 0);
    return totalCredits > 0 ? totalPoints / totalCredits : 0;
  })();

  const addCourse = () => setCourses(prev => [...prev, { name: '', grade: 'A', credits: '3' }]);
  const removeCourse = (i: number) => setCourses(prev => prev.filter((_, j) => j !== i));
  const updateCourse = (i: number, field: string, val: string) => setCourses(prev => prev.map((c, j) => j === i ? { ...c, [field]: val } : c));

  return (
    <ToolWrapper title="GPA Calculator" icon="🎓">
      <div className="space-y-4">
        {courses.map((course, i) => (
          <div key={i} className="flex gap-2 items-end">
            <div className="flex-1">
              {i === 0 && <label className={`text-xs font-medium block mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Course Name</label>}
              <input value={course.name} onChange={e => updateCourse(i, 'name', e.target.value)} placeholder={`Course ${i + 1}`}
                className={`w-full px-2 py-2 rounded-lg border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
            </div>
            <div className="w-20">
              {i === 0 && <label className={`text-xs font-medium block mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Grade</label>}
              <select value={course.grade} onChange={e => updateCourse(i, 'grade', e.target.value)}
                className={`w-full px-2 py-2 rounded-lg border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`}>
                {Object.keys(gradePoints).map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div className="w-20">
              {i === 0 && <label className={`text-xs font-medium block mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Credits</label>}
              <input type="number" value={course.credits} onChange={e => updateCourse(i, 'credits', e.target.value)} placeholder="3" min="0" max="6"
                className={`w-full px-2 py-2 rounded-lg border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
            </div>
            {courses.length > 1 && (
              <button onClick={() => removeCourse(i)} className="text-red-400 hover:text-red-500 pb-2 text-sm">✕</button>
            )}
          </div>
        ))}
        <button onClick={addCourse} className="w-full py-2 border-2 border-dashed border-purple-300 dark:border-gray-600 rounded-xl text-sm text-purple-500 hover:border-purple-500 transition-all">
          + Add Course
        </button>
        <div className={`rounded-2xl p-4 text-center ${gpa >= 3.5 ? 'bg-green-500/20' : gpa >= 2.5 ? 'bg-yellow-500/20' : 'bg-red-500/20'}`}>
          <div className="text-4xl font-bold text-purple-600">{gpa.toFixed(2)}</div>
          <div className={`text-sm font-medium mt-1 ${gpa >= 3.5 ? 'text-green-500' : gpa >= 2.5 ? 'text-yellow-500' : 'text-red-500'}`}>
            {gpa >= 3.5 ? '🏆 Distinction / Dean\'s List' : gpa >= 3.0 ? '✅ Good Standing' : gpa >= 2.0 ? '⚠️ Satisfactory' : '❌ Academic Probation'}
          </div>
        </div>
      </div>
    </ToolWrapper>
  );
}

// =================== HEALTH TOOLS ===================
export function CaloriesCalculator() {
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [activity, setActivity] = useState('1.55');
  const { darkMode } = useApp();

  const bmr = (() => {
    const a = parseFloat(age), w = parseFloat(weight), h = parseFloat(height);
    if (!a || !w || !h) return null;
    if (gender === 'male') return 88.362 + (13.397 * w) + (4.799 * h) - (5.677 * a);
    return 447.593 + (9.247 * w) + (3.098 * h) - (4.330 * a);
  })();

  const tdee = bmr ? bmr * parseFloat(activity) : null;

  return (
    <ToolWrapper title="Calories Calculator" icon="🍎">
      <div className="space-y-4">
        <div className="flex gap-2">
          {['male', 'female'].map(g => (
            <button key={g} onClick={() => setGender(g as any)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium capitalize transition-all ${gender === g ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
              {g === 'male' ? '👨 Male' : '👩 Female'}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-3">
          {([['Age', age, setAge, 'years', '25'], ['Weight', weight, setWeight, 'kg', '70'], ['Height', height, setHeight, 'cm', '170']] as [string, string, React.Dispatch<React.SetStateAction<string>>, string, string][]).map(([label, val, setter, unit, ph]) => (
            <div key={label}>
              <label className={`text-xs font-medium block mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{label} ({unit})</label>
              <input type="number" value={val} onChange={e => setter(e.target.value)} placeholder={ph}
                className={`w-full px-2 py-2 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
            </div>
          ))}
        </div>
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Activity Level</label>
          <select value={activity} onChange={e => setActivity(e.target.value)}
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`}>
            {[['1.2', 'Sedentary (little/no exercise)'], ['1.375', 'Lightly active (1-3 days/week)'], ['1.55', 'Moderately active (3-5 days/week)'], ['1.725', 'Very active (6-7 days/week)'], ['1.9', 'Extra active (physical job)']].map(([val, label]) => (
              <option key={val} value={val}>{label}</option>
            ))}
          </select>
        </div>
        {tdee && bmr && (
          <div className="space-y-3">
            <div className="rounded-2xl bg-gradient-to-r from-orange-500 to-red-500 p-4 text-white text-center">
              <div className="text-sm opacity-80">Daily Calories to Maintain Weight</div>
              <div className="text-4xl font-bold">{Math.round(tdee)}</div>
              <div className="text-sm opacity-70">kcal/day</div>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-sm">
              <div className={`rounded-xl p-3 ${darkMode ? 'bg-blue-900/30' : 'bg-blue-50'}`}>
                <div className="text-blue-500 font-bold">{Math.round(tdee - 500)}</div>
                <div className="text-xs text-blue-400">Weight Loss</div>
                <div className="text-xs text-gray-500">(-500 kcal)</div>
              </div>
              <div className={`rounded-xl p-3 ${darkMode ? 'bg-green-900/30' : 'bg-green-50'}`}>
                <div className="text-green-500 font-bold">{Math.round(tdee)}</div>
                <div className="text-xs text-green-400">Maintenance</div>
              </div>
              <div className={`rounded-xl p-3 ${darkMode ? 'bg-red-900/30' : 'bg-red-50'}`}>
                <div className="text-red-500 font-bold">{Math.round(tdee + 500)}</div>
                <div className="text-xs text-red-400">Weight Gain</div>
                <div className="text-xs text-gray-500">(+500 kcal)</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function WaterIntake() {
  const [weight, setWeight] = useState('');
  const [activity, setActivity] = useState('moderate');
  const [climate, setClimate] = useState('temperate');
  const { darkMode } = useApp();

  const calc = () => {
    const w = parseFloat(weight);
    if (!w) return null;
    let base = w * 0.033;
    if (activity === 'active') base *= 1.2;
    if (activity === 'very active') base *= 1.4;
    if (climate === 'hot') base *= 1.15;
    return { liters: base, glasses: Math.round(base / 0.25), ml: Math.round(base * 1000) };
  };

  const result = calc();

  return (
    <ToolWrapper title="Water Intake Calculator" icon="💧">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Body Weight (kg)</label>
          <input type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="70"
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
        </div>
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Activity Level</label>
          <div className="flex gap-2">
            {['sedentary', 'moderate', 'active', 'very active'].map(a => (
              <button key={a} onClick={() => setActivity(a)}
                className={`flex-1 py-2 rounded-xl text-xs font-medium capitalize transition-all ${activity === a ? 'bg-blue-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                {a}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Climate</label>
          <div className="flex gap-2">
            {['cool', 'temperate', 'hot'].map(c => (
              <button key={c} onClick={() => setClimate(c)}
                className={`flex-1 py-2 rounded-xl text-sm font-medium capitalize transition-all ${climate === c ? 'bg-blue-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                {c === 'cool' ? '❄️ Cool' : c === 'temperate' ? '🌤 Temperate' : '☀️ Hot'}
              </button>
            ))}
          </div>
        </div>
        {result && (
          <div className="space-y-3">
            <div className="rounded-2xl bg-gradient-to-r from-blue-500 to-cyan-500 p-4 text-white text-center">
              <div className="text-sm opacity-80">Daily Water Intake</div>
              <div className="text-4xl font-bold">{result.liters.toFixed(1)} L</div>
              <div className="text-sm opacity-70">{result.ml} ml / {result.glasses} glasses</div>
            </div>
            <div className="flex justify-center gap-1 flex-wrap">
              {Array(result.glasses).fill(null).map((_, i) => (
                <span key={i} className="text-2xl">💧</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function PregnancyCalculator() {
  const [lmp, setLmp] = useState('');
  const { darkMode } = useApp();

  const calc = () => {
    if (!lmp) return null;
    const lmpDate = new Date(lmp);
    const due = new Date(lmpDate.getTime() + 280 * 24 * 60 * 60 * 1000);
    const now = new Date();
    const daysPregnant = Math.floor((now.getTime() - lmpDate.getTime()) / (1000 * 60 * 60 * 24));
    const weeks = Math.floor(daysPregnant / 7);
    const days = daysPregnant % 7;
    const daysLeft = Math.max(0, Math.floor((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
    const trimester = weeks < 13 ? '1st' : weeks < 26 ? '2nd' : '3rd';
    return { due: due.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }), weeks, days, daysLeft, trimester };
  };

  const result = calc();

  return (
    <ToolWrapper title="Pregnancy Calculator" icon="🤰">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>First Day of Last Menstrual Period (LMP)</label>
          <input type="date" value={lmp} onChange={e => setLmp(e.target.value)}
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
        </div>
        {result && (
          <div className="space-y-3">
            <div className="rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 p-4 text-white text-center">
              <div className="text-sm opacity-80">Estimated Due Date</div>
              <div className="text-2xl font-bold">{result.due}</div>
              <div className="text-sm opacity-70">{result.daysLeft} days remaining</div>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className={`rounded-xl p-3 ${darkMode ? 'bg-gray-700' : 'bg-pink-50'}`}>
                <div className="text-2xl font-bold text-pink-500">{result.weeks}w</div>
                <div className="text-xs text-gray-500">{result.days}d pregnant</div>
              </div>
              <div className={`rounded-xl p-3 ${darkMode ? 'bg-gray-700' : 'bg-pink-50'}`}>
                <div className="text-2xl font-bold text-pink-500">{result.trimester}</div>
                <div className="text-xs text-gray-500">Trimester</div>
              </div>
              <div className={`rounded-xl p-3 ${darkMode ? 'bg-gray-700' : 'bg-pink-50'}`}>
                <div className="text-2xl font-bold text-pink-500">{result.daysLeft}</div>
                <div className="text-xs text-gray-500">Days left</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

// =================== FINANCE TOOLS ===================
export function TaxCalculator() {
  const [income, setIncome] = useState('');
  const [regime, setRegime] = useState('us');
  const { darkMode, currencySymbol } = useApp();

  const calcTax = () => {
    const inc = parseFloat(income);
    if (!inc) return null;
    let tax = 0;
    let brackets: { limit: number; rate: number }[] = [];
    if (regime === 'us') brackets = [{ limit: 11000, rate: 0.10 }, { limit: 44725, rate: 0.12 }, { limit: 95375, rate: 0.22 }, { limit: 201050, rate: 0.24 }, { limit: 383900, rate: 0.32 }, { limit: 487450, rate: 0.35 }, { limit: Infinity, rate: 0.37 }];
    else if (regime === 'india') brackets = [{ limit: 300000, rate: 0 }, { limit: 600000, rate: 0.05 }, { limit: 900000, rate: 0.10 }, { limit: 1200000, rate: 0.15 }, { limit: 1500000, rate: 0.20 }, { limit: Infinity, rate: 0.30 }];
    else brackets = [{ limit: 12570, rate: 0 }, { limit: 50270, rate: 0.20 }, { limit: 125140, rate: 0.40 }, { limit: Infinity, rate: 0.45 }];
    let prev = 0;
    for (const b of brackets) {
      if (inc <= prev) break;
      tax += (Math.min(inc, b.limit) - prev) * b.rate;
      prev = b.limit;
    }
    return { tax, net: inc - tax, effective: (tax / inc) * 100 };
  };

  const result = calcTax();

  return (
    <ToolWrapper title="Income Tax Calculator" icon="💼">
      <div className="space-y-4">
        <div className="flex gap-2">
          {[['us', '🇺🇸 USA'], ['india', '🇮🇳 India'], ['uk', '🇬🇧 UK']].map(([val, label]) => (
            <button key={val} onClick={() => setRegime(val)}
              className={`flex-1 py-2 rounded-xl text-xs font-medium transition-all ${regime === val ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
              {label}
            </button>
          ))}
        </div>
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Annual Income</label>
          <input type="number" value={income} onChange={e => setIncome(e.target.value)} placeholder="50000"
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
        </div>
        {result && (
          <div className="space-y-3">
            <div className="rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 p-4 text-white">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div><div className="text-xs opacity-70">Tax</div><div className="font-bold">{currencySymbol}{Math.round(result.tax).toLocaleString()}</div></div>
                <div><div className="text-xs opacity-70">Net Income</div><div className="font-bold text-green-300">{currencySymbol}{Math.round(result.net).toLocaleString()}</div></div>
                <div><div className="text-xs opacity-70">Effective Rate</div><div className="font-bold">{result.effective.toFixed(1)}%</div></div>
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function LoanCalculator() {
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState('');
  const [tenure, setTenure] = useState('');
  const { currencySymbol, darkMode } = useApp();

  const calc = () => {
    const P = parseFloat(amount), r = parseFloat(rate) / 100 / 12, n = parseFloat(tenure) * 12;
    if (!P || !r || !n) return null;
    const emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const total = emi * n;
    return { emi, total, interest: total - P };
  };

  const result = calc();

  return (
    <ToolWrapper title="Loan Calculator" icon="🏠">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Loan Amount ({currencySymbol})</label>
          <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="500000"
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Interest Rate (%)</label>
            <input type="number" value={rate} onChange={e => setRate(e.target.value)} placeholder="8.5"
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
          </div>
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Tenure (Years)</label>
            <input type="number" value={tenure} onChange={e => setTenure(e.target.value)} placeholder="20"
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
          </div>
        </div>
        {result && (
          <div className="space-y-3">
            <div className="rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 p-4 text-white text-center">
              <div className="text-sm opacity-80">Monthly EMI</div>
              <div className="text-4xl font-bold">{currencySymbol}{Math.round(result.emi).toLocaleString()}</div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className={`rounded-xl p-3 text-center ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total Payment</div>
                <div className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{currencySymbol}{Math.round(result.total).toLocaleString()}</div>
              </div>
              <div className={`rounded-xl p-3 text-center ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total Interest</div>
                <div className="font-bold text-red-500">{currencySymbol}{Math.round(result.interest).toLocaleString()}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function SavingsPlanner() {
  const [goal, setGoal] = useState('');
  const [current, setCurrent] = useState('');
  const [monthly, setMonthly] = useState('');
  const [rate, setRate] = useState('6');
  const { currencySymbol, darkMode } = useApp();

  const calc = () => {
    const G = parseFloat(goal), C = parseFloat(current) || 0, M = parseFloat(monthly), r = parseFloat(rate) / 100 / 12;
    if (!G || !M) return null;
    let balance = C, months = 0;
    while (balance < G && months < 600) {
      balance = balance * (1 + r) + M;
      months++;
    }
    return { months, years: Math.floor(months / 12), rem: months % 12, total: M * months + C };
  };

  const result = calc();

  return (
    <ToolWrapper title="Savings Planner" icon="🏦">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Savings Goal ({currencySymbol})</label>
          <input type="number" value={goal} onChange={e => setGoal(e.target.value)} placeholder="100000"
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Current Savings</label>
            <input type="number" value={current} onChange={e => setCurrent(e.target.value)} placeholder="0"
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
          </div>
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Monthly Savings</label>
            <input type="number" value={monthly} onChange={e => setMonthly(e.target.value)} placeholder="1000"
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
          </div>
        </div>
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Annual Return Rate: {rate}%</label>
          <input type="range" min="0" max="15" step="0.5" value={rate} onChange={e => setRate(e.target.value)} className="w-full accent-purple-600" />
        </div>
        {result && (
          <div className="rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 p-4 text-white">
            <div className="text-sm opacity-80">Time to reach your goal</div>
            <div className="text-3xl font-bold">{result.years > 0 ? `${result.years}y ` : ''}{result.rem}m</div>
            <div className="text-sm opacity-70">Total contributed: {currencySymbol}{Math.round(result.total).toLocaleString()}</div>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function RetirementCalculator() {
  const [currentAge, setCurrentAge] = useState('');
  const [retireAge, setRetireAge] = useState('60');
  const [savings, setSavings] = useState('');
  const [monthly, setMonthly] = useState('');
  const [rate, setRate] = useState('8');
  const { currencySymbol, darkMode } = useApp();

  const calc = () => {
    const ca = parseFloat(currentAge), ra = parseFloat(retireAge);
    const s = parseFloat(savings) || 0, m = parseFloat(monthly) || 0;
    const r = parseFloat(rate) / 100 / 12;
    const n = (ra - ca) * 12;
    if (!ca || !ra || n <= 0) return null;
    const fv = s * Math.pow(1 + r, n) + m * ((Math.pow(1 + r, n) - 1) / r);
    return { corpus: fv, monthly: fv / (25 * 12) };
  };

  const result = calc();

  return (
    <ToolWrapper title="Retirement Calculator" icon="👴">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Current Age</label>
            <input type="number" value={currentAge} onChange={e => setCurrentAge(e.target.value)} placeholder="30"
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
          </div>
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Retirement Age</label>
            <input type="number" value={retireAge} onChange={e => setRetireAge(e.target.value)} placeholder="60"
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
          </div>
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Current Savings ({currencySymbol})</label>
            <input type="number" value={savings} onChange={e => setSavings(e.target.value)} placeholder="50000"
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
          </div>
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Monthly Contribution</label>
            <input type="number" value={monthly} onChange={e => setMonthly(e.target.value)} placeholder="1000"
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
          </div>
        </div>
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Annual Return Rate: {rate}%</label>
          <input type="range" min="4" max="15" step="0.5" value={rate} onChange={e => setRate(e.target.value)} className="w-full accent-purple-600" />
        </div>
        {result && (
          <div className="space-y-3">
            <div className="rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 p-4 text-white">
              <div className="text-sm opacity-80">Estimated Retirement Corpus</div>
              <div className="text-3xl font-bold">{currencySymbol}{Math.round(result.corpus).toLocaleString()}</div>
              <div className="text-sm opacity-70">Est. Monthly Income: {currencySymbol}{Math.round(result.monthly).toLocaleString()}</div>
            </div>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

// =================== Social Media & AI Tools ===================
export function HashtagGenerator() {
  const [topic, setTopic] = useState('');
  const [platform, setPlatform] = useState('instagram');
  const [niche, setNiche] = useState('general');
  const [copied, setCopied] = useState(false);
  const { darkMode } = useApp();

  const hashtagSets: Record<string, Record<string, string[]>> = {
    general: {
      instagram: ['#viral', '#trending', '#explore', '#instagood', '#photooftheday', '#content', '#socialmedia', '#digital', '#creative', '#lifestyle', '#motivation', '#success', '#growth'],
      twitter: ['#trending', '#viral', '#digital', '#content', '#social'],
      tiktok: ['#fyp', '#foryoupage', '#viral', '#trending', '#foryou', '#xyzbca', '#tiktok'],
      youtube: ['#youtube', '#viral', '#subscribe', '#trending', '#content'],
    },
    business: {
      instagram: ['#entrepreneur', '#business', '#startup', '#marketing', '#branding', '#success', '#hustle', '#money', '#investment', '#CEO', '#growth', '#ecommerce', '#digital'],
      twitter: ['#business', '#entrepreneur', '#startup', '#marketing', '#growth'],
      tiktok: ['#business', '#entrepreneur', '#fyp', '#startup', '#money'],
      youtube: ['#business', '#entrepreneur', '#success', '#money', '#hustle'],
    },
    fitness: {
      instagram: ['#fitness', '#gym', '#workout', '#healthy', '#fitlife', '#bodybuilding', '#nutrition', '#health', '#training', '#motivation', '#gains', '#fitfam', '#exercise'],
      twitter: ['#fitness', '#gym', '#workout', '#healthy', '#training'],
      tiktok: ['#fitness', '#gym', '#workout', '#fyp', '#fitnesstok'],
      youtube: ['#fitness', '#workout', '#gym', '#health', '#exercise'],
    },
  };

  const topicHashtags = topic ? topic.toLowerCase().split(' ').filter(w => w.length > 2).map(w => `#${w.replace(/[^a-z]/g, '')}`) : [];
  const nicheHashtags = (hashtagSets[niche] || hashtagSets.general)[platform] || [];
  const allHashtags = [...topicHashtags, ...nicheHashtags].slice(0, 30);
  const output = allHashtags.join(' ');

  const copy = () => {
    requestAdGatedDownload({
      title: 'Copy',
      action: () => {
        navigator.clipboard.writeText(output);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="Hashtag Generator" icon="#️⃣">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Topic / Keyword</label>
          <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="travel photography sunset"
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <div className="flex gap-2">
          {['instagram', 'twitter', 'tiktok', 'youtube'].map(p => (
            <button key={p} onClick={() => setPlatform(p)}
              className={`flex-1 py-2 rounded-xl text-xs font-medium capitalize transition-all ${platform === p ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
              {p === 'instagram' ? '📸' : p === 'twitter' ? '🐦' : p === 'tiktok' ? '🎵' : '▶️'} {p}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          {Object.keys(hashtagSets).map(n => (
            <button key={n} onClick={() => setNiche(n)}
              className={`flex-1 py-2 rounded-xl text-xs font-medium capitalize transition-all ${niche === n ? 'bg-blue-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
              {n}
            </button>
          ))}
        </div>
        {allHashtags.length > 0 && (
          <>
            <div className={`p-4 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
              <div className="flex flex-wrap gap-1">
                {allHashtags.map((h, i) => (
                  <span key={i} className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg text-xs font-medium">{h}</span>
                ))}
              </div>
            </div>
            <button onClick={copy} className={`w-full py-3 rounded-xl font-semibold text-sm transition-all ${copied ? 'bg-green-500 text-white' : 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-90'}`}>
              {copied ? '✓ Copied to Clipboard!' : '📋 Copy All Hashtags'}
            </button>
          </>
        )}
      </div>
    </ToolWrapper>
  );
}

export function YouTubeTags() {
  const [videoTitle, setVideoTitle] = useState('');
  const [category, setCategory] = useState('general');
  const [copied, setCopied] = useState(false);
  const { darkMode } = useApp();

  const catTags: Record<string, string[]> = {
    general: ['tutorial', 'howto', 'tips', 'guide', 'beginners', 'step by step', 'easy', 'fast'],
    gaming: ['gameplay', 'gaming', 'gamer', 'playthrough', 'review', 'tips', 'tricks', 'pro', 'best settings'],
    tech: ['technology', 'tech review', 'unboxing', 'setup', 'software', 'programming', 'coding', 'developer'],
    cooking: ['recipe', 'cooking', 'food', 'homemade', 'easy recipe', 'healthy', 'dinner', 'lunch', 'breakfast'],
    fitness: ['workout', 'exercise', 'fitness', 'gym', 'training', 'health', 'diet', 'weight loss', 'muscle'],
  };

  const titleTags = videoTitle ? videoTitle.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(' ').filter(w => w.length > 2) : [];
  const tags = [...titleTags, ...(catTags[category] || catTags.general)].slice(0, 30);
  const output = tags.join(', ');
  const copy = () => {
    requestAdGatedDownload({
      title: 'Copy',
      action: () => {
        navigator.clipboard.writeText(output);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="YouTube Tags Generator" icon="▶️">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Video Title</label>
          <input value={videoTitle} onChange={e => setVideoTitle(e.target.value)} placeholder="How to make money online 2024"
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <div className="flex gap-2 flex-wrap">
          {Object.keys(catTags).map(c => (
            <button key={c} onClick={() => setCategory(c)}
              className={`px-3 py-2 rounded-xl text-xs font-medium capitalize transition-all ${category === c ? 'bg-red-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
              {c}
            </button>
          ))}
        </div>
        {tags.length > 0 && (
          <>
            <div className={`p-4 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
              <div className="flex flex-wrap gap-1">
                {tags.map((t, i) => (
                  <span key={i} className="px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded text-xs">{t}</span>
                ))}
              </div>
            </div>
            <button onClick={copy} className={`w-full py-3 rounded-xl font-semibold text-sm ${copied ? 'bg-green-500 text-white' : 'bg-red-600 text-white hover:bg-red-700'}`}>
              {copied ? '✓ Copied!' : '📋 Copy Tags'}
            </button>
          </>
        )}
      </div>
    </ToolWrapper>
  );
}

export function YouTubeTagFinder() {
  const { darkMode } = useApp();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [title, setTitle] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const getVideoId = (u: string) => {
    const match = u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([^&?/]+)/);
    return match ? match[1] : (u.match(/^[a-zA-Z0-9_-]{11}$/) ? u : null);
  };

  const find = async () => {
    const id = getVideoId(url);
    if (!id) {
      setError('Invalid YouTube URL');
      setTitle('');
      setTags([]);
      return;
    }
    setError('');
    setCopied(false);
    setLoading(true);
    setTitle('');
    setTags([]);
    try {
      const data = await fetchYouTubeVideoTags(id);
      setTitle(data.title || '');
      setTags(Array.isArray(data.tags) ? data.tags : []);
      if (!data.title && (!data.tags || data.tags.length === 0)) setError('No data found. Video may be private or API key restrictions.');
    } catch (err: any) {
      setError(err?.error || 'Could not fetch tags. Add YOUTUBE_API_KEY on the backend and try again.');
    } finally {
      setLoading(false);
    }
  };

  const copy = () => {
    if (!tags.length) return;
    requestAdGatedDownload({
      title: 'Copy Tags',
      action: () => {
        navigator.clipboard.writeText(tags.join(', '));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="YouTube Tag Finder" icon="🏷️">
      <div className="space-y-4">
        <div className="flex gap-2">
          <input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..."
            className={`flex-1 px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
          <button onClick={find} disabled={loading} className="px-4 py-2.5 bg-red-600 text-white rounded-xl text-sm font-medium hover:bg-red-700 disabled:opacity-50">
            {loading ? '...' : 'Find'}
          </button>
        </div>
        {error && <div className="text-red-400 text-sm">{error}</div>}
        {(title || tags.length > 0) && (
          <div className={`p-4 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
            {title && <div className={`text-sm font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-800'}`}>{title}</div>}
            {tags.length > 0 ? (
              <>
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((t, i) => (
                    <span key={i} className="px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded text-xs">{t}</span>
                  ))}
                </div>
                <button onClick={copy} className={`mt-3 w-full py-2.5 rounded-xl text-sm font-semibold ${copied ? 'bg-green-500 text-white' : 'bg-red-600 text-white hover:bg-red-700'}`}>
                  {copied ? '✓ Copied!' : '📋 Copy Tags'}
                </button>
              </>
            ) : (
              <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>No tags available for this video.</div>
            )}
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function ThumbnailDownloader() {
  const [url, setUrl] = useState('');
  const [thumbnails, setThumbnails] = useState<{ quality: string; url: string; size: string }[]>([]);
  const [error, setError] = useState('');
  const { darkMode } = useApp();

  const getVideoId = (url: string) => {
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&?]+)/);
    return match ? match[1] : null;
  };

  const getThumbnails = () => {
    const id = getVideoId(url);
    if (!id) { setError('Invalid YouTube URL'); setThumbnails([]); return; }
    setError('');
    setThumbnails([
      { quality: 'Max Resolution', url: `https://img.youtube.com/vi/${id}/maxresdefault.jpg`, size: '1280x720' },
      { quality: 'High Quality', url: `https://img.youtube.com/vi/${id}/hqdefault.jpg`, size: '480x360' },
      { quality: 'Standard', url: `https://img.youtube.com/vi/${id}/sddefault.jpg`, size: '640x480' },
      { quality: 'Medium', url: `https://img.youtube.com/vi/${id}/mqdefault.jpg`, size: '320x180' },
      { quality: 'Default', url: `https://img.youtube.com/vi/${id}/default.jpg`, size: '120x90' },
    ]);
  };

  return (
    <ToolWrapper title="YouTube Thumbnail Downloader" icon="⬇️">
      <div className="space-y-4">
        <div className="flex gap-2">
          <input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..."
            className={`flex-1 px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
          <button onClick={getThumbnails} className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl text-sm font-medium hover:opacity-90">
            Get
          </button>
        </div>
        {error && <div className="text-red-400 text-sm">{error}</div>}
        {thumbnails.length > 0 && (
          <div className="space-y-3">
            {thumbnails.map(({ quality, url: tUrl, size }) => (
              <div key={quality} className={`flex items-center gap-3 p-3 rounded-xl ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <img src={tUrl} alt={quality} className="w-20 h-14 object-cover rounded-lg" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                <div className="flex-1">
                  <div className={`font-medium text-sm ${darkMode ? 'text-white' : 'text-gray-800'}`}>{quality}</div>
                  <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{size}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const safe = quality.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                    requestAdGatedDownload({
                      title: 'Download',
                      action: async () => {
                        try {
                          const res = await window.fetch(tUrl);
                          const blob = await res.blob();
                          downloadBlobNow(blob, `thumbnail-${safe || 'image'}.jpg`);
                        } catch {
                          downloadUrlNow(tUrl);
                        }
                      },
                    });
                  }}
                  className="px-3 py-1.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg text-xs font-medium hover:opacity-90"
                >
                  ⬇️ Download
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function InstagramBioGenerator() {
  const [name, setName] = useState('');
  const [niche, setNiche] = useState('');
  const [style, setStyle] = useState('professional');
  const [bios, setBios] = useState<string[]>([]);
  const [copied, setCopied] = useState('');
  const { darkMode } = useApp();

  const generate = () => {
    const n = name || 'Creator';
    const ni = niche || 'Content';
    const templates: Record<string, string[]> = {
      professional: [
        `🎯 ${n} | ${ni} Expert\n💡 Helping you achieve more\n📩 DM for collaborations\n👇 Link in bio`,
        `✅ ${n} | Professional ${ni}\n🚀 ${ni} tips & insights daily\n💼 Business inquiries: DM\n🔗 My latest work ⬇️`,
        `👤 ${n}\n💼 ${ni} Specialist | 3+ years\n📊 Evidence-based ${ni} advice\n📧 Contact via bio link`,
      ],
      creative: [
        `✨ ${n} | ${ni} Artist\n🎨 Creating beauty daily\n🌟 Turning dreams into reality\n👇 Portfolio below`,
        `🦋 ${n}\n🎭 ${ni} Creator & Storyteller\n✨ Spreading positive vibes\n💫 Join the journey ↓`,
        `🌈 ${n} | ${ni} Enthusiast\n🎨 Art • Life • Passion\n💌 Connect with me ↓\n✨ Let's create together`,
      ],
      funny: [
        `😂 ${n} | Professional ${ni}-er\n🤣 Making ${ni} fun since forever\n📱 Accidentally went viral once\n👇 Click link (maybe don't)`,
        `🙃 ${n}\n${ni} guru (self-proclaimed)\n😅 Coffee addict & chaos maker\n🔗 My resume: this entire page`,
        `🤪 ${n} | ${ni} Enthusiast\n✋ Not your average ${ni} person\n🧠 Big ideas, small budget\n😂 Free entertainment below`,
      ],
    };
    setBios(templates[style] || templates.professional);
  };

  const copy = (bio: string) => {
    requestAdGatedDownload({
      title: 'Copy Bio',
      action: () => {
        navigator.clipboard.writeText(bio);
        setCopied(bio);
        setTimeout(() => setCopied(''), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="Instagram Bio Generator" icon="📸">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Your Name</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="John Doe"
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
          </div>
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Niche/Topic</label>
            <input value={niche} onChange={e => setNiche(e.target.value)} placeholder="Fitness, Travel, Tech..."
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
          </div>
        </div>
        <div className="flex gap-2">
          {['professional', 'creative', 'funny'].map(s => (
            <button key={s} onClick={() => setStyle(s)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium capitalize transition-all ${style === s ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
              {s === 'professional' ? '💼' : s === 'creative' ? '🎨' : '😂'} {s}
            </button>
          ))}
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:opacity-90">
          ✨ Generate Bio Ideas
        </button>
        {bios.length > 0 && (
          <div className="space-y-3">
            {bios.map((bio, i) => (
              <div key={i} className={`p-4 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <pre className={`text-sm whitespace-pre-wrap font-sans ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{bio}</pre>
                <button onClick={() => copy(bio)} className={`mt-2 px-3 py-1 rounded-lg text-xs transition-all ${copied === bio ? 'bg-green-500 text-white' : 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'}`}>
                  {copied === bio ? '✓ Copied!' : '📋 Copy'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

// =================== AI-like Tools (template-based) ===================
export function AICaptionGenerator() {
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('inspirational');
  const [captions, setCaptions] = useState<string[]>([]);
  const [copied, setCopied] = useState('');
  const { darkMode } = useApp();

  const generate = () => {
    const t = topic || 'this moment';
    const templates: Record<string, string[]> = {
      inspirational: [
        `✨ ${t} — a reminder that every step forward counts. Keep pushing, keep growing. 🚀\n\n#motivation #inspire #growth`,
        `🌟 They said it was impossible. Then we did it. Every great journey starts with ${t}. 💪\n\n#mindset #success #believe`,
        `📌 Life is about moments like ${t}. Cherish them, learn from them, grow through them. 🌱\n\n#life #inspiration #journey`,
      ],
      funny: [
        `😂 ${t} has entered the chat. Nobody asked, but here we are. 🙃\n\n#funny #relatable #lol`,
        `🤣 Me pretending ${t} is normal when it's clearly not. Adulting 101. 😅\n\n#mood #relatable #humor`,
        `😅 ${t} > My entire personality at this point. Send help. 🆘\n\n#same #funny #help`,
      ],
      professional: [
        `📊 ${t} teaches us that consistency beats talent every time. Here's what I learned...\n\n#professional #growth #business`,
        `💼 Reflecting on ${t} — these are the insights that changed my perspective. Thread 👇\n\n#entrepreneur #leadership #mindset`,
        `🎯 ${t} isn't just an opportunity — it's a responsibility to show up at your best. \n\n#career #professional #excellence`,
      ],
      romantic: [
        `💕 With ${t}, every moment feels like home. Some things are just worth celebrating. 🥂\n\n#love #blessed #grateful`,
        `🌹 ${t} — because the best stories don't have perfect beginnings, just perfect moments. ❤️\n\n#love #moments #cherish`,
        `✨ Finding magic in ${t}. Life is beautiful when you know where to look. 💝\n\n#blessed #grateful #beautiful`,
      ],
    };
    setCaptions((templates[tone] || templates.inspirational));
  };

  const copy = (cap: string) => {
    requestAdGatedDownload({
      title: 'Copy Caption',
      action: () => {
        navigator.clipboard.writeText(cap);
        setCopied(cap);
        setTimeout(() => setCopied(''), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="AI Caption Generator" icon="🤖">
      <div className="space-y-4">
        <div className={`p-3 rounded-xl ${darkMode ? 'bg-purple-900/30 border border-purple-700' : 'bg-purple-50 border border-purple-200'}`}>
          <p className={`text-xs ${darkMode ? 'text-purple-300' : 'text-purple-600'}`}>
            🤖 AI-powered caption generation. Enter your topic and get creative captions instantly!
          </p>
        </div>
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Topic / Subject</label>
          <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="sunset at the beach, my new startup, coffee morning..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['inspirational', 'funny', 'professional', 'romantic'].map(t => (
            <button key={t} onClick={() => setTone(t)}
              className={`flex-1 py-2 rounded-xl text-xs font-medium capitalize transition-all ${tone === t ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
              {t === 'inspirational' ? '✨' : t === 'funny' ? '😂' : t === 'professional' ? '💼' : '💕'} {t}
            </button>
          ))}
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:opacity-90">
          🤖 Generate Captions
        </button>
        {captions.length > 0 && (
          <div className="space-y-3">
            {captions.map((cap, i) => (
              <div key={i} className={`p-4 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <pre className={`text-sm whitespace-pre-wrap font-sans leading-relaxed ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{cap}</pre>
                <button onClick={() => copy(cap)} className={`mt-2 px-3 py-1 rounded-lg text-xs transition-all ${copied === cap ? 'bg-green-500 text-white' : 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'}`}>
                  {copied === cap ? '✓ Copied!' : '📋 Copy'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function AIHashtagGenerator() {
  const { darkMode } = useApp();
  const [keywords, setKeywords] = useState('');
  const [generated, setGenerated] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const generate = () => {
    const words = keywords.toLowerCase().replace(/[^a-z\s]/g, '').split(/\s+/).filter(w => w.length > 1);
    const combinations: string[] = [];
    words.forEach(w => {
      combinations.push(`#${w}`);
      combinations.push(`#${w}life`);
      combinations.push(`#${w}love`);
      combinations.push(`#best${w}`);
      combinations.push(`#${w}daily`);
    });
    const extras = ['#viral', '#trending', '#explore', '#fyp', '#instagood', '#photooftheday', '#amazing', '#beautiful', '#love', '#happy'];
    const all = [...combinations, ...extras].slice(0, 30);
    setGenerated([...new Set(all)]);
  };

  const copy = () => {
    requestAdGatedDownload({
      title: 'Copy Hashtags',
      action: () => {
        navigator.clipboard.writeText(generated.join(' '));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="AI Hashtag Generator" icon="#️⃣">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Keywords (space separated)</label>
          <input value={keywords} onChange={e => setKeywords(e.target.value)} placeholder="travel beach sunset vacation adventure"
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:opacity-90">
          🤖 Generate Hashtags
        </button>
        {generated.length > 0 && (
          <>
            <div className={`p-4 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
              <div className="flex flex-wrap gap-1.5">
                {generated.map((h, i) => (
                  <span key={i} className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg text-xs font-medium">{h}</span>
                ))}
              </div>
            </div>
            <button onClick={copy} className={`w-full py-3 rounded-xl font-semibold text-sm ${copied ? 'bg-green-500 text-white' : 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-90'}`}>
              {copied ? '✓ Copied!' : '📋 Copy All Hashtags'}
            </button>
          </>
        )}
      </div>
    </ToolWrapper>
  );
}

export function AITitleGenerator() {
  const [topic, setTopic] = useState('');
  const [type, setType] = useState('blog');
  const [titles, setTitles] = useState<string[]>([]);
  const [copied, setCopied] = useState('');
  const { darkMode } = useApp();

  const generate = () => {
    const t = topic || 'Your Topic';
    const templates: Record<string, string[]> = {
      blog: [`10 Proven Ways to Master ${t}`, `The Ultimate Guide to ${t} in 2024`, `Why ${t} Will Change Your Life Forever`, `Everything You Need to Know About ${t}`, `How to Get Started with ${t} Today`, `${t}: A Complete Beginner's Guide`],
      youtube: [`I Tried ${t} for 30 Days (SHOCKING Results)`, `${t} Explained in 10 Minutes`, `Watch This Before Starting ${t}`, `${t} Tips That Actually Work`, `The Truth About ${t} Nobody Tells You`, `How I Made $10K with ${t}`],
      social: [`You won't believe what ${t} can do 🤯`, `POV: You just discovered ${t} ✨`, `${t} has changed everything. Here's how 👇`, `Stop scrolling! ${t} is what you need 🔥`, `Day 1 of ${t} vs Day 30 📈`, `Rate my ${t} 👇 (be honest)`],
      article: [`The Science Behind ${t}: What Research Shows`, `${t}: Benefits, Risks, and Everything In Between`, `Expert Opinion: The Future of ${t}`, `How ${t} Is Revolutionizing the Industry`, `${t}: Myth vs. Reality`, `Breaking: New Study Reveals the Truth About ${t}`],
    };
    setTitles(templates[type] || templates.blog);
  };

  const copy = (title: string) => {
    requestAdGatedDownload({
      title: 'Copy Title',
      action: () => {
        navigator.clipboard.writeText(title);
        setCopied(title);
        setTimeout(() => setCopied(''), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="AI Title Generator" icon="📌">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Topic / Subject</label>
          <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="investing, fitness, cooking, technology..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <div className="flex gap-2">
          {['blog', 'youtube', 'social', 'article'].map(t => (
            <button key={t} onClick={() => setType(t)}
              className={`flex-1 py-2 rounded-xl text-xs font-medium capitalize transition-all ${type === t ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
              {t}
            </button>
          ))}
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:opacity-90">
          🤖 Generate Titles
        </button>
        {titles.length > 0 && (
          <div className="space-y-2">
            {titles.map((title, i) => (
              <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <span className="text-purple-500 font-bold">{i + 1}</span>
                <span className={`flex-1 text-sm ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{title}</span>
                <button onClick={() => copy(title)} className={`flex-shrink-0 px-2 py-1 rounded text-xs ${copied === title ? 'text-green-500' : 'text-purple-500'}`}>
                  {copied === title ? '✓' : '📋'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function AIParaphraser() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState('standard');
  const { darkMode } = useApp();
  const [copied, setCopied] = useState(false);

  const paraphrase = () => {
    if (!input) return;
    // Simple rule-based paraphrasing
    const replacements: Record<string, string> = {
      'the': 'the', 'is': 'is', 'are': 'are', 'was': 'was', 'were': 'were',
      'good': mode === 'formal' ? 'excellent' : mode === 'casual' ? 'great' : 'beneficial',
      'bad': mode === 'formal' ? 'unfavorable' : mode === 'casual' ? 'not great' : 'problematic',
      'said': mode === 'formal' ? 'stated' : mode === 'casual' ? 'mentioned' : 'noted',
      'very': mode === 'formal' ? 'extremely' : mode === 'casual' ? 'super' : 'quite',
      'big': mode === 'formal' ? 'substantial' : mode === 'casual' ? 'huge' : 'significant',
      'small': mode === 'formal' ? 'minimal' : mode === 'casual' ? 'tiny' : 'modest',
      'show': mode === 'formal' ? 'demonstrate' : mode === 'casual' ? 'reveal' : 'indicate',
      'help': mode === 'formal' ? 'assist' : mode === 'casual' ? 'support' : 'facilitate',
      'use': mode === 'formal' ? 'utilize' : mode === 'casual' ? 'apply' : 'employ',
      'make': mode === 'formal' ? 'create' : mode === 'casual' ? 'build' : 'generate',
      'start': mode === 'formal' ? 'commence' : mode === 'casual' ? 'kick off' : 'initiate',
      'end': mode === 'formal' ? 'conclude' : mode === 'casual' ? 'wrap up' : 'finalize',
      'important': mode === 'formal' ? 'crucial' : mode === 'casual' ? 'key' : 'essential',
      'need': mode === 'formal' ? 'require' : mode === 'casual' ? 'need' : 'necessitate',
    };
    const result = input.split(' ').map(word => {
      const lower = word.toLowerCase().replace(/[^a-z]/g, '');
      const punct = word.replace(/[a-zA-Z]/g, '');
      return (replacements[lower] || word) + punct;
    }).join(' ');
    setOutput(result);
  };

  const copy = () => {
    requestAdGatedDownload({
      title: 'Copy',
      action: () => {
        navigator.clipboard.writeText(output);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="AI Paraphraser" icon="📝">
      <div className="space-y-4">
        <div className="flex gap-2">
          {['standard', 'formal', 'casual', 'creative'].map(m => (
            <button key={m} onClick={() => setMode(m)}
              className={`flex-1 py-2 rounded-xl text-xs font-medium capitalize transition-all ${mode === m ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
              {m}
            </button>
          ))}
        </div>
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Original Text</label>
          <textarea value={input} onChange={e => setInput(e.target.value)} rows={5} placeholder="Enter text to paraphrase..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm resize-y focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={paraphrase} className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:opacity-90">
          🤖 Paraphrase Text
        </button>
        {output && (
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Paraphrased Text</label>
              <button onClick={copy} className="text-xs text-purple-500">{copied ? '✓ Copied!' : '📋 Copy'}</button>
            </div>
            <div className={`p-4 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-700'}`}>
              {output}
            </div>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function AISummarizer() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [length, setLength] = useState('medium');
  const { darkMode } = useApp();
  const [copied, setCopied] = useState(false);

  const summarize = () => {
    if (!input) return;
    const sentences = input.match(/[^.!?]+[.!?]+/g) || input.split('\n').filter(s => s.trim());
    const numSentences = length === 'short' ? 2 : length === 'medium' ? 4 : 6;
    const step = Math.max(1, Math.floor(sentences.length / numSentences));
    const selected = sentences.filter((_, i) => i % step === 0).slice(0, numSentences);
    setOutput(selected.join(' ').trim());
  };

  const copy = () => {
    requestAdGatedDownload({
      title: 'Copy',
      action: () => {
        navigator.clipboard.writeText(output);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="AI Text Summarizer" icon="📋">
      <div className="space-y-4">
        <div className="flex gap-2">
          {['short', 'medium', 'long'].map(l => (
            <button key={l} onClick={() => setLength(l)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium capitalize transition-all ${length === l ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
              {l === 'short' ? '📄 Short' : l === 'medium' ? '📝 Medium' : '📃 Long'}
            </button>
          ))}
        </div>
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Text to Summarize</label>
          <textarea value={input} onChange={e => setInput(e.target.value)} rows={8} placeholder="Paste your article or long text here..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm resize-y focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={summarize} className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:opacity-90">
          🤖 Summarize Text
        </button>
        {output && (
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Summary</label>
              <button onClick={copy} className="text-xs text-purple-500">{copied ? '✓ Copied!' : '📋 Copy'}</button>
            </div>
            <div className={`p-4 rounded-xl border text-sm leading-relaxed ${darkMode ? 'bg-gray-700 border-gray-600 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-700'}`}>
              {output}
            </div>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function AIEmailWriter() {
  const [type, setType] = useState('formal');
  const [subject, setSubject] = useState('');
  const [context, setContext] = useState('');
  const [email, setEmail] = useState('');
  const [copied, setCopied] = useState(false);
  const { darkMode } = useApp();

  const generate = () => {
    const s = subject || 'the matter';
    const c = context || 'the situation';
    const templates: Record<string, string> = {
      formal: `Subject: ${s}\n\nDear Sir/Madam,\n\nI hope this email finds you well. I am writing to you regarding ${s}.\n\n${c}\n\nI would greatly appreciate your prompt attention to this matter. Please do not hesitate to contact me should you require any additional information.\n\nThank you for your time and consideration.\n\nYours sincerely,\n[Your Name]`,
      casual: `Subject: ${s}\n\nHey!\n\nHope you're doing well! Just wanted to reach out about ${s}.\n\n${c}\n\nLet me know what you think!\n\nThanks,\n[Your Name]`,
      followup: `Subject: Follow-up: ${s}\n\nHi,\n\nI wanted to follow up on my previous message regarding ${s}.\n\n${c}\n\nPlease let me know if you've had a chance to review this. I'd love to hear your thoughts.\n\nBest regards,\n[Your Name]`,
      apology: `Subject: Sincere Apologies Regarding ${s}\n\nDear [Name],\n\nI am writing to sincerely apologize for ${s}.\n\n${c}\n\nI take full responsibility and assure you this will not happen again. I value our relationship greatly and hope we can move forward positively.\n\nSincerely yours,\n[Your Name]`,
      inquiry: `Subject: Inquiry About ${s}\n\nDear [Name/Team],\n\nI am reaching out to inquire about ${s}.\n\n${c}\n\nCould you please provide more information at your earliest convenience?\n\nThank you in advance for your help.\n\nBest regards,\n[Your Name]`,
    };
    setEmail(templates[type] || templates.formal);
  };

  const copy = () => {
    requestAdGatedDownload({
      title: 'Copy Email',
      action: () => {
        navigator.clipboard.writeText(email);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="AI Email Writer" icon="📧">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {['formal', 'casual', 'followup', 'apology', 'inquiry'].map(t => (
            <button key={t} onClick={() => setType(t)}
              className={`flex-1 py-2 rounded-xl text-xs font-medium capitalize transition-all ${type === t ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
              {t}
            </button>
          ))}
        </div>
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Email Subject</label>
          <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Project proposal, Meeting request..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Context / Key Points</label>
          <textarea value={context} onChange={e => setContext(e.target.value)} rows={3} placeholder="Brief description of what you want to communicate..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm resize-y focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:opacity-90">
          🤖 Generate Email
        </button>
        {email && (
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Generated Email</label>
              <button onClick={copy} className="text-xs text-purple-500">{copied ? '✓ Copied!' : '📋 Copy'}</button>
            </div>
            <pre className={`p-4 rounded-xl border text-sm whitespace-pre-wrap font-sans leading-relaxed ${darkMode ? 'bg-gray-700 border-gray-600 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-700'}`}>
              {email}
            </pre>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function BodyFatCalculator() {
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [waist, setWaist] = useState('');
  const [neck, setNeck] = useState('');
  const [hip, setHip] = useState('');
  const [height, setHeight] = useState('');
  const { darkMode } = useApp();

  const calc = () => {
    const w = parseFloat(waist), n = parseFloat(neck), h = parseFloat(height), hp = parseFloat(hip);
    if (!w || !n || !h) return null;
    let bf: number;
    if (gender === 'male') {
      bf = 495 / (1.0324 - 0.19077 * Math.log10(w - n) + 0.15456 * Math.log10(h)) - 450;
    } else {
      if (!hp) return null;
      bf = 495 / (1.29579 - 0.35004 * Math.log10(w + hp - n) + 0.22100 * Math.log10(h)) - 450;
    }
    const cat = bf < 6 ? 'Essential Fat' : bf < 14 ? 'Athletic' : bf < 18 ? 'Fit' : bf < 25 ? 'Average' : 'Obese';
    return { bf: bf.toFixed(1), cat };
  };

  const result = calc();

  return (
    <ToolWrapper title="Body Fat Calculator" icon="💪">
      <div className="space-y-4">
        <div className="flex gap-2">
          {['male', 'female'].map(g => (
            <button key={g} onClick={() => setGender(g as any)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium capitalize transition-all ${gender === g ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
              {g === 'male' ? '👨 Male' : '👩 Female'}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          {([['Height (cm)', height, setHeight], ['Neck (cm)', neck, setNeck], ['Waist (cm)', waist, setWaist], ...(gender === 'female' ? [['Hip (cm)', hip, setHip]] : [])] as [string, string, React.Dispatch<React.SetStateAction<string>>][]).map(([label, val, setter]) => (
            <div key={label}>
              <label className={`text-xs font-medium block mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{label}</label>
              <input type="number" value={val} onChange={e => setter(e.target.value)}
                className={`w-full px-2 py-2 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
            </div>
          ))}
        </div>
        {result && (
          <div className="rounded-2xl bg-gradient-to-r from-orange-500 to-red-500 p-4 text-white text-center">
            <div className="text-5xl font-bold">{result.bf}%</div>
            <div className="text-lg font-medium mt-1">{result.cat}</div>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function RomanNumerals() {
  const [arabic, setArabic] = useState('');
  const [roman, setRoman] = useState('');
  const [mode, setMode] = useState<'toRoman' | 'toArabic'>('toRoman');
  const { darkMode } = useApp();

  const toRoman = (n: number): string => {
    if (n < 1 || n > 3999) return 'Out of range (1-3999)';
    const vals = [1000,900,500,400,100,90,50,40,10,9,5,4,1];
    const syms = ['M','CM','D','CD','C','XC','L','XL','X','IX','V','IV','I'];
    let result = '';
    vals.forEach((v, i) => { while (n >= v) { result += syms[i]; n -= v; } });
    return result;
  };

  const fromRoman = (s: string): number => {
    const map: Record<string, number> = {I:1,V:5,X:10,L:50,C:100,D:500,M:1000};
    return s.toUpperCase().split('').reduce((acc, c, i, arr) => {
      const cur = map[c] || 0, next = map[arr[i+1]] || 0;
      return acc + (cur < next ? -cur : cur);
    }, 0);
  };

  const result = mode === 'toRoman'
    ? (arabic ? toRoman(parseInt(arabic)) : '')
    : (roman ? fromRoman(roman).toString() : '');

  const [copied, setCopied] = useState(false);
  const copy = () => {
    requestAdGatedDownload({
      title: 'Copy',
      action: () => {
        navigator.clipboard.writeText(result);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="Roman Numeral Converter" icon="Ⅷ">
      <div className="space-y-4">
        <div className="flex gap-2">
          {[['toRoman', 'Number → Roman'], ['toArabic', 'Roman → Number']].map(([val, label]) => (
            <button key={val} onClick={() => setMode(val as any)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${mode === val ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
              {label}
            </button>
          ))}
        </div>
        {mode === 'toRoman' ? (
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Enter Number (1-3999)</label>
            <input type="number" value={arabic} onChange={e => setArabic(e.target.value)} placeholder="2024" min="1" max="3999"
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
          </div>
        ) : (
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Enter Roman Numeral</label>
            <input value={roman} onChange={e => setRoman(e.target.value.toUpperCase())} placeholder="MMXXIV"
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm font-mono uppercase focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
          </div>
        )}
        {result && (
          <div className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 p-4 text-white">
            <div className="text-3xl font-bold font-mono">{result}</div>
            <button onClick={copy} className="px-3 py-1.5 bg-white/20 rounded-lg text-sm hover:bg-white/30">
              {copied ? '✓' : '📋'}
            </button>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function EquationSolver() {
  const [equation, setEquation] = useState('');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const { darkMode } = useApp();

  const solve = () => {
    setError('');
    const eq = equation.trim().replace(/\s+/g, '');
    // Linear: ax + b = c or ax = b
    const linMatch = eq.match(/^(-?\d*\.?\d*)x([+-]\d+\.?\d*)?=(-?\d+\.?\d*)$/);
    if (linMatch) {
      const a = parseFloat(linMatch[1] || '1'), b = parseFloat(linMatch[2] || '0'), c = parseFloat(linMatch[3]);
      const x = (c - b) / a;
      setResult(`x = ${x.toFixed(4).replace(/\.?0+$/, '')}`);
      return;
    }
    // Quadratic: ax² + bx + c = 0
    const quadMatch = eq.match(/^(-?\d*\.?\d*)x\^?2([+-]\d*\.?\d*x)?([+-]\d+\.?\d*)?=0$/);
    if (quadMatch) {
      const a = parseFloat(quadMatch[1] || '1');
      const bStr = quadMatch[2] ? quadMatch[2].replace('x', '') : '0';
      const b = parseFloat(bStr || '0');
      const c = parseFloat(quadMatch[3] || '0');
      const disc = b * b - 4 * a * c;
      if (disc < 0) { setResult('No real solutions (complex roots)'); return; }
      const x1 = (-b + Math.sqrt(disc)) / (2 * a), x2 = (-b - Math.sqrt(disc)) / (2 * a);
      setResult(disc === 0 ? `x = ${x1.toFixed(4)}` : `x₁ = ${x1.toFixed(4)}, x₂ = ${x2.toFixed(4)}`);
      return;
    }
    // Try to evaluate arithmetic
    try {
      // eslint-disable-next-line no-eval
      const evalResult = Function(`"use strict"; return (${equation.replace(/\^/g, '**')})`)();
      setResult(`= ${evalResult}`);
    } catch { setError('Could not parse equation. Try: 2x+5=15, x^2-5x+6=0, or 2+3*4'); }
  };

  return (
    <ToolWrapper title="Equation Solver" icon="📐">
      <div className="space-y-4">
        <div className={`p-3 rounded-xl text-sm ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-50 text-gray-600'}`}>
          <div className="font-medium mb-1">Supported formats:</div>
          <div className="space-y-0.5 text-xs">
            <div>• Linear: <code className="text-purple-500">2x+5=15</code></div>
            <div>• Quadratic: <code className="text-purple-500">x^2-5x+6=0</code></div>
            <div>• Arithmetic: <code className="text-purple-500">2+3*4/2</code></div>
          </div>
        </div>
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Enter Equation</label>
          <input value={equation} onChange={e => setEquation(e.target.value)} placeholder="2x + 5 = 15" onKeyDown={e => e.key === 'Enter' && solve()}
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm font-mono focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={solve} className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:opacity-90">
          🔢 Solve Equation
        </button>
        {error && <div className="p-3 rounded-xl text-sm text-red-400 bg-red-500/20">{error}</div>}
        {result && (
          <div className="rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 p-4 text-white text-center">
            <div className="text-sm opacity-70 mb-1">{equation}</div>
            <div className="text-3xl font-bold font-mono">{result}</div>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function CryptoTracker() {
  const { darkMode } = useApp();
  const fallbackPrices = [
    { symbol: 'BTC', name: 'Bitcoin', price: 67500, change: 2.4, icon: '₿' },
    { symbol: 'ETH', name: 'Ethereum', price: 3200, change: -1.2, icon: 'Ξ' },
    { symbol: 'BNB', name: 'BNB', price: 380, change: 0.8, icon: '⬡' },
    { symbol: 'SOL', name: 'Solana', price: 145, change: 5.3, icon: '◎' },
    { symbol: 'XRP', name: 'XRP', price: 0.58, change: -0.4, icon: '✕' },
    { symbol: 'DOGE', name: 'Dogecoin', price: 0.12, change: 3.1, icon: '🐕' },
    { symbol: 'ADA', name: 'Cardano', price: 0.45, change: -2.1, icon: '₳' },
    { symbol: 'MATIC', name: 'Polygon', price: 0.85, change: 1.5, icon: '⬡' },
  ];
  const [prices, setPrices] = useState<(CryptoPrice & { icon?: string })[]>(fallbackPrices);
  const [provider, setProvider] = useState('fallback');

  useEffect(() => {
    fetchCryptoPrices()
      .then(data => {
        const icons = Object.fromEntries(fallbackPrices.map(item => [item.symbol, item.icon]));
        setPrices(data.prices.map(price => ({ ...price, icon: icons[price.symbol] || '◌' })));
        setProvider(data.provider);
      })
      .catch(() => setProvider('fallback'));
  }, []);

  return (
    <ToolWrapper title="Crypto Price Tracker" icon="📊">
      <div className="space-y-2">
        <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'} mb-3`}>
          {provider === 'fallback' ? 'Prices are approximate fallback values. Add live crypto API config for real-time data.' : 'Live crypto prices loaded from API.'}
        </div>
        {prices.map(({ symbol, name, price, change, icon }) => (
          <div key={symbol} className={`flex items-center justify-between p-3 rounded-xl ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold ${darkMode ? 'bg-gray-600' : 'bg-white'} shadow-sm`}>
                {icon}
              </div>
              <div>
                <div className={`font-bold text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>{symbol}</div>
                <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{name}</div>
              </div>
            </div>
            <div className="text-right">
              <div className={`font-bold text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>${price.toLocaleString()}</div>
              <div className={`text-xs font-medium ${change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                {change >= 0 ? '▲' : '▼'} {Math.abs(change)}%
              </div>
            </div>
          </div>
        ))}
      </div>
    </ToolWrapper>
  );
}

// Generic placeholder for tools not yet implemented
export function ComingSoonTool({ name, icon }: { name: string; icon: string }) {
  const { darkMode } = useApp();
  return (
    <ToolWrapper title={name} icon={icon}>
      <div className={`rounded-3xl border p-6 text-center ${darkMode ? 'border-amber-300/20 bg-amber-300/10' : 'border-amber-200 bg-amber-50'}`}>
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-3xl text-white">
          {icon}
        </div>
        <h3 className={`text-xl font-black ${darkMode ? 'text-white' : 'text-amber-950'}`}>Implementation needed</h3>
        <p className={`mx-auto mt-2 max-w-xl text-sm leading-6 ${darkMode ? 'text-amber-100' : 'text-amber-900'}`}>
          This route is registered, but no working local handler or backend integration is wired yet. Add the real component or API service before presenting live results.
        </p>
      </div>
    </ToolWrapper>
  );
}
