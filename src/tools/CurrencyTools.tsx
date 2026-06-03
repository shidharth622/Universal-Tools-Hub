import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ModernToolWrapper as ToolWrapper } from '../components/tools/ModernToolWrapper';
import { ArrowLeftRight, TrendingUp } from 'lucide-react';
import { fetchCryptoPrices } from '../utils/liveData';


const popularCurrencies = [
  { code: 'USD', name: 'US Dollar', flag: '🇺🇸' },
  { code: 'EUR', name: 'Euro', flag: '🇪🇺' },
  { code: 'GBP', name: 'British Pound', flag: '🇬🇧' },
  { code: 'INR', name: 'Indian Rupee', flag: '🇮🇳' },
  { code: 'JPY', name: 'Japanese Yen', flag: '🇯🇵' },
  { code: 'CNY', name: 'Chinese Yuan', flag: '🇨🇳' },
  { code: 'KRW', name: 'Korean Won', flag: '🇰🇷' },
  { code: 'AED', name: 'UAE Dirham', flag: '🇦🇪' },
  { code: 'SAR', name: 'Saudi Riyal', flag: '🇸🇦' },
  { code: 'CAD', name: 'Canadian Dollar', flag: '🇨🇦' },
  { code: 'AUD', name: 'Australian Dollar', flag: '🇦🇺' },
  { code: 'CHF', name: 'Swiss Franc', flag: '🇨🇭' },
  { code: 'SGD', name: 'Singapore Dollar', flag: '🇸🇬' },
  { code: 'HKD', name: 'Hong Kong Dollar', flag: '🇭🇰' },
  { code: 'NZD', name: 'New Zealand Dollar', flag: '🇳🇿' },
  { code: 'MXN', name: 'Mexican Peso', flag: '🇲🇽' },
  { code: 'BRL', name: 'Brazilian Real', flag: '🇧🇷' },
  { code: 'RUB', name: 'Russian Ruble', flag: '🇷🇺' },
  { code: 'TRY', name: 'Turkish Lira', flag: '🇹🇷' },
  { code: 'ZAR', name: 'South African Rand', flag: '🇿🇦' },
  { code: 'NOK', name: 'Norwegian Krone', flag: '🇳🇴' },
  { code: 'SEK', name: 'Swedish Krona', flag: '🇸🇪' },
  { code: 'DKK', name: 'Danish Krone', flag: '🇩🇰' },
  { code: 'PLN', name: 'Polish Zloty', flag: '🇵🇱' },
  { code: 'THB', name: 'Thai Baht', flag: '🇹🇭' },
  { code: 'MYR', name: 'Malaysian Ringgit', flag: '🇲🇾' },
  { code: 'IDR', name: 'Indonesian Rupiah', flag: '🇮🇩' },
  { code: 'PHP', name: 'Philippine Peso', flag: '🇵🇭' },
  { code: 'VND', name: 'Vietnamese Dong', flag: '🇻🇳' },
  { code: 'EGP', name: 'Egyptian Pound', flag: '🇪🇬' },
  { code: 'NGN', name: 'Nigerian Naira', flag: '🇳🇬' },
  { code: 'PKR', name: 'Pakistani Rupee', flag: '🇵🇰' },
  { code: 'BDT', name: 'Bangladeshi Taka', flag: '🇧🇩' },
  { code: 'ARS', name: 'Argentine Peso', flag: '🇦🇷' },
  { code: 'CLP', name: 'Chilean Peso', flag: '🇨🇱' },
  { code: 'COP', name: 'Colombian Peso', flag: '🇨🇴' },
  { code: 'PEN', name: 'Peruvian Sol', flag: '🇵🇪' },
  { code: 'QAR', name: 'Qatari Riyal', flag: '🇶🇦' },
  { code: 'KWD', name: 'Kuwaiti Dinar', flag: '🇰🇼' },
  { code: 'BHD', name: 'Bahraini Dinar', flag: '🇧🇭' },
];

export function CurrencyConverter() {
  const { exchangeRates, loadingRates, darkMode, currency } = useApp();
  const [amount, setAmount] = useState('1');
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState(currency || 'INR');
  const [result, setResult] = useState<number | null>(null);

  const convert = () => {
    if (!exchangeRates.USD) return;
    const amtNum = parseFloat(amount);
    if (isNaN(amtNum)) return;
    const fromRate = exchangeRates[from] || 1;
    const toRate = exchangeRates[to] || 1;
    const usdAmount = amtNum / fromRate;
    setResult(usdAmount * toRate);
  };

  useEffect(() => { convert(); }, [amount, from, to, exchangeRates]);

  const swap = () => { setFrom(to); setTo(from); };

  const popularPairs = [
    { from: 'USD', to: 'EUR' }, { from: 'USD', to: 'GBP' }, { from: 'USD', to: 'INR' },
    { from: 'EUR', to: 'USD' }, { from: 'GBP', to: 'USD' }, { from: 'JPY', to: 'USD' },
  ];

  return (
    <ToolWrapper title="Currency Converter" icon="💱">
      <div className="space-y-4">
        {loadingRates && (
          <div className="flex items-center gap-2 text-sm text-purple-500">
            <div className="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            Fetching live rates...
          </div>
        )}
        <div className="flex gap-2 items-end">
          <div className="flex-1 space-y-1">
            <label className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Amount</label>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex-1 space-y-1">
            <label className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>From</label>
            <select value={from} onChange={e => setFrom(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`}>
              {popularCurrencies.map(c => <option key={c.code} value={c.code}>{c.flag} {c.code} - {c.name}</option>)}
            </select>
          </div>
          <button onClick={swap} className="mt-5 p-2.5 rounded-xl bg-purple-100 dark:bg-purple-900/30 text-purple-600 hover:bg-purple-200 transition-all">
            <ArrowLeftRight className="w-4 h-4" />
          </button>
          <div className="flex-1 space-y-1">
            <label className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>To</label>
            <select value={to} onChange={e => setTo(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`}>
              {popularCurrencies.map(c => <option key={c.code} value={c.code}>{c.flag} {c.code} - {c.name}</option>)}
            </select>
          </div>
        </div>

        {result !== null && (
          <div className="rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 p-4 text-white">
            <div className="text-sm opacity-80">{amount} {from} equals</div>
            <div className="text-3xl font-bold">{result.toFixed(4)} {to}</div>
            <div className="text-xs opacity-60 mt-1">
              1 {from} = {((exchangeRates[to] || 1) / (exchangeRates[from] || 1)).toFixed(6)} {to}
            </div>
          </div>
        )}

        {/* All currencies result */}
        <div>
          <div className={`text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            <TrendingUp className="w-4 h-4 inline mr-1" />1 {from} in all currencies
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto">
            {popularCurrencies.slice(0, 12).map(c => {
              const rate = ((exchangeRates[c.code] || 1) / (exchangeRates[from] || 1));
              return (
                <div key={c.code} className={`flex items-center justify-between p-2 rounded-xl text-xs ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <span>{c.flag} {c.code}</span>
                  <span className="font-mono font-medium">{rate.toFixed(3)}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
          💡 Add your Exchange Rate API key for real-time rates. Rates update hourly.
        </div>
      </div>
    </ToolWrapper>
  );
}

export function CryptoConverter() {
  const [amount, setAmount] = useState('1');
  const [from, setFrom] = useState('BTC');
  const [to, setTo] = useState('USD');
  const [prices, setPrices] = useState<Record<string, number>>({
    BTC: 67500, ETH: 3200, BNB: 380, SOL: 145, XRP: 0.58,
    DOGE: 0.12, ADA: 0.45, DOT: 7.5, MATIC: 0.85, LINK: 15,
  });
  const [priceProvider, setPriceProvider] = useState('fallback');
  const { exchangeRates, darkMode } = useApp();

  useEffect(() => {
    fetchCryptoPrices()
      .then(data => {
        setPrices(current => ({
          ...current,
          ...Object.fromEntries(data.prices.map(price => [price.symbol, price.price])),
        }));
        setPriceProvider(data.provider);
      })
      .catch(() => setPriceProvider('fallback'));
  }, []);

  const fiatCurrencies = ['USD', 'EUR', 'GBP', 'INR', 'JPY'];
  const cryptos = Object.keys(prices);

  const convert = () => {
    const amt = parseFloat(amount);
    if (isNaN(amt)) return null;
    if (cryptos.includes(from) && fiatCurrencies.includes(to)) {
      return amt * prices[from] * ((exchangeRates[to] || 1) / (exchangeRates['USD'] || 1));
    } else if (fiatCurrencies.includes(from) && cryptos.includes(to)) {
      const usd = amt / ((exchangeRates[from] || 1) / (exchangeRates['USD'] || 1));
      return usd / prices[to];
    } else if (cryptos.includes(from) && cryptos.includes(to)) {
      return (amt * prices[from]) / prices[to];
    }
    return null;
  };

  const result = convert();
  const allOptions = [...cryptos.map(c => ({ code: c, label: c, type: 'crypto' })), ...fiatCurrencies.map(c => ({ code: c, label: c, type: 'fiat' }))];

  return (
    <ToolWrapper title="Crypto Converter" icon="₿">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Amount</label>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
          </div>
          <div className="space-y-1">
            <label className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>From</label>
            <select value={from} onChange={e => setFrom(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`}>
              {allOptions.map(o => <option key={o.code} value={o.code}>{o.type === 'crypto' ? '🪙' : '💵'} {o.label}</option>)}
            </select>
          </div>
        </div>
        <div className="space-y-1">
          <label className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>To</label>
          <select value={to} onChange={e => setTo(e.target.value)}
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`}>
            {allOptions.map(o => <option key={o.code} value={o.code}>{o.type === 'crypto' ? '🪙' : '💵'} {o.label}</option>)}
          </select>
        </div>
        {result !== null && (
          <div className="rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 p-4 text-white">
            <div className="text-sm opacity-80">{amount} {from} =</div>
            <div className="text-3xl font-bold">{result.toFixed(6)} {to}</div>
          </div>
        )}
        <div>
          <div className={`text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Live Crypto Prices (USD)</div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {Object.entries(prices).map(([coin, price]) => (
              <div key={coin} className={`p-2 rounded-xl text-xs ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <div className="font-bold text-orange-500">🪙 {coin}</div>
                <div className={darkMode ? 'text-gray-300' : 'text-gray-700'}>${price.toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>
        <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
          {priceProvider === 'fallback' ? 'Prices are approximate fallback values. Add live crypto API config for real-time data.' : 'Live crypto prices loaded from API.'}
        </div>
      </div>
    </ToolWrapper>
  );
}

export function ForexCalculator() {
  const { exchangeRates, darkMode } = useApp();
  const [baseCurrency, setBaseCurrency] = useState('USD');
  const [lotSize, setLotSize] = useState('1');
  const [pips, setPips] = useState('10');
  const [accountCurrency, setAccountCurrency] = useState('USD');

  const pipValue = (() => {
    const lots = parseFloat(lotSize);
    const p = parseFloat(pips);
    if (!lots || !p) return null;
    const standardLot = 100000;
    const pipVal = (0.0001 / (exchangeRates[baseCurrency] || 1)) * standardLot * lots;
    const inAccount = pipVal * (exchangeRates[accountCurrency] || 1);
    return { perPip: pipVal, total: inAccount * p };
  })();

  return (
    <ToolWrapper title="Forex Pip Calculator" icon="📈">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Currency Pair (Base)</label>
            <select value={baseCurrency} onChange={e => setBaseCurrency(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`}>
              {['EUR', 'GBP', 'AUD', 'NZD', 'USD', 'USD', 'GBP'].map((c, i) => (
                <option key={i} value={c}>{['EUR/USD', 'GBP/USD', 'AUD/USD', 'NZD/USD', 'USD/JPY', 'USD/CHF', 'GBP/JPY'][i]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Lot Size</label>
            <input type="number" value={lotSize} onChange={e => setLotSize(e.target.value)} placeholder="1"
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Number of Pips</label>
            <input type="number" value={pips} onChange={e => setPips(e.target.value)} placeholder="10"
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
          </div>
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Account Currency</label>
            <select value={accountCurrency} onChange={e => setAccountCurrency(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`}>
              {['USD', 'EUR', 'GBP', 'INR', 'JPY'].map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        {pipValue && (
          <div className="space-y-3">
            <div className={`rounded-xl p-4 ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <div className="text-sm text-gray-400">Pip Value</div>
              <div className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>${pipValue.perPip.toFixed(4)} per pip</div>
            </div>
            <div className="rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 p-4 text-white">
              <div className="text-sm opacity-80">Total P&L for {pips} pips</div>
              <div className="text-3xl font-bold">${pipValue.total.toFixed(2)} {accountCurrency}</div>
            </div>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}
