import { useEffect, useMemo, useState } from 'react';
import { Copy, Download, Plus, Printer, RefreshCw, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { requestAdGatedDownload } from '../utils/download';
import {
  bakingTable,
  categorizeGroceryItem,
  convertCookingUnit,
  cookingUnits,
  cupProfiles,
  groceryKeywords,
  leftoverRecipes,
  mealData,
  recipeNameTemplates,
  safeReadStorage,
  safeWriteStorage,
  spiceMixRatios,
  substituteData,
  tiffinIdeas,
  type CookingUnit,
  type CupProfile,
  type DietPreference,
  type MealSlot,
} from '../data/recipeFoodData';

type SelectOption = { value: string; label: string };

const currencyOptions = [
  { value: 'INR', symbol: '₹' },
  { value: 'USD', symbol: '$' },
  { value: 'EUR', symbol: '€' },
  { value: 'GBP', symbol: '£' },
];

function copyText(title: string, text: string) {
  requestAdGatedDownload({
    title,
    action: () => navigator.clipboard.writeText(text),
  });
}

function downloadText(filename: string, text: string) {
  requestAdGatedDownload({
    title: 'Download text',
    action: () => {
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
    },
  });
}

function formatNumber(value: number, digits = 2) {
  if (!Number.isFinite(value)) return '0';
  return value.toLocaleString(undefined, { maximumFractionDigits: digits });
}

function Panel({ title, children, actions }: { title: string; children: React.ReactNode; actions?: React.ReactNode }) {
  const { darkMode } = useApp();
  return (
    <section className={`rounded-2xl border p-4 sm:p-5 ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'} shadow-sm`}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className={`text-base font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{title}</h3>
        {actions}
      </div>
      {children}
    </section>
  );
}

function ToolShell({ title, description, children, preview, notes }: { title: string; description: string; children: React.ReactNode; preview: React.ReactNode; notes: React.ReactNode }) {
  const { darkMode } = useApp();
  return (
    <div className="space-y-6">
      <div className={`rounded-3xl border p-5 sm:p-6 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} shadow-sm`}>
        <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{description}</p>
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-5">{children}</div>
        <div className="lg:sticky lg:top-24 lg:self-start">{preview}</div>
      </div>
      <SeoSections title={title} notes={notes} />
    </div>
  );
}

function SeoSections({ title, notes }: { title: string; notes: React.ReactNode }) {
  const { darkMode } = useApp();
  const faqs = [
    ['Is this food tool free?', 'Yes. It runs free in your browser.'],
    ['Does this tool save my data?', 'Calculator tools do not need backend storage. Inventory tools save locally in this browser only.'],
    ['Can I use it for Indian recipes?', 'Yes. The recipe tools include Indian cooking units, tiffin ideas, masala ratios, and local meal datasets.'],
  ];
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <Panel title="How to use">
        <ol className={`list-decimal space-y-2 pl-5 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
          <li>Enter the values requested in the form.</li>
          <li>Review the live preview on the side or below on mobile.</li>
          <li>Copy, print, download, reset, or adjust values as needed.</li>
        </ol>
      </Panel>
      <Panel title="Logic">
        <div className={`text-sm leading-relaxed ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{notes}</div>
      </Panel>
      <Panel title="FAQ">
        <div className="space-y-3">
          {faqs.map(([q, a]) => (
            <div key={q}>
              <div className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{q}</div>
              <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{a}</p>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

function Preview({ title, empty, children, copyValue, onReset, extraActions }: { title: string; empty?: boolean; children: React.ReactNode; copyValue?: string; onReset?: () => void; extraActions?: React.ReactNode }) {
  const { darkMode } = useApp();
  return (
    <Panel
      title={title}
      actions={
        <div className="flex gap-2">
          {copyValue && (
            <button type="button" onClick={() => copyText(title, copyValue)} aria-label={`Copy ${title}`} className={iconButton(darkMode)}>
              <Copy className="h-4 w-4" />
            </button>
          )}
          {extraActions}
          {onReset && (
            <button type="button" onClick={onReset} aria-label="Reset" className={iconButton(darkMode)}>
              <RefreshCw className="h-4 w-4" />
            </button>
          )}
        </div>
      }
    >
      {empty ? <EmptyPreview /> : children}
    </Panel>
  );
}

function EmptyPreview() {
  const { darkMode } = useApp();
  return (
    <div className={`rounded-2xl border border-dashed p-6 text-center text-sm ${darkMode ? 'border-gray-700 text-gray-400' : 'border-gray-300 text-gray-500'}`}>
      Enter values to see preview
    </div>
  );
}

function iconButton(darkMode: boolean) {
  return `rounded-xl p-2 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-800 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`;
}

function TextInput({ label, value, onChange, type = 'text', placeholder = '', min }: { label: string; value: string; onChange: (value: string) => void; type?: string; placeholder?: string; min?: number }) {
  const { darkMode } = useApp();
  return (
    <label className="block space-y-1">
      <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{label}</span>
      <input
        type={type}
        min={min}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'}`}
      />
    </label>
  );
}

function SelectInput({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: SelectOption[] }) {
  const { darkMode } = useApp();
  return (
    <label className="block space-y-1">
      <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{label}</span>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
      >
        {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}

function TextArea({ label, value, onChange, placeholder = '' }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string }) {
  const { darkMode } = useApp();
  return (
    <label className="block space-y-1">
      <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{label}</span>
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        rows={6}
        placeholder={placeholder}
        className={`w-full resize-y rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'}`}
      />
    </label>
  );
}

function Button({ children, onClick, variant = 'primary', type = 'button', disabled = false }: { children: React.ReactNode; onClick?: () => void; variant?: 'primary' | 'secondary' | 'danger'; type?: 'button' | 'submit'; disabled?: boolean }) {
  const { darkMode } = useApp();
  const styles = {
    primary: 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700',
    secondary: darkMode ? 'bg-gray-800 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200',
    danger: 'bg-red-500/15 text-red-500 hover:bg-red-500/25',
  };
  return (
    <button type={type} disabled={disabled} onClick={onClick} className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]}`}>
      {children}
    </button>
  );
}

function ResultTable({ headers, rows }: { headers: string[]; rows: (string | number)[][] }) {
  const { darkMode } = useApp();
  return (
    <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-700">
      <table className="min-w-full text-left text-sm">
        <thead className={darkMode ? 'bg-gray-800 text-gray-300' : 'bg-gray-50 text-gray-600'}>
          <tr>{headers.map(h => <th key={h} scope="col" className="px-3 py-2 font-bold">{h}</th>)}</tr>
        </thead>
        <tbody className={darkMode ? 'divide-y divide-gray-700 text-gray-200' : 'divide-y divide-gray-200 text-gray-700'}>
          {rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j} className="px-3 py-2">{cell}</td>)}</tr>)}
        </tbody>
      </table>
    </div>
  );
}

function ErrorText({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-sm font-medium text-red-500">{message}</p>;
}

const unitOptions = cookingUnits.map(unit => ({ value: unit, label: unit }));

type IngredientRow = { id: number; name: string; quantity: string; unit: CookingUnit };

export function IngredientQuantityCalculator() {
  const [originalServings, setOriginalServings] = useState('4');
  const [desiredServings, setDesiredServings] = useState('8');
  const [rows, setRows] = useState<IngredientRow[]>([{ id: 1, name: 'Rice', quantity: '200', unit: 'gram' }]);
  const original = Number(originalServings);
  const desired = Number(desiredServings);
  const error = original <= 0 ? 'Please enter an original serving value greater than 0.' : desired <= 0 ? 'Please enter a desired serving value greater than 0.' : '';
  const results = !error ? rows.filter(r => r.name.trim() && Number(r.quantity) > 0).map(r => ({ ...r, converted: Number(r.quantity) * desired / original })) : [];
  const copyValue = `Recipe scaling: ${original} to ${desired} servings\n${results.map(r => `${r.name}: ${formatNumber(r.converted)} ${r.unit}`).join('\n')}`;
  const reset = () => { setOriginalServings('4'); setDesiredServings('8'); setRows([{ id: 1, name: 'Rice', quantity: '200', unit: 'gram' }]); };

  return (
    <ToolShell title="Ingredient Quantity Calculator" description="Scale recipe ingredients for any serving size with exact serving-ratio math." notes={<p>Formula: new quantity = original quantity × desired servings ÷ original servings.</p>} preview={
      <Preview title="Recipe Scaling Preview" empty={!!error || results.length === 0} copyValue={!error && results.length ? copyValue : undefined} onReset={reset}>
        <div className="space-y-3">
          <div className="text-2xl font-black text-purple-500">{original} → {desired} servings</div>
          <ResultTable headers={['Ingredient', 'Original', 'Converted']} rows={results.map(r => [r.name, `${r.quantity} ${r.unit}`, `${formatNumber(r.converted)} ${r.unit}`])} />
        </div>
      </Preview>
    }>
      <Panel title="Recipe details">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <TextInput label="Original servings" value={originalServings} onChange={setOriginalServings} type="number" min={1} />
          <TextInput label="Desired servings" value={desiredServings} onChange={setDesiredServings} type="number" min={1} />
        </div>
        <ErrorText message={error} />
      </Panel>
      <Panel title="Ingredients">
        <div className="space-y-3">
          {rows.map(row => (
            <div key={row.id} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_120px_120px_44px]">
              <TextInput label="Ingredient" value={row.name} onChange={value => setRows(rows.map(r => r.id === row.id ? { ...r, name: value } : r))} />
              <TextInput label="Quantity" value={row.quantity} onChange={value => setRows(rows.map(r => r.id === row.id ? { ...r, quantity: value } : r))} type="number" min={0} />
              <SelectInput label="Unit" value={row.unit} onChange={value => setRows(rows.map(r => r.id === row.id ? { ...r, unit: value as CookingUnit } : r))} options={unitOptions} />
              <div className="flex items-end">
                <button aria-label="Remove ingredient" type="button" onClick={() => setRows(rows.filter(r => r.id !== row.id))} className="rounded-xl p-3 text-red-500 hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
          <Button onClick={() => setRows([...rows, { id: Date.now(), name: '', quantity: '', unit: 'gram' }])} variant="secondary"><Plus className="h-4 w-4" /> Add Ingredient</Button>
        </div>
      </Panel>
    </ToolShell>
  );
}

export function CookingUnitConverter() {
  const [value, setValue] = useState('1');
  const [from, setFrom] = useState<CookingUnit>('cup');
  const [to, setTo] = useState<CookingUnit>('ml');
  const [profile, setProfile] = useState<CupProfile>('water');
  const result = convertCookingUnit(Number(value), from, to, profile);
  const copyValue = result ? `${value} ${from} = ${formatNumber(result.value, 4)} ${to}\n${result.note}` : '';
  const reset = () => { setValue('1'); setFrom('cup'); setTo('ml'); setProfile('water'); };
  return (
    <ToolShell title="Cooking Unit Converter" description="Convert common kitchen units instantly, including ingredient-aware cup approximations." notes={<p>Direct conversions use standard unit factors. Cup conversions depend on ingredient density and show an approximation note.</p>} preview={
      <Preview title="Conversion Preview" empty={!result} copyValue={result ? copyValue : undefined} onReset={reset}>
        <div className="space-y-3">
          <div className="text-3xl font-black text-purple-500">{formatNumber(result?.value || 0, 4)} {to}</div>
          <p className="text-sm text-gray-500 dark:text-gray-400">{result?.formula}</p>
          <p className="rounded-xl bg-purple-500/10 p-3 text-sm text-purple-600 dark:text-purple-300">{result?.note}</p>
        </div>
      </Preview>
    }>
      <Panel title="Convert units">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <TextInput label="Value" value={value} onChange={setValue} type="number" min={0} />
          <SelectInput label="From unit" value={from} onChange={v => setFrom(v as CookingUnit)} options={unitOptions} />
          <SelectInput label="To unit" value={to} onChange={v => setTo(v as CookingUnit)} options={unitOptions} />
        </div>
        {(from === 'cup' || to === 'cup') && <SelectInput label="Ingredient type for cup conversion" value={profile} onChange={v => setProfile(v as CupProfile)} options={Object.entries(cupProfiles).map(([value, p]) => ({ value, label: p.label }))} />}
        <ErrorText message={!result ? 'Unsupported conversion. Try a supported cooking unit pair or cup profile.' : undefined} />
      </Panel>
    </ToolShell>
  );
}

type CalorieRow = { id: number; name: string; quantity: string; unit: 'gram' | 'ml' | 'piece'; calories: string };

export function RecipeCaloriesCalculator() {
  const [servings, setServings] = useState('4');
  const [rows, setRows] = useState<CalorieRow[]>([{ id: 1, name: 'Paneer', quantity: '200', unit: 'gram', calories: '265' }]);
  const validRows = rows.filter(r => r.name.trim() && Number(r.quantity) > 0 && Number(r.calories) >= 0);
  const breakdown = validRows.map(r => ({ ...r, total: r.unit === 'piece' ? Number(r.quantity) * Number(r.calories) : Number(r.quantity) * Number(r.calories) / 100 }));
  const total = breakdown.reduce((sum, r) => sum + r.total, 0);
  const perServing = Number(servings) > 0 ? total / Number(servings) : 0;
  const badge = perServing < 300 ? 'Low' : perServing <= 600 ? 'Medium' : 'High';
  const reset = () => { setServings('4'); setRows([{ id: 1, name: 'Paneer', quantity: '200', unit: 'gram', calories: '265' }]); };
  const copyValue = `Total calories: ${formatNumber(total)}\nCalories per serving: ${formatNumber(perServing)}\n${breakdown.map(r => `${r.name}: ${formatNumber(r.total)} kcal`).join('\n')}`;
  return (
    <ToolShell title="Recipe Calories Calculator" description="Calculate total recipe calories and per-serving calories from manual nutrition values." notes={<p>Formula: ingredient calories = quantity × calories per 100 g/ml ÷ 100, or pieces × calories per piece. Optional future nutrition APIs should be connected through backend environment variables, not frontend secret keys.</p>} preview={
      <Preview title="Nutrition Preview" empty={breakdown.length === 0 || Number(servings) <= 0} copyValue={breakdown.length ? copyValue : undefined} onReset={reset}>
        <div className="space-y-3">
          <div className="flex items-center justify-between"><span className="text-sm text-gray-500">Per serving</span><span className="rounded-full bg-purple-500/15 px-3 py-1 text-xs font-bold text-purple-500">{badge}</span></div>
          <div className="text-3xl font-black text-purple-500">{formatNumber(perServing)} kcal</div>
          <ResultTable headers={['Ingredient', 'Calories']} rows={breakdown.map(r => [r.name, `${formatNumber(r.total)} kcal`])} />
        </div>
      </Preview>
    }>
      <Panel title="Calories input">
        <TextInput label="Number of servings" value={servings} onChange={setServings} type="number" min={1} />
        <div className="space-y-3">
          {rows.map(row => (
            <div key={row.id} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_100px_100px_150px_44px]">
              <TextInput label="Ingredient" value={row.name} onChange={v => setRows(rows.map(r => r.id === row.id ? { ...r, name: v } : r))} />
              <TextInput label="Quantity" value={row.quantity} onChange={v => setRows(rows.map(r => r.id === row.id ? { ...r, quantity: v } : r))} type="number" />
              <SelectInput label="Unit" value={row.unit} onChange={v => setRows(rows.map(r => r.id === row.id ? { ...r, unit: v as CalorieRow['unit'] } : r))} options={['gram', 'ml', 'piece'].map(v => ({ value: v, label: v }))} />
              <TextInput label={row.unit === 'piece' ? 'Calories/piece' : 'Calories/100'} value={row.calories} onChange={v => setRows(rows.map(r => r.id === row.id ? { ...r, calories: v } : r))} type="number" />
              <div className="flex items-end"><button aria-label="Remove ingredient" type="button" onClick={() => setRows(rows.filter(r => r.id !== row.id))} className="rounded-xl p-3 text-red-500 hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></button></div>
            </div>
          ))}
          <Button variant="secondary" onClick={() => setRows([...rows, { id: Date.now(), name: '', quantity: '', unit: 'gram', calories: '' }])}><Plus className="h-4 w-4" /> Add Ingredient</Button>
        </div>
      </Panel>
    </ToolShell>
  );
}

type CostRow = { id: number; name: string; used: string; unit: CookingUnit; pack: string; price: string };

export function RecipeCostCalculator() {
  const [servings, setServings] = useState('4');
  const [currency, setCurrency] = useState('INR');
  const [rows, setRows] = useState<CostRow[]>([{ id: 1, name: 'Flour', used: '200', unit: 'gram', pack: '1000', price: '60' }]);
  const symbol = currencyOptions.find(c => c.value === currency)?.symbol || currency;
  const breakdown = rows.filter(r => r.name && Number(r.used) > 0 && Number(r.pack) > 0 && Number(r.price) >= 0).map(r => ({ ...r, cost: Number(r.price) * Number(r.used) / Number(r.pack) }));
  const total = breakdown.reduce((sum, r) => sum + r.cost, 0);
  const perServing = Number(servings) > 0 ? total / Number(servings) : 0;
  const reset = () => { setServings('4'); setCurrency('INR'); setRows([{ id: 1, name: 'Flour', used: '200', unit: 'gram', pack: '1000', price: '60' }]); };
  const copyValue = `Total cost: ${symbol}${formatNumber(total)}\nCost per serving: ${symbol}${formatNumber(perServing)}\n${breakdown.map(r => `${r.name}: ${symbol}${formatNumber(r.cost)}`).join('\n')}`;
  return (
    <ToolShell title="Recipe Cost Calculator" description="Calculate full recipe cost, ingredient-wise spend, and cost per serving." notes={<p>Formula: cost used = pack price × quantity used ÷ pack quantity.</p>} preview={
      <Preview title="Cost Preview" empty={breakdown.length === 0 || Number(servings) <= 0} copyValue={copyValue} onReset={reset}>
        <div className="space-y-3">
          <div className="text-3xl font-black text-purple-500">{symbol}{formatNumber(perServing)} / serving</div>
          <ResultTable headers={['Ingredient', 'Cost']} rows={breakdown.map(r => [r.name, `${symbol}${formatNumber(r.cost)}`])} />
          <div className="font-bold">Total: {symbol}{formatNumber(total)}</div>
        </div>
      </Preview>
    }>
      <Panel title="Cost inputs">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <TextInput label="Number of servings" value={servings} onChange={setServings} type="number" min={1} />
          <SelectInput label="Currency" value={currency} onChange={setCurrency} options={currencyOptions.map(c => ({ value: c.value, label: `${c.value} ${c.symbol}` }))} />
        </div>
        <div className="space-y-3">
          {rows.map(row => (
            <div key={row.id} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_90px_100px_110px_110px_44px]">
              <TextInput label="Ingredient" value={row.name} onChange={v => setRows(rows.map(r => r.id === row.id ? { ...r, name: v } : r))} />
              <TextInput label="Used" value={row.used} onChange={v => setRows(rows.map(r => r.id === row.id ? { ...r, used: v } : r))} type="number" />
              <SelectInput label="Unit" value={row.unit} onChange={v => setRows(rows.map(r => r.id === row.id ? { ...r, unit: v as CookingUnit } : r))} options={unitOptions} />
              <TextInput label="Pack qty" value={row.pack} onChange={v => setRows(rows.map(r => r.id === row.id ? { ...r, pack: v } : r))} type="number" />
              <TextInput label="Pack price" value={row.price} onChange={v => setRows(rows.map(r => r.id === row.id ? { ...r, price: v } : r))} type="number" />
              <div className="flex items-end"><button aria-label="Remove ingredient" type="button" onClick={() => setRows(rows.filter(r => r.id !== row.id))} className="rounded-xl p-3 text-red-500 hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></button></div>
            </div>
          ))}
          <Button variant="secondary" onClick={() => setRows([...rows, { id: Date.now(), name: '', used: '', unit: 'gram', pack: '', price: '' }])}><Plus className="h-4 w-4" /> Add Ingredient</Button>
        </div>
      </Panel>
    </ToolShell>
  );
}

export function GroceryListGenerator() {
  const [recipeName, setRecipeName] = useState('Dinner Prep');
  const [people, setPeople] = useState('4');
  const [ingredients, setIngredients] = useState('onion 2\nrice 1 kg\nmilk 1 liter\nturmeric 1 tsp\napple 4');
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const items = ingredients.split('\n').map(x => x.trim()).filter(Boolean);
  const grouped = items.reduce<Record<string, string[]>>((acc, item) => {
    const category = categorizeGroceryItem(item);
    acc[category] = [...(acc[category] || []), item];
    return acc;
  }, {});
  const text = `${recipeName} grocery list for ${people} people\n` + Object.entries(grouped).map(([cat, list]) => `${cat}\n${list.map(i => `- ${i}`).join('\n')}`).join('\n\n');
  const reset = () => { setRecipeName('Dinner Prep'); setPeople('4'); setIngredients(''); setChecked({}); };
  return (
    <ToolShell title="Grocery List Generator" description="Turn recipe ingredients into a categorized shopping checklist using local keyword matching." notes={<p>Items are categorized by keyword rules across vegetables, fruits, dairy, grains, pulses, spices, oils, sweeteners, bakery, frozen, and others.</p>} preview={
      <Preview title="Shopping List Preview" empty={items.length === 0} copyValue={text} onReset={reset} extraActions={<><button type="button" onClick={() => window.print()} aria-label="Print list" className={iconButton(useApp().darkMode)}><Printer className="h-4 w-4" /></button><button type="button" onClick={() => downloadText('grocery-list.txt', text)} aria-label="Download list" className={iconButton(useApp().darkMode)}><Download className="h-4 w-4" /></button></>}>
        <div className="space-y-4">
          <div className="font-bold">{recipeName} · {people} people</div>
          {Object.entries(grouped).map(([cat, list]) => (
            <div key={cat}>
              <h4 className="mb-2 text-sm font-bold text-purple-500">{cat}</h4>
              <div className="space-y-2">{list.map(item => <label key={item} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!checked[item]} onChange={e => setChecked({ ...checked, [item]: e.target.checked })} /> <span className={checked[item] ? 'line-through opacity-60' : ''}>{item}</span></label>)}</div>
            </div>
          ))}
        </div>
      </Preview>
    }>
      <Panel title="Recipe ingredients">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <TextInput label="Recipe name" value={recipeName} onChange={setRecipeName} />
          <TextInput label="Number of people" value={people} onChange={setPeople} type="number" min={1} />
        </div>
        <TextArea label="Ingredients list" value={ingredients} onChange={setIngredients} placeholder="One item per line, quantity optional" />
      </Panel>
    </ToolShell>
  );
}

function getMealSource(diet: DietPreference, cuisine: string) {
  const dietData = mealData[diet] as Record<string, Record<MealSlot, readonly string[]>>;
  return dietData[cuisine] || dietData.Mixed || (mealData.normal.Mixed as Record<MealSlot, readonly string[]>);
}

export function MealPlanner() {
  const [planType, setPlanType] = useState('daily');
  const [diet, setDiet] = useState<DietPreference>('vegetarian');
  const [people, setPeople] = useState('4');
  const [cuisine, setCuisine] = useState('Indian');
  const [seed, setSeed] = useState(0);
  const source = getMealSource(diet, cuisine);
  const days = planType === 'weekly' ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['Today'];
  const plan = days.map((day, i) => ({
    day,
    breakfast: source.breakfast[(i + seed) % source.breakfast.length],
    lunch: source.lunch[(i + seed) % source.lunch.length],
    snack: source.snack[(i + seed) % source.snack.length],
    dinner: source.dinner[(i + seed) % source.dinner.length],
  }));
  const grocery = Array.from(new Set(plan.flatMap(p => Object.values(p).join(' ').split(/\s+/)).filter(w => w.length > 4))).slice(0, 12);
  const prepTime = planType === 'weekly' ? 420 : 60;
  const text = plan.map(p => `${p.day}: Breakfast ${p.breakfast}, Lunch ${p.lunch}, Snack ${p.snack}, Dinner ${p.dinner}`).join('\n');
  const reset = () => { setPlanType('daily'); setDiet('vegetarian'); setPeople('4'); setCuisine('Indian'); setSeed(0); };
  return (
    <ToolShell title="Meal Planner" description="Generate daily or weekly meal plans from curated local meal data. No AI claim, no fake API." notes={<p>Plans rotate through locally stored meal options by diet and cuisine. Grocery suggestions are extracted from selected meal names.</p>} preview={
      <Preview title="Meal Plan Preview" copyValue={`${text}\nPrep estimate: ${prepTime} minutes`} onReset={reset}>
        <div className="space-y-4">
          <div className="text-sm font-bold text-purple-500">{people} people · approx {prepTime} min prep</div>
          {plan.map(p => <div key={p.day} className="rounded-2xl bg-purple-500/10 p-3 text-sm"><b>{p.day}</b><br />Breakfast: {p.breakfast}<br />Lunch: {p.lunch}<br />Snack: {p.snack}<br />Dinner: {p.dinner}</div>)}
          <div><b>Grocery suggestions:</b> {grocery.join(', ')}</div>
        </div>
      </Preview>
    }>
      <Panel title="Plan settings">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SelectInput label="Plan type" value={planType} onChange={setPlanType} options={['daily', 'weekly'].map(v => ({ value: v, label: v }))} />
          <SelectInput label="Diet preference" value={diet} onChange={v => setDiet(v as DietPreference)} options={Object.keys(mealData).map(v => ({ value: v, label: v }))} />
          <TextInput label="Number of people" value={people} onChange={setPeople} type="number" min={1} />
          <SelectInput label="Cuisine preference" value={cuisine} onChange={setCuisine} options={['Indian', 'Gujarati', 'Punjabi', 'South Indian', 'Mixed'].map(v => ({ value: v, label: v }))} />
        </div>
        <Button onClick={() => setSeed(seed + 1)}><RefreshCw className="h-4 w-4" /> Regenerate</Button>
      </Panel>
    </ToolShell>
  );
}

export function LeftoverRecipeGenerator() {
  const [input, setInput] = useState('leftover rice, carrot');
  const [time, setTime] = useState('20');
  const [meal, setMeal] = useState('lunch');
  const matches = leftoverRecipes.filter(r => r.keys.some(k => input.toLowerCase().includes(k)) && r.type.includes(meal) && r.max <= Number(time)).slice(0, 5);
  const reset = () => { setInput(''); setTime('20'); setMeal('lunch'); };
  const text = matches.map(r => `${r.name}: ${r.steps.join(' ')}`).join('\n');
  return (
    <ToolShell title="Leftover Recipe Generator" description="Find practical recipe ideas from leftover ingredients using local rule-based matching." notes={<p>Recipes match by leftover keywords, available time, and meal type.</p>} preview={
      <Preview title="Leftover Recipe Preview" empty={matches.length === 0} copyValue={matches.length ? text : undefined} onReset={reset}>
        <div className="space-y-3">{matches.map(r => <div key={r.name} className="rounded-2xl bg-purple-500/10 p-3"><div className="font-bold">{r.name} <span className="text-xs text-purple-500">{r.difficulty} · {r.max} min</span></div><div className="text-sm">Ingredients: {r.ingredients.join(', ')}</div><ol className="list-decimal pl-5 text-sm">{r.steps.map(s => <li key={s}>{s}</li>)}</ol></div>)}</div>
      </Preview>
    }>
      <Panel title="Leftover inputs">
        <TextArea label="Leftover ingredients" value={input} onChange={setInput} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SelectInput label="Available cooking time" value={time} onChange={setTime} options={[['10', 'under 10 minutes'], ['20', '10-20 minutes'], ['40', '20-40 minutes'], ['999', '40+ minutes']].map(([value, label]) => ({ value, label }))} />
          <SelectInput label="Meal type" value={meal} onChange={setMeal} options={['breakfast', 'lunch', 'dinner', 'snack'].map(v => ({ value: v, label: v }))} />
        </div>
        <ErrorText message={matches.length === 0 ? 'No matching local recipe found. Try rice, roti, dal, sabzi, or paneer.' : undefined} />
      </Panel>
    </ToolShell>
  );
}

export function IngredientSubstituteFinder() {
  const [ingredient, setIngredient] = useState('egg');
  const [recipeType, setRecipeType] = useState('baking');
  const [diet, setDiet] = useState('normal');
  const key = Object.keys(substituteData).find(k => ingredient.toLowerCase().includes(k));
  const all = key ? substituteData[key as keyof typeof substituteData] : [];
  const matches = all.filter(s => s.bestFor.includes(recipeType) || s.bestFor.includes(diet) || diet === 'normal');
  const shown = matches.length ? matches : all;
  const reset = () => { setIngredient(''); setRecipeType('baking'); setDiet('normal'); };
  const text = shown.map(s => `${s.ratio} - ${s.note}`).join('\n');
  return (
    <ToolShell title="Ingredient Substitute Finder" description="Search local substitute ratios for common missing ingredients." notes={<p>Substitutes come from a local curated database with ratios, texture notes, and best-use tags.</p>} preview={
      <Preview title="Substitute Preview" empty={!shown.length} copyValue={shown.length ? text : undefined} onReset={reset}>
        <div className="space-y-3">{shown.map(s => <div key={s.ratio} className="rounded-2xl bg-purple-500/10 p-3"><div className="font-bold">{s.ratio}</div><p className="text-sm">{s.note}</p><p className="text-xs text-purple-500">Best for: {s.bestFor.join(', ')}</p></div>)}</div>
      </Preview>
    }>
      <Panel title="Find substitute">
        <TextInput label="Missing ingredient" value={ingredient} onChange={setIngredient} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SelectInput label="Recipe type" value={recipeType} onChange={setRecipeType} options={['baking', 'cooking', 'dessert', 'Indian food', 'vegan', 'healthy'].map(v => ({ value: v, label: v }))} />
          <SelectInput label="Diet preference" value={diet} onChange={setDiet} options={['normal', 'vegetarian', 'vegan', 'low fat', 'high protein'].map(v => ({ value: v, label: v }))} />
        </div>
        <ErrorText message={!shown.length ? 'No substitute found in the local database yet.' : undefined} />
      </Panel>
    </ToolShell>
  );
}

export function TiffinRecipeIdeas() {
  const [age, setAge] = useState('kid');
  const [pref, setPref] = useState('quick');
  const [time, setTime] = useState('20');
  const [meal, setMeal] = useState('school tiffin');
  const ideas = tiffinIdeas.filter(i => i.age.includes(age) && i.pref.includes(pref) && i.time <= Number(time) && i.meal.includes(meal)).slice(0, 5);
  const reset = () => { setAge('kid'); setPref('quick'); setTime('20'); setMeal('school tiffin'); };
  const text = ideas.map(i => `${i.name}: ${i.packing}`).join('\n');
  return (
    <ToolShell title="Tiffin Recipe Ideas" description="Generate school, office, and travel tiffin ideas from a local curated dataset." notes={<p>Ideas are filtered by age group, food preference, prep time, and meal type.</p>} preview={
      <Preview title="Tiffin Preview" empty={!ideas.length} copyValue={ideas.length ? text : undefined} onReset={reset}>
        <div className="space-y-3">{ideas.map(i => <div key={i.name} className="rounded-2xl bg-purple-500/10 p-3"><div className="font-bold">{i.name} · {i.time} min</div><div className="text-sm">Ingredients: {i.ingredients.join(', ')}</div><div className="text-sm">Steps: {i.steps.join(' ')}</div><p className="text-xs text-purple-500">Packing tip: {i.packing}</p></div>)}</div>
      </Preview>
    }>
      <Panel title="Tiffin preferences">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SelectInput label="Age group" value={age} onChange={setAge} options={['kid', 'teen', 'adult'].map(v => ({ value: v, label: v }))} />
          <SelectInput label="Food preference" value={pref} onChange={setPref} options={['vegetarian', 'high protein', 'quick', 'healthy', 'budget'].map(v => ({ value: v, label: v }))} />
          <SelectInput label="Prep time" value={time} onChange={setTime} options={[['10', 'under 10 min'], ['20', '10-20 min'], ['30', '20-30 min']].map(([value, label]) => ({ value, label }))} />
          <SelectInput label="Meal type" value={meal} onChange={setMeal} options={['school tiffin', 'office lunch', 'travel food'].map(v => ({ value: v, label: v }))} />
        </div>
      </Panel>
    </ToolShell>
  );
}

export function BakingMeasurementConverter() {
  const [ingredient, setIngredient] = useState('all-purpose flour');
  const [value, setValue] = useState('1');
  const [from, setFrom] = useState('cup');
  const [to, setTo] = useState('gram');
  const item = bakingTable[ingredient];
  const mlUnits: Record<string, number> = { tbsp: 15, tsp: 5, ml: 1 };
  const toBase = () => {
    const n = Number(value);
    if (!item || n < 0) return null;
    if (from === 'cup') return n * item.cup;
    if (from === item.unit) return n;
    if (item.unit === 'ml' && mlUnits[from]) return n * mlUnits[from];
    if (item.unit === 'gram' && from === 'gram') return n;
    return null;
  };
  const base = toBase();
  const converted = base === null ? null : to === 'cup' ? base / item.cup : to === item.unit ? base : item.unit === 'ml' && mlUnits[to] ? base / mlUnits[to] : null;
  const reset = () => { setIngredient('all-purpose flour'); setValue('1'); setFrom('cup'); setTo('gram'); };
  const copyValue = converted !== null ? `${value} ${from} ${ingredient} = ${formatNumber(converted, 3)} ${to}` : '';
  return (
    <ToolShell title="Baking Measurement Converter" description="Convert baking ingredients using ingredient-specific cup weights." notes={<p>Baking conversions vary by brand, humidity, and packing density. This tool uses standard kitchen reference values.</p>} preview={
      <Preview title="Baking Preview" empty={converted === null} copyValue={copyValue} onReset={reset}>
        <div className="space-y-3"><div className="text-3xl font-black text-purple-500">{formatNumber(converted || 0, 3)} {to}</div><p className="text-sm text-gray-500">1 cup {ingredient} = {item.cup}{item.unit === 'gram' ? 'g' : 'ml'}</p></div>
      </Preview>
    }>
      <Panel title="Baking conversion">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SelectInput label="Ingredient" value={ingredient} onChange={setIngredient} options={Object.keys(bakingTable).map(v => ({ value: v, label: v }))} />
          <TextInput label="Value" value={value} onChange={setValue} type="number" />
          <SelectInput label="From unit" value={from} onChange={setFrom} options={['cup', 'gram', 'ml', 'tbsp', 'tsp'].map(v => ({ value: v, label: v }))} />
          <SelectInput label="To unit" value={to} onChange={setTo} options={['cup', 'gram', 'ml', 'tbsp', 'tsp'].map(v => ({ value: v, label: v }))} />
        </div>
        <ErrorText message={converted === null ? 'This ingredient cannot convert between the selected units.' : undefined} />
      </Panel>
    </ToolShell>
  );
}

export function SpiceMixCalculator() {
  const [mix, setMix] = useState('garam masala');
  const [total, setTotal] = useState('100');
  const ratios = spiceMixRatios[mix];
  const rows = Object.entries(ratios).map(([name, pct]) => [name, `${formatNumber(Number(total) * pct / 100)} g`, `${pct}%`]);
  const reset = () => { setMix('garam masala'); setTotal('100'); };
  const text = `${mix} for ${total}g\n${rows.map(r => `${r[0]}: ${r[1]} (${r[2]})`).join('\n')}`;
  return (
    <ToolShell title="Spice Mix Calculator" description="Calculate masala ingredient ratios from desired total quantity." notes={<p>Spice grams are calculated from local percentage ratios for each mix.</p>} preview={
      <Preview title="Spice Mix Preview" empty={Number(total) <= 0} copyValue={text} onReset={reset}>
        <div className="space-y-3"><div className="text-2xl font-black capitalize text-purple-500">{mix}</div><ResultTable headers={['Spice', 'Quantity', 'Ratio']} rows={rows} /><p className="text-sm text-gray-500">Storage tip: keep in an airtight jar away from heat and sunlight.</p></div>
      </Preview>
    }>
      <Panel title="Mix settings">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SelectInput label="Spice mix type" value={mix} onChange={setMix} options={Object.keys(spiceMixRatios).map(v => ({ value: v, label: v }))} />
          <TextInput label="Desired total quantity (grams)" value={total} onChange={setTotal} type="number" min={1} />
        </div>
      </Panel>
    </ToolShell>
  );
}

type ExpiryItem = { id: number; name: string; category: string; purchase: string; expiry: string; quantity: string; storage: string };

export function FoodExpiryPlanner() {
  const [items, setItems] = useState<ExpiryItem[]>(() => safeReadStorage('recipe_food_expiry_items', []));
  const [form, setForm] = useState<ExpiryItem>({ id: 0, name: '', category: 'Vegetables', purchase: '', expiry: '', quantity: '', storage: 'fridge' });
  const [search, setSearch] = useState('');
  useEffect(() => { safeWriteStorage('recipe_food_expiry_items', items); }, [items]);
  const add = () => { if (form.name && form.expiry) { setItems([...items, { ...form, id: Date.now() }]); setForm({ ...form, id: 0, name: '', quantity: '' }); } };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const visible = items.filter(i => i.name.toLowerCase().includes(search.toLowerCase()));
  const status = (expiry: string) => {
    const days = Math.ceil((new Date(`${expiry}T00:00:00`).getTime() - today.getTime()) / 86400000);
    return { days, label: days < 0 ? 'Expired' : days <= 3 ? 'Expiring soon' : 'Safe' };
  };
  const reset = () => setItems([]);
  return (
    <ToolShell title="Food Expiry Reminder Planner" description="Track grocery expiry dates locally in this browser." notes={<p>Items are saved in localStorage only. Cloud sync requires backend login/database support.</p>} preview={
      <Preview title="Kitchen Inventory Preview" empty={!visible.length} copyValue={visible.map(i => `${i.name}: ${status(i.expiry).label}`).join('\n')} onReset={reset}>
        <div className="space-y-3">{visible.map(i => { const s = status(i.expiry); return <div key={i.id} className="flex items-center justify-between gap-3 rounded-2xl bg-purple-500/10 p-3 text-sm"><div><b>{i.name}</b><br />{i.quantity} · {i.storage} · {s.days} days left</div><span className={`rounded-full px-2 py-1 text-xs font-bold ${s.label === 'Expired' ? 'bg-red-500/15 text-red-500' : s.label === 'Expiring soon' ? 'bg-yellow-500/15 text-yellow-600' : 'bg-green-500/15 text-green-600'}`}>{s.label}</span><button aria-label="Delete item" onClick={() => setItems(items.filter(x => x.id !== i.id))}><Trash2 className="h-4 w-4 text-red-500" /></button></div>; })}</div>
      </Preview>
    }>
      <Panel title="Add expiry item">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <TextInput label="Food item name" value={form.name} onChange={v => setForm({ ...form, name: v })} />
          <SelectInput label="Category" value={form.category} onChange={v => setForm({ ...form, category: v })} options={[...Object.keys(groceryKeywords), 'Others'].map(v => ({ value: v, label: v }))} />
          <TextInput label="Purchase date" value={form.purchase} onChange={v => setForm({ ...form, purchase: v })} type="date" />
          <TextInput label="Expiry date" value={form.expiry} onChange={v => setForm({ ...form, expiry: v })} type="date" />
          <TextInput label="Quantity" value={form.quantity} onChange={v => setForm({ ...form, quantity: v })} />
          <SelectInput label="Storage type" value={form.storage} onChange={v => setForm({ ...form, storage: v })} options={['fridge', 'freezer', 'pantry'].map(v => ({ value: v, label: v }))} />
        </div>
        <div className="flex flex-wrap gap-2"><Button onClick={add}><Plus className="h-4 w-4" /> Add item</Button><Button variant="danger" onClick={reset}>Clear all</Button></div>
        <TextInput label="Search inventory" value={search} onChange={setSearch} />
        <p className="text-xs text-gray-500">Saved in this browser only.</p>
      </Panel>
    </ToolShell>
  );
}

type InventoryItem = { id: number; name: string; quantity: string; unit: CookingUnit; category: string; low: string };

export function KitchenInventoryTracker() {
  const [items, setItems] = useState<InventoryItem[]>(() => safeReadStorage('recipe_food_inventory_items', []));
  const [form, setForm] = useState<InventoryItem>({ id: 0, name: '', quantity: '', unit: 'gram', category: 'Others', low: '1' });
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  useEffect(() => { safeWriteStorage('recipe_food_inventory_items', items); }, [items]);
  const add = () => { if (form.name && Number(form.quantity) >= 0) { setItems([...items, { ...form, id: Date.now() }]); setForm({ ...form, id: 0, name: '', quantity: '' }); } };
  const visible = items.filter(i => (filter === 'all' || i.category === filter) && i.name.toLowerCase().includes(search.toLowerCase()));
  const lowItems = visible.filter(i => Number(i.quantity) <= Number(i.low));
  const text = visible.map(i => `${i.name}: ${i.quantity} ${i.unit} (${i.category})`).join('\n');
  const reset = () => setItems([]);
  return (
    <ToolShell title="Kitchen Inventory Tracker" description="Track available ingredients and low stock items locally in your browser." notes={<p>Inventory is saved with localStorage in this browser only. Backend cloud sync can be added later.</p>} preview={
      <Preview title="Inventory Preview" empty={!visible.length} copyValue={text} onReset={reset}>
        <div className="space-y-3"><div className="font-bold text-purple-500">{lowItems.length} low stock items</div><ResultTable headers={['Item', 'Qty', 'Status']} rows={visible.map(i => [i.name, `${i.quantity} ${i.unit}`, Number(i.quantity) <= Number(i.low) ? 'Low stock' : 'OK'])} /></div>
      </Preview>
    }>
      <Panel title="Inventory item">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <TextInput label="Item name" value={form.name} onChange={v => setForm({ ...form, name: v })} />
          <TextInput label="Quantity" value={form.quantity} onChange={v => setForm({ ...form, quantity: v })} type="number" />
          <SelectInput label="Unit" value={form.unit} onChange={v => setForm({ ...form, unit: v as CookingUnit })} options={unitOptions} />
          <SelectInput label="Category" value={form.category} onChange={v => setForm({ ...form, category: v })} options={[...Object.keys(groceryKeywords), 'Others'].map(v => ({ value: v, label: v }))} />
          <TextInput label="Low stock limit" value={form.low} onChange={v => setForm({ ...form, low: v })} type="number" />
        </div>
        <div className="flex flex-wrap gap-2"><Button onClick={add}><Plus className="h-4 w-4" /> Add item</Button><Button variant="secondary" onClick={() => copyText('Inventory list', text)}>Export/copy list</Button></div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <TextInput label="Search" value={search} onChange={setSearch} />
          <SelectInput label="Filter category" value={filter} onChange={setFilter} options={[{ value: 'all', label: 'All' }, ...Object.keys(groceryKeywords).map(v => ({ value: v, label: v })), { value: 'Others', label: 'Others' }]} />
        </div>
        <p className="text-xs text-gray-500">Saved in this browser only.</p>
      </Panel>
    </ToolShell>
  );
}

export function RecipeStepFormatter() {
  const [title, setTitle] = useState('Paneer Veg Bowl');
  const [ingredients, setIngredients] = useState('200g paneer\n1 cup rice\n1 onion\nspices');
  const [instructions, setInstructions] = useState('Cook rice. Saute onion and spices. Add paneer. Serve warm.');
  const [servings, setServings] = useState('2');
  const [prep, setPrep] = useState('10 min');
  const [cook, setCook] = useState('20 min');
  const ingList = ingredients.split('\n').map(x => x.trim()).filter(Boolean);
  const steps = instructions.split(/\n|(?<=[.!?])\s+/).map(x => x.trim().replace(/[.!?]$/, '')).filter(Boolean);
  const text = `${title}\nServings: ${servings}\nPrep: ${prep} Cook: ${cook}\n\nIngredients\n${ingList.map(i => `- ${i}`).join('\n')}\n\nSteps\n${steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}`;
  const reset = () => { setTitle(''); setIngredients(''); setInstructions(''); setServings(''); setPrep(''); setCook(''); };
  return (
    <ToolShell title="Recipe Step-by-Step Formatter" description="Convert raw recipe text into a clean printable recipe card." notes={<p>Ingredients split by lines. Instructions split by new lines or sentence endings, then formatted into numbered steps.</p>} preview={
      <Preview title="Recipe Card Preview" empty={!title && !ingList.length && !steps.length} copyValue={text} onReset={reset} extraActions={<><button type="button" onClick={() => window.print()} aria-label="Print recipe" className={iconButton(useApp().darkMode)}><Printer className="h-4 w-4" /></button><button type="button" onClick={() => downloadText('recipe-card.txt', text)} aria-label="Download recipe" className={iconButton(useApp().darkMode)}><Download className="h-4 w-4" /></button></>}>
        <div className="rounded-3xl border border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-blue-500/10 p-5">
          <h3 className="text-2xl font-black">{title || 'Untitled Recipe'}</h3>
          <p className="mb-4 text-sm text-gray-500">{servings} servings · Prep {prep} · Cook {cook}</p>
          <h4 className="font-bold">Ingredients</h4><ul className="mb-4 list-disc pl-5 text-sm">{ingList.map(i => <li key={i}>{i}</li>)}</ul>
          <h4 className="font-bold">Steps</h4><ol className="list-decimal pl-5 text-sm">{steps.map(s => <li key={s}>{s}</li>)}</ol>
        </div>
      </Preview>
    }>
      <Panel title="Raw recipe">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3"><TextInput label="Servings" value={servings} onChange={setServings} /><TextInput label="Prep time" value={prep} onChange={setPrep} /><TextInput label="Cook time" value={cook} onChange={setCook} /></div>
        <TextInput label="Recipe title" value={title} onChange={setTitle} />
        <TextArea label="Raw ingredients" value={ingredients} onChange={setIngredients} />
        <TextArea label="Raw instructions" value={instructions} onChange={setInstructions} />
      </Panel>
    </ToolShell>
  );
}

export function IndianRecipeNameGenerator() {
  const [ingredient, setIngredient] = useState('Paneer');
  const [style, setStyle] = useState('Gujarati Style');
  const [taste, setTaste] = useState('spicy');
  const [meal, setMeal] = useState('dinner');
  const [seed, setSeed] = useState(0);
  const names = recipeNameTemplates.map(template => template.replace(/\{ingredient\}/g, ingredient || 'Recipe').replace(/\{style\}/g, style).replace(/\{taste\}/g, taste)).slice(seed % 3, seed % 3 + 10);
  const reset = () => { setIngredient(''); setStyle('Gujarati Style'); setTaste('spicy'); setMeal('dinner'); setSeed(0); };
  return (
    <ToolShell title="Indian Recipe Name Generator" description="Generate creative recipe names from local templates, not fake AI." notes={<p>Names are generated from curated templates using your ingredient, cuisine style, taste, and meal type.</p>} preview={
      <Preview title="Recipe Name Preview" empty={!ingredient} copyValue={names.join('\n')} onReset={reset}>
        <div className="space-y-2">{names.map(name => <div key={name} className="flex items-center justify-between gap-2 rounded-2xl bg-purple-500/10 p-3 text-sm font-bold"><span>{name}</span><button aria-label={`Copy ${name}`} onClick={() => copyText('Recipe name', name)}><Copy className="h-4 w-4 text-purple-500" /></button></div>)}</div>
      </Preview>
    }>
      <Panel title="Name settings">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <TextInput label="Main ingredient" value={ingredient} onChange={setIngredient} />
          <TextInput label="Cuisine style" value={style} onChange={setStyle} />
          <SelectInput label="Taste" value={taste} onChange={setTaste} options={['spicy', 'sweet', 'creamy', 'crispy', 'healthy', 'royal'].map(v => ({ value: v, label: v }))} />
          <TextInput label="Meal type" value={meal} onChange={setMeal} />
        </div>
        <Button onClick={() => setSeed(seed + 1)}><RefreshCw className="h-4 w-4" /> Regenerate</Button>
      </Panel>
    </ToolShell>
  );
}
