import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ModernToolWrapper as ToolWrapper } from '../components/tools/ModernToolWrapper';
import { requestAdGatedDownload } from '../utils/download';
import {
  calculateBMI,
  calculateCompoundInterest,
  calculateDiscount,
  calculateEMI,
  calculateFuel,
  calculateGST,
  calculatePercentage,
  calculateProfitLoss,
  calculateSalary,
  calculateSIP,
  calculateTip,
} from '../utils/calculations';


function InputField({ label, value, onChange, type = 'number', placeholder = '', suffix = '', prefix = '' }: any) {
  const { darkMode } = useApp();
  return (
    <div className="space-y-1">
      <label className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{label}</label>
      <div className={`flex items-center rounded-xl border transition-all focus-within:ring-2 focus-within:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-300'}`}>
        {prefix && <span className={`px-3 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{prefix}</span>}
        <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
          className={`flex-1 px-3 py-2.5 bg-transparent outline-none text-sm ${darkMode ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'}`} />
        {suffix && <span className={`px-3 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{suffix}</span>}
      </div>
    </div>
  );
}

function ResultBox({ label, value, highlight = false }: { label: string; value: string | number; highlight?: boolean }) {
  const { darkMode } = useApp();
  const [copied, setCopied] = useState(false);
  const copy = () => {
    requestAdGatedDownload({
      title: 'Copy',
      action: () => {
        navigator.clipboard.writeText(String(value));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
    });
  };
  return (
    <div className={`rounded-xl p-4 ${highlight ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white' : darkMode ? 'bg-gray-700 text-white' : 'bg-gray-50 text-gray-900'}`}>
      <div className={`text-xs font-medium mb-1 ${highlight ? 'text-purple-100' : darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{label}</div>
      <div className="flex items-center justify-between gap-2">
        <div className="text-xl font-bold">{value}</div>
        <button onClick={copy} className={`text-xs px-2 py-1 rounded-lg transition-colors ${highlight ? 'bg-white/20 hover:bg-white/30 text-white' : darkMode ? 'bg-gray-600 hover:bg-gray-500 text-gray-300' : 'bg-gray-200 hover:bg-gray-300 text-gray-600'}`}>
          {copied ? '✓' : '📋'}
        </button>
      </div>
    </div>
  );
}

function CalcButton({ label, onClick, variant = 'default', className = '' }: any) {
  const { darkMode } = useApp();
  const variants: Record<string, string> = {
    default: darkMode ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-900',
    operator: 'bg-purple-500 hover:bg-purple-600 text-white',
    equals: 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white',
    clear: 'bg-red-500/20 hover:bg-red-500/30 text-red-500',
  };
  return (
    <button onClick={onClick} className={`p-4 rounded-xl font-semibold text-lg transition-all active:scale-95 ${variants[variant]} ${className}`}>
      {label}
    </button>
  );
}

export function BasicCalculator() {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [newNum, setNewNum] = useState(true);
  const [history, setHistory] = useState<{ expression: string; result: string }[]>([]);
  const { darkMode } = useApp();

  const handleNum = (n: string) => {
    if (newNum) { setDisplay(n); setNewNum(false); }
    else setDisplay(display === '0' ? n : display + n);
  };
  const handleDot = () => { if (!display.includes('.')) setDisplay(display + '.'); setNewNum(false); };
  const handleOp = (op: string) => { setExpression(display + ' ' + op + ' '); setNewNum(true); };
  const handleEq = () => {
    try {
      const expr = expression + display;
      // eslint-disable-next-line no-eval
      const result = Function(`"use strict"; return (${expr.replace(/×/g, '*').replace(/÷/g, '/')})`)();
      const finalResult = String(parseFloat(result.toFixed(10)));
      setDisplay(finalResult);
      setExpression(expr + ' =');
      setHistory(prev => [{ expression: expr, result: finalResult }, ...prev].slice(0, 8));
      setNewNum(true);
    } catch { setDisplay('Error'); }
  };
  const handleClear = () => { setDisplay('0'); setExpression(''); setNewNum(true); };
  const handleBackspace = () => { if (display.length > 1) setDisplay(display.slice(0, -1)); else setDisplay('0'); };
  const handleSign = () => setDisplay(String(parseFloat(display) * -1));
  const handlePct = () => setDisplay(String(parseFloat(display) / 100));

  return (
    <ToolWrapper title="Basic Calculator" icon="🧮">
      <div className="space-y-4">
      <div className={`rounded-2xl overflow-hidden border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
        <div className={`p-4 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
          <div className={`text-xs mb-1 h-4 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{expression}</div>
          <div className={`text-4xl font-light text-right truncate ${darkMode ? 'text-white' : 'text-gray-900'}`}>{display}</div>
        </div>
        <div className={`grid grid-cols-4 gap-1 p-2 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
          <CalcButton label="AC" onClick={handleClear} variant="clear" />
          <CalcButton label="+/-" onClick={handleSign} variant="operator" />
          <CalcButton label="%" onClick={handlePct} variant="operator" />
          <CalcButton label="÷" onClick={() => handleOp('÷')} variant="operator" />
          {['7','8','9'].map(n => <CalcButton key={n} label={n} onClick={() => handleNum(n)} />)}
          <CalcButton label="×" onClick={() => handleOp('×')} variant="operator" />
          {['4','5','6'].map(n => <CalcButton key={n} label={n} onClick={() => handleNum(n)} />)}
          <CalcButton label="−" onClick={() => handleOp('-')} variant="operator" />
          {['1','2','3'].map(n => <CalcButton key={n} label={n} onClick={() => handleNum(n)} />)}
          <CalcButton label="+" onClick={() => handleOp('+')} variant="operator" />
          <CalcButton label="0" onClick={() => handleNum('0')} className="col-span-2" />
          <CalcButton label="." onClick={handleDot} />
          <CalcButton label="=" onClick={handleEq} variant="equals" />
        </div>
      </div>
      <div className={`rounded-2xl border p-4 ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
        <div className="flex items-center justify-between gap-3 mb-3">
          <h3 className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>History</h3>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => setHistory([])}
              className={`text-xs font-medium px-2 py-1 rounded-lg ${darkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-white text-gray-600 hover:bg-gray-100'}`}
            >
              Clear
            </button>
          )}
        </div>
        {history.length === 0 ? (
          <p className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>Your recent calculations will appear here.</p>
        ) : (
          <div className="space-y-2">
            {history.map((item, index) => (
              <button
                type="button"
                key={`${item.expression}-${index}`}
                onClick={() => { setDisplay(item.result); setExpression(item.expression + ' ='); setNewNum(true); }}
                className={`w-full rounded-xl px-3 py-2 text-left transition-colors ${darkMode ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white hover:bg-gray-100'}`}
              >
                <div className={`text-xs truncate ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{item.expression}</div>
                <div className={`text-sm font-bold truncate ${darkMode ? 'text-white' : 'text-gray-900'}`}>{item.result}</div>
              </button>
            ))}
          </div>
        )}
      </div>
      </div>
    </ToolWrapper>
  );
}

export function ScientificCalculator() {
  const [display, setDisplay] = useState('0');
  const [stack, setStack] = useState<number | null>(null);
  const [pendingOp, setPendingOp] = useState<string | null>(null);
  const [fresh, setFresh] = useState(true);
  const [angleMode, setAngleMode] = useState<'deg' | 'rad'>('deg');
  const { darkMode } = useApp();

  const readVal = () => parseFloat(display) || 0;
  const setVal = (n: number) => {
    const s = Number.isFinite(n) ? String(parseFloat(n.toPrecision(12))) : 'Error';
    setDisplay(s);
  };

  const rad = (x: number) => (angleMode === 'deg' ? (x * Math.PI) / 180 : x);
  const degOut = (x: number) => (angleMode === 'deg' ? (x * 180) / Math.PI : x);

  const applyPending = (b: number) => {
    if (stack === null || !pendingOp) return b;
    const a = stack;
    let r = b;
    switch (pendingOp) {
      case '+': r = a + b; break;
      case '−': r = a - b; break;
      case '×': r = a * b; break;
      case '÷': r = b === 0 ? NaN : a / b; break;
      case '^': r = a ** b; break;
      default: r = b;
    }
    return r;
  };

  const num = (n: string) => {
    if (fresh) {
      setDisplay(n);
      setFresh(false);
    } else {
      setDisplay(display === '0' && n !== '.' ? n : display + n);
    }
  };

  const op = (o: string) => {
    const v = readVal();
    if (stack !== null && pendingOp && !fresh) {
      const r = applyPending(v);
      setVal(r);
      setStack(r);
    } else {
      setStack(v);
    }
    setPendingOp(o);
    setFresh(true);
  };

  const equals = () => {
    if (pendingOp === null) return;
    const b = readVal();
    const r = applyPending(b);
    setVal(r);
    setStack(null);
    setPendingOp(null);
    setFresh(true);
  };

  const unary = (fn: (x: number) => number) => {
    const v = readVal();
    setVal(fn(v));
    setFresh(true);
  };

  const SciBtn = ({ label, onClick, className = '' }: { label: string; onClick: () => void; className?: string }) => (
    <button
      type="button"
      onClick={onClick}
      className={`py-2.5 px-1 rounded-lg text-sm font-semibold transition-all active:scale-95 ${darkMode ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-900'} ${className}`}
    >
      {label}
    </button>
  );

  return (
    <ToolWrapper title="Scientific Calculator" icon="🔬">
      <div className="space-y-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setAngleMode('deg')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold ${angleMode === 'deg' ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}
          >
            Deg
          </button>
          <button
            type="button"
            onClick={() => setAngleMode('rad')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold ${angleMode === 'rad' ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}
          >
            Rad
          </button>
        </div>
        <div className={`rounded-2xl p-4 border ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
          <div className={`text-xs h-4 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            {stack !== null && pendingOp ? `${stack} ${pendingOp}` : ''}
          </div>
          <div className={`text-3xl sm:text-4xl font-light text-right truncate font-mono ${darkMode ? 'text-white' : 'text-gray-900'}`}>{display}</div>
        </div>
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
          <SciBtn label="sin" onClick={() => unary(x => Math.sin(rad(x)))} />
          <SciBtn label="cos" onClick={() => unary(x => Math.cos(rad(x)))} />
          <SciBtn label="tan" onClick={() => unary(x => Math.tan(rad(x)))} />
          <SciBtn label="log" onClick={() => unary(x => Math.log10(x))} />
          <SciBtn label="ln" onClick={() => unary(x => Math.log(x))} />
          <SciBtn label="asin" onClick={() => unary(x => degOut(Math.asin(x)))} />
          <SciBtn label="acos" onClick={() => unary(x => degOut(Math.acos(x)))} />
          <SciBtn label="atan" onClick={() => unary(x => degOut(Math.atan(x)))} />
          <SciBtn label="√" onClick={() => unary(x => Math.sqrt(x))} />
          <SciBtn label="x²" onClick={() => unary(x => x * x)} />
          <SciBtn label="x³" onClick={() => unary(x => x ** 3)} />
          <SciBtn label="1/x" onClick={() => unary(x => 1 / x)} />
          <SciBtn label="n!" onClick={() => unary(x => { const n = Math.floor(Math.abs(x)); if (n > 170) return Infinity; let p = 1; for (let i = 2; i <= n; i++) p *= i; return p; })} />
          <SciBtn label="π" onClick={() => { setDisplay(String(Math.PI)); setFresh(true); }} />
          <SciBtn label="e" onClick={() => { setDisplay(String(Math.E)); setFresh(true); }} />
          <SciBtn label="xʸ" onClick={() => op('^')} className="bg-purple-500/90 hover:bg-purple-600 text-white dark:text-white" />
          <SciBtn label="AC" onClick={() => { setDisplay('0'); setStack(null); setPendingOp(null); setFresh(true); }} className="bg-red-500/20 text-red-500" />
          <SciBtn label="⌫" onClick={() => { if (fresh) return; setDisplay(display.length > 1 ? display.slice(0, -1) : '0'); }} />
          <SciBtn label="±" onClick={() => unary(x => -x)} />
          <SciBtn label="÷" onClick={() => op('÷')} className="bg-purple-500/90 hover:bg-purple-600 text-white dark:text-white" />
          {['7', '8', '9'].map(n => <SciBtn key={n} label={n} onClick={() => num(n)} />)}
          <SciBtn label="×" onClick={() => op('×')} className="bg-purple-500/90 hover:bg-purple-600 text-white dark:text-white" />
          {['4', '5', '6'].map(n => <SciBtn key={n} label={n} onClick={() => num(n)} />)}
          <SciBtn label="10ˣ" onClick={() => unary(x => 10 ** x)} className="text-xs" />
          <SciBtn label="−" onClick={() => op('−')} className="bg-purple-500/90 hover:bg-purple-600 text-white dark:text-white" />
          {['1', '2', '3'].map(n => <SciBtn key={n} label={n} onClick={() => num(n)} />)}
          <SciBtn label="%" onClick={() => unary(x => x / 100)} />
          <SciBtn label="+" onClick={() => op('+')} className="bg-purple-500/90 hover:bg-purple-600 text-white dark:text-white" />
          <SciBtn label="0" onClick={() => num('0')} className="col-span-2" />
          <SciBtn label="." onClick={() => { if (fresh) { setDisplay('0.'); setFresh(false); } else if (!display.includes('.')) setDisplay(display + '.'); }} />
          <SciBtn label="=" onClick={equals} className="col-span-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700" />
        </div>
      </div>
    </ToolWrapper>
  );
}

export function BMICalculator() {
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');
  const { darkMode } = useApp();

  const calcBMI = () => {
    if (!weight || !height) return null;
    const w = parseFloat(weight), h = parseFloat(height);
    return calculateBMI(w, h, unit)?.bmi ?? null;
  };

  const bmi = calcBMI();
  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { label: 'Underweight', color: 'text-blue-500' };
    if (bmi < 25) return { label: 'Normal weight', color: 'text-green-500' };
    if (bmi < 30) return { label: 'Overweight', color: 'text-yellow-500' };
    return { label: 'Obese', color: 'text-red-500' };
  };

  const category = bmi ? getBMICategory(bmi) : null;

  return (
    <ToolWrapper title="BMI Calculator" icon="⚖️">
      <div className="space-y-4">
        <div className="flex gap-2">
          {['metric', 'imperial'].map(u => (
            <button key={u} onClick={() => setUnit(u as any)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${unit === u ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
              {u === 'metric' ? 'Metric (kg/cm)' : 'Imperial (lb/in)'}
            </button>
          ))}
        </div>
        <InputField label="Weight" value={weight} onChange={setWeight} placeholder="70" suffix={unit === 'metric' ? 'kg' : 'lbs'} />
        <InputField label="Height" value={height} onChange={setHeight} placeholder={unit === 'metric' ? '175' : '70'} suffix={unit === 'metric' ? 'cm' : 'inches'} />
        {bmi && (
          <div className="space-y-3">
            <ResultBox label="Your BMI" value={bmi.toFixed(1)} highlight />
            <div className={`rounded-xl p-4 ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <div className={`text-sm font-medium ${category?.color}`}>{category?.label}</div>
              <div className="mt-2 grid grid-cols-4 gap-1 text-xs text-center">
                {[['< 18.5', 'Underweight', 'bg-blue-200'], ['18.5-24.9', 'Normal', 'bg-green-200'], ['25-29.9', 'Overweight', 'bg-yellow-200'], ['≥ 30', 'Obese', 'bg-red-200']].map(([range, lbl, bg]) => (
                  <div key={lbl} className={`${bg} rounded p-1`}>
                    <div className="font-medium text-gray-700">{range}</div>
                    <div className="text-gray-600">{lbl}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function AgeCalculator() {
  const [birthDate, setBirthDate] = useState('');
  const { darkMode } = useApp();

  const calcAge = () => {
    if (!birthDate) return null;
    const birth = new Date(birthDate);
    const now = new Date();
    let years = now.getFullYear() - birth.getFullYear();
    let months = now.getMonth() - birth.getMonth();
    let days = now.getDate() - birth.getDate();
    if (days < 0) { months--; days += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
    if (months < 0) { years--; months += 12; }
    const totalDays = Math.floor((now.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24));
    const totalWeeks = Math.floor(totalDays / 7);
    const totalHours = totalDays * 24;
    const nextBirthday = new Date(now.getFullYear(), birth.getMonth(), birth.getDate());
    if (nextBirthday < now) nextBirthday.setFullYear(now.getFullYear() + 1);
    const daysToNext = Math.ceil((nextBirthday.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return { years, months, days, totalDays, totalWeeks, totalHours, daysToNext };
  };

  const age = calcAge();

  return (
    <ToolWrapper title="Age Calculator" icon="🎂">
      <div className="space-y-4">
        <InputField label="Date of Birth" value={birthDate} onChange={setBirthDate} type="date" />
        {age && (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              {[['Years', age.years], ['Months', age.months], ['Days', age.days]].map(([l, v]) => (
                <div key={l} className={`rounded-xl p-3 text-center ${darkMode ? 'bg-gray-700' : 'bg-purple-50'}`}>
                  <div className="text-2xl font-bold text-purple-600">{v}</div>
                  <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{l}</div>
                </div>
              ))}
            </div>
            <ResultBox label="Total Days Lived" value={age.totalDays.toLocaleString()} />
            <ResultBox label="Total Weeks" value={age.totalWeeks.toLocaleString()} />
            <ResultBox label="Days to Next Birthday 🎉" value={age.daysToNext} highlight />
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function PercentageCalculator() {
  const [mode, setMode] = useState(0);
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const { darkMode } = useApp();

  const modes = [
    { label: 'X% of Y', calc: () => (parseFloat(a) / 100) * parseFloat(b), desc: 'What is X% of Y?' },
    { label: 'X is what % of Y', calc: () => (parseFloat(a) / parseFloat(b)) * 100, desc: 'X is what percent of Y?' },
    { label: '% Change', calc: () => ((parseFloat(b) - parseFloat(a)) / parseFloat(a)) * 100, desc: '% change from X to Y' },
  ];

  const result = a && b ? calculatePercentage(mode as 0 | 1 | 2, parseFloat(a), parseFloat(b)) : null;

  return (
    <ToolWrapper title="Percentage Calculator" icon="%">
      <div className="space-y-4">
        <div className="flex gap-1 p-1 rounded-xl bg-gray-100 dark:bg-gray-700">
          {modes.map((m, i) => (
            <button key={i} onClick={() => setMode(i)}
              className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${mode === i ? 'bg-white dark:bg-gray-600 text-purple-600 shadow-sm' : 'text-gray-500'}`}>
              {m.label}
            </button>
          ))}
        </div>
        <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{modes[mode].desc}</p>
        <div className="grid grid-cols-2 gap-3">
          <InputField label="X" value={a} onChange={setA} placeholder="25" />
          <InputField label="Y" value={b} onChange={setB} placeholder="200" />
        </div>
        {result !== null && !isNaN(result) && (
          <ResultBox label="Result" value={`${result.toFixed(4).replace(/\.?0+$/, '')}${mode === 0 ? '' : '%'}`} highlight />
        )}
      </div>
    </ToolWrapper>
  );
}

export function SIPCalculator() {
  const [monthly, setMonthly] = useState('');
  const [rate, setRate] = useState('');
  const [years, setYears] = useState('');
  const { darkMode, currencySymbol } = useApp();

  const calc = () => {
    return calculateSIP(parseFloat(monthly), parseFloat(rate), parseFloat(years));
  };

  const result = calc();

  return (
    <ToolWrapper title="SIP Calculator" icon="💰">
      <div className="space-y-4">
        <InputField label="Monthly Investment" value={monthly} onChange={setMonthly} placeholder="5000" prefix={currencySymbol} />
        <InputField label="Expected Annual Return Rate" value={rate} onChange={setRate} placeholder="12" suffix="%" />
        <InputField label="Investment Period" value={years} onChange={setYears} placeholder="10" suffix="Years" />
        {result && (
          <div className="space-y-3">
            <ResultBox label="Total Corpus (Future Value)" value={`${currencySymbol}${Math.round(result.fv).toLocaleString()}`} highlight />
            <div className="grid grid-cols-2 gap-3">
              <ResultBox label="Amount Invested" value={`${currencySymbol}${Math.round(result.invested).toLocaleString()}`} />
              <ResultBox label="Wealth Gain" value={`${currencySymbol}${Math.round(result.gains).toLocaleString()}`} />
            </div>
            <ResultBox label="Total Returns" value={`${result.returns.toFixed(1)}%`} />
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function EMICalculator() {
  const [principal, setPrincipal] = useState('');
  const [rate, setRate] = useState('');
  const [tenure, setTenure] = useState('');
  const [tenureType, setTenureType] = useState<'months' | 'years'>('years');
  const { currencySymbol } = useApp();

  const calc = () => {
    const P = parseFloat(principal);
    const n = tenureType === 'years' ? parseFloat(tenure) * 12 : parseFloat(tenure);
    return calculateEMI(P, parseFloat(rate), n);
  };

  const result = calc();

  return (
    <ToolWrapper title="EMI Calculator" icon="🏦">
      <div className="space-y-4">
        <InputField label="Loan Amount" value={principal} onChange={setPrincipal} placeholder="1000000" prefix={currencySymbol} />
        <InputField label="Annual Interest Rate" value={rate} onChange={setRate} placeholder="8.5" suffix="%" />
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Loan Tenure</label>
          <div className="flex gap-2">
            <input type="number" value={tenure} onChange={e => setTenure(e.target.value)} placeholder="10"
              className="flex-1 px-3 py-2.5 rounded-xl border bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none focus:ring-2 focus:ring-purple-500 text-sm" />
            <select value={tenureType} onChange={e => setTenureType(e.target.value as any)}
              className="px-3 py-2.5 rounded-xl border bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none text-sm">
              <option value="years">Years</option>
              <option value="months">Months</option>
            </select>
          </div>
        </div>
        {result && (
          <div className="space-y-3">
            <ResultBox label="Monthly EMI" value={`${currencySymbol}${Math.round(result.emi).toLocaleString()}`} highlight />
            <div className="grid grid-cols-2 gap-3">
              <ResultBox label="Total Amount" value={`${currencySymbol}${Math.round(result.total).toLocaleString()}`} />
              <ResultBox label="Total Interest" value={`${currencySymbol}${Math.round(result.interest).toLocaleString()}`} />
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 dark:bg-gray-700">
              <div className="bg-gradient-to-r from-purple-500 to-blue-500 h-3 rounded-full transition-all"
                style={{ width: `${100 - result.interestPct}%` }} />
            </div>
            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
              <span>Principal: {(100 - result.interestPct).toFixed(1)}%</span>
              <span>Interest: {result.interestPct.toFixed(1)}%</span>
            </div>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function GSTCalculator() {
  const [amount, setAmount] = useState('');
  const [gstRate, setGstRate] = useState('18');
  const [type, setType] = useState<'exclusive' | 'inclusive'>('exclusive');
  const { currencySymbol, darkMode } = useApp();

  const calc = () => {
    const amt = parseFloat(amount);
    return calculateGST(amt, parseFloat(gstRate), type);
  };

  const result = calc();

  return (
    <ToolWrapper title="GST Calculator" icon="🧾">
      <div className="space-y-4">
        <div className="flex gap-2">
          {['exclusive', 'inclusive'].map(t => (
            <button key={t} onClick={() => setType(t as any)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${type === t ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
              GST {t === 'exclusive' ? 'Exclusive' : 'Inclusive'}
            </button>
          ))}
        </div>
        <InputField label="Amount" value={amount} onChange={setAmount} placeholder="10000" prefix={currencySymbol} />
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">GST Rate</label>
          <div className="flex gap-2 flex-wrap">
            {['5', '12', '18', '28'].map(r => (
              <button key={r} onClick={() => setGstRate(r)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${gstRate === r ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                {r}%
              </button>
            ))}
          </div>
        </div>
        {result && (
          <div className="space-y-3">
            <ResultBox label={type === 'exclusive' ? 'Base Amount' : 'Original Amount'} value={`${currencySymbol}${result.baseAmount.toFixed(2)}`} />
            <ResultBox label={`GST Amount (${gstRate}%)`} value={`${currencySymbol}${result.gst.toFixed(2)}`} />
            <ResultBox label="Total Amount" value={`${currencySymbol}${result.total.toFixed(2)}`} highlight />
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function CompoundInterestCalculator() {
  const [principal, setPrincipal] = useState('');
  const [rate, setRate] = useState('');
  const [time, setTime] = useState('');
  const [freq, setFreq] = useState('12');
  const { currencySymbol } = useApp();

  const calc = () => {
    const P = parseFloat(principal), r = parseFloat(rate) / 100, t = parseFloat(time), n = parseFloat(freq);
    return calculateCompoundInterest(P, r * 100, t, n);
  };
  const result = calc();

  return (
    <ToolWrapper title="Compound Interest Calculator" icon="📊">
      <div className="space-y-4">
        <InputField label="Principal Amount" value={principal} onChange={setPrincipal} placeholder="100000" prefix={currencySymbol} />
        <InputField label="Annual Interest Rate" value={rate} onChange={setRate} placeholder="8" suffix="%" />
        <InputField label="Time Period" value={time} onChange={setTime} placeholder="5" suffix="Years" />
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Compounding Frequency</label>
          <select value={freq} onChange={e => setFreq(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none text-sm">
            {[['1','Annually'],['2','Semi-Annually'],['4','Quarterly'],['12','Monthly'],['365','Daily']].map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
        {result && (
          <div className="space-y-3">
            <ResultBox label="Total Amount" value={`${currencySymbol}${Math.round(result.amount).toLocaleString()}`} highlight />
            <ResultBox label="Interest Earned" value={`${currencySymbol}${Math.round(result.interest).toLocaleString()}`} />
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function DiscountCalculator() {
  const [original, setOriginal] = useState('');
  const [discount, setDiscount] = useState('');
  const { currencySymbol } = useApp();

  const result = original && discount ? calculateDiscount(parseFloat(original), parseFloat(discount)) : null;

  return (
    <ToolWrapper title="Discount Calculator" icon="🏷️">
      <div className="space-y-4">
        <InputField label="Original Price" value={original} onChange={setOriginal} placeholder="1000" prefix={currencySymbol} />
        <InputField label="Discount %" value={discount} onChange={setDiscount} placeholder="20" suffix="%" />
        {result && (
          <div className="space-y-3">
            <ResultBox label="Final Price" value={`${currencySymbol}${result.final.toFixed(2)}`} highlight />
            <ResultBox label="You Save" value={`${currencySymbol}${result.saved.toFixed(2)}`} />
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function FuelCalculator() {
  const [distance, setDistance] = useState('');
  const [mileage, setMileage] = useState('');
  const [fuelPrice, setFuelPrice] = useState('');
  const { currencySymbol } = useApp();

  const result = distance && mileage && fuelPrice ? calculateFuel(parseFloat(distance), parseFloat(mileage), parseFloat(fuelPrice)) : null;

  return (
    <ToolWrapper title="Fuel Calculator" icon="⛽">
      <div className="space-y-4">
        <InputField label="Distance" value={distance} onChange={setDistance} placeholder="500" suffix="km" />
        <InputField label="Fuel Efficiency (Mileage)" value={mileage} onChange={setMileage} placeholder="15" suffix="km/L" />
        <InputField label="Fuel Price per Litre" value={fuelPrice} onChange={setFuelPrice} placeholder="100" prefix={currencySymbol} />
        {result && (
          <div className="space-y-3">
            <ResultBox label="Fuel Required" value={`${result.litres.toFixed(2)} Litres`} />
            <ResultBox label="Trip Cost" value={`${currencySymbol}${result.cost.toFixed(2)}`} highlight />
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function ProfitLossCalculator() {
  const [cost, setCost] = useState('');
  const [selling, setSelling] = useState('');
  const { currencySymbol } = useApp();

  const result = cost && selling ? calculateProfitLoss(parseFloat(cost), parseFloat(selling)) : null;

  return (
    <ToolWrapper title="Profit & Loss Calculator" icon="📉">
      <div className="space-y-4">
        <InputField label="Cost Price" value={cost} onChange={setCost} placeholder="1000" prefix={currencySymbol} />
        <InputField label="Selling Price" value={selling} onChange={setSelling} placeholder="1200" prefix={currencySymbol} />
        {result && (
          <div className="space-y-3">
            <div className={`rounded-xl p-4 ${result.isProfit ? 'bg-green-500/20 border border-green-500/30' : 'bg-red-500/20 border border-red-500/30'}`}>
              <div className={`font-bold text-xl ${result.isProfit ? 'text-green-500' : 'text-red-500'}`}>
                {result.isProfit ? '📈 Profit' : '📉 Loss'}
              </div>
              <div className={`text-3xl font-bold ${result.isProfit ? 'text-green-600' : 'text-red-600'}`}>
                {currencySymbol}{Math.abs(result.diff).toFixed(2)}
              </div>
            </div>
            <ResultBox label={`${result.isProfit ? 'Profit' : 'Loss'} Percentage`} value={`${Math.abs(result.pct).toFixed(2)}%`} highlight />
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function SalaryCalculator() {
  const [annual, setAnnual] = useState('');
  const [taxRate, setTaxRate] = useState('20');
  const { currencySymbol } = useApp();

  const calc = () => {
    const gross = parseFloat(annual);
    return calculateSalary(gross, parseFloat(taxRate));
  };
  const result = calc();

  return (
    <ToolWrapper title="Salary Calculator" icon="💵">
      <div className="space-y-4">
        <InputField label="Annual Gross Salary" value={annual} onChange={setAnnual} placeholder="60000" prefix={currencySymbol} />
        <InputField label="Income Tax Rate" value={taxRate} onChange={setTaxRate} placeholder="20" suffix="%" />
        {result && (
          <div className="space-y-3">
            <ResultBox label="Monthly Net" value={`${currencySymbol}${Math.round(result.monthly).toLocaleString()}`} highlight />
            <div className="grid grid-cols-2 gap-3">
              <ResultBox label="Weekly" value={`${currencySymbol}${Math.round(result.weekly).toLocaleString()}`} />
              <ResultBox label="Daily" value={`${currencySymbol}${Math.round(result.daily).toLocaleString()}`} />
            </div>
            <ResultBox label="Annual Tax" value={`${currencySymbol}${Math.round(result.tax).toLocaleString()}`} />
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function TipCalculator() {
  const [bill, setBill] = useState('');
  const [tip, setTip] = useState('15');
  const [people, setPeople] = useState('1');
  const { currencySymbol } = useApp();

  const result = bill ? calculateTip(parseFloat(bill), parseFloat(tip), parseInt(people)) : null;

  return (
    <ToolWrapper title="Tip Calculator" icon="🍽️">
      <div className="space-y-4">
        <InputField label="Bill Amount" value={bill} onChange={setBill} prefix={currencySymbol} placeholder="100" />
        <div className="flex gap-2 flex-wrap">
          {['10','15','18','20','25'].map(t => (
            <button key={t} onClick={() => setTip(t)}
              className={`px-4 py-2 rounded-xl text-sm font-medium ${tip === t ? 'bg-purple-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}>
              {t}%
            </button>
          ))}
        </div>
        <InputField label="Number of People" value={people} onChange={setPeople} placeholder="2" />
        {result && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <ResultBox label="Tip Amount" value={`${currencySymbol}${result.tipAmt.toFixed(2)}`} />
              <ResultBox label="Total Bill" value={`${currencySymbol}${result.total.toFixed(2)}`} />
            </div>
            <ResultBox label="Per Person" value={`${currencySymbol}${result.perPerson.toFixed(2)}`} highlight />
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function DateDifferenceCalculator() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const { darkMode } = useApp();

  const result = (() => {
    if (!startDate || !endDate) return null;
    const start = new Date(`${startDate}T00:00:00`);
    const end = new Date(`${endDate}T00:00:00`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
    const totalDays = Math.round(Math.abs(end.getTime() - start.getTime()) / 86400000);
    const years = Math.floor(totalDays / 365);
    const months = Math.floor((totalDays % 365) / 30);
    const days = (totalDays % 365) % 30;
    return { totalDays, weeks: Math.floor(totalDays / 7), remainingDays: totalDays % 7, years, months, days };
  })();

  return (
    <ToolWrapper title="Date Difference Calculator" icon="D">
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InputField label="Start Date" value={startDate} onChange={setStartDate} type="date" />
          <InputField label="End Date" value={endDate} onChange={setEndDate} type="date" />
        </div>
        {result && (
          <div className="space-y-3">
            <ResultBox label="Total Days" value={result.totalDays.toLocaleString()} highlight />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <ResultBox label="Weeks + Days" value={`${result.weeks} weeks, ${result.remainingDays} days`} />
              <ResultBox label="Approx. Years/Months/Days" value={`${result.years}y ${result.months}m ${result.days}d`} />
            </div>
          </div>
        )}
        <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>Result counts the gap between the selected dates.</p>
      </div>
    </ToolWrapper>
  );
}

type AreaShape = 'rectangle' | 'circle' | 'triangle' | 'cube' | 'cylinder';

export function AreaVolumeCalculator() {
  const [shape, setShape] = useState<AreaShape>('rectangle');
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const { darkMode } = useApp();

  const result = (() => {
    const x = parseFloat(a), y = parseFloat(b);
    if (shape === 'rectangle' && x > 0 && y > 0) return { label: 'Area', value: x * y, unit: 'sq units' };
    if (shape === 'circle' && x > 0) return { label: 'Area', value: Math.PI * x * x, unit: 'sq units' };
    if (shape === 'triangle' && x > 0 && y > 0) return { label: 'Area', value: (x * y) / 2, unit: 'sq units' };
    if (shape === 'cube' && x > 0) return { label: 'Volume', value: x ** 3, unit: 'cu units' };
    if (shape === 'cylinder' && x > 0 && y > 0) return { label: 'Volume', value: Math.PI * x * x * y, unit: 'cu units' };
    return null;
  })();

  const shapes: { id: AreaShape; label: string }[] = [
    { id: 'rectangle', label: 'Rectangle' },
    { id: 'circle', label: 'Circle' },
    { id: 'triangle', label: 'Triangle' },
    { id: 'cube', label: 'Cube' },
    { id: 'cylinder', label: 'Cylinder' },
  ];

  return (
    <ToolWrapper title="Area & Volume Calculator" icon="A">
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {shapes.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => { setShape(item.id); setA(''); setB(''); }}
              className={`py-2 rounded-xl text-xs font-bold transition-all ${shape === item.id ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}
            >
              {item.label}
            </button>
          ))}
        </div>
        {shape === 'rectangle' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField label="Length" value={a} onChange={setA} placeholder="10" />
            <InputField label="Width" value={b} onChange={setB} placeholder="5" />
          </div>
        )}
        {shape === 'circle' && <InputField label="Radius" value={a} onChange={setA} placeholder="7" />}
        {shape === 'triangle' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField label="Base" value={a} onChange={setA} placeholder="12" />
            <InputField label="Height" value={b} onChange={setB} placeholder="8" />
          </div>
        )}
        {shape === 'cube' && <InputField label="Side" value={a} onChange={setA} placeholder="4" />}
        {shape === 'cylinder' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField label="Radius" value={a} onChange={setA} placeholder="5" />
            <InputField label="Height" value={b} onChange={setB} placeholder="10" />
          </div>
        )}
        {result && <ResultBox label={result.label} value={`${result.value.toFixed(2)} ${result.unit}`} highlight />}
      </div>
    </ToolWrapper>
  );
}

export function TimeDurationCalculator() {
  const [hours, setHours] = useState('');
  const [minutes, setMinutes] = useState('');
  const [seconds, setSeconds] = useState('');

  const totalSeconds =
    (parseFloat(hours) || 0) * 3600 +
    (parseFloat(minutes) || 0) * 60 +
    (parseFloat(seconds) || 0);

  return (
    <ToolWrapper title="Time Duration Calculator" icon="T">
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <InputField label="Hours" value={hours} onChange={setHours} placeholder="2" />
          <InputField label="Minutes" value={minutes} onChange={setMinutes} placeholder="30" />
          <InputField label="Seconds" value={seconds} onChange={setSeconds} placeholder="15" />
        </div>
        {totalSeconds > 0 && (
          <div className="space-y-3">
            <ResultBox label="Total Seconds" value={Math.round(totalSeconds).toLocaleString()} highlight />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <ResultBox label="Total Minutes" value={(totalSeconds / 60).toFixed(2)} />
              <ResultBox label="Total Hours" value={(totalSeconds / 3600).toFixed(4)} />
            </div>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}
