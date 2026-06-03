import { useState, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { ModernToolWrapper as ToolWrapper } from '../components/tools/ModernToolWrapper';
import { downloadBlobNow, downloadUrlNow, requestAdGatedDownload } from '../utils/download';


function TextArea({ label, value, onChange, readOnly = false, rows = 6, placeholder = '' }: any) {
  const { darkMode } = useApp();
  const [copied, setCopied] = useState(false);
  const copy = () => {
    requestAdGatedDownload({
      title: 'Copy',
      action: () => {
        navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
    });
  };
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <label className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{label}</label>
        {readOnly && value && (
          <button onClick={copy} className="text-xs text-purple-500 hover:text-purple-600 font-medium">
            {copied ? '✓ Copied!' : '📋 Copy'}
          </button>
        )}
      </div>
      <textarea value={value} onChange={onChange ? e => onChange(e.target.value) : undefined} readOnly={readOnly}
        rows={rows} placeholder={placeholder}
        className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm resize-y transition-all focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'} ${readOnly ? 'cursor-default' : ''}`} />
    </div>
  );
}

export function WordCounter() {
  const [text, setText] = useState('');
  const { darkMode } = useApp();

  const stats = {
    words: text.trim() ? text.trim().split(/\s+/).length : 0,
    chars: text.length,
    charsNoSpace: text.replace(/\s/g, '').length,
    sentences: text.trim() ? text.split(/[.!?]+/).filter(s => s.trim()).length : 0,
    paragraphs: text.trim() ? text.split(/\n\n+/).filter(p => p.trim()).length : 0,
    readTime: Math.ceil((text.trim().split(/\s+/).length || 0) / 200),
  };

  return (
    <ToolWrapper title="Word Counter" icon="📝">
      <div className="space-y-4">
        <TextArea label="Enter your text" value={text} onChange={setText} rows={8} placeholder="Type or paste your text here..." />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            ['Words', stats.words, '📝'], ['Characters', stats.chars, '🔤'], ['Chars (no space)', stats.charsNoSpace, '✏️'],
            ['Sentences', stats.sentences, '📖'], ['Paragraphs', stats.paragraphs, '📋'], ['Read Time', `${stats.readTime} min`, '⏱️'],
          ].map(([label, value, icon]) => (
            <div key={String(label)} className={`rounded-xl p-4 text-center ${darkMode ? 'bg-gray-700' : 'bg-purple-50'}`}>
              <div className="text-2xl mb-1">{icon}</div>
              <div className="text-2xl font-bold text-purple-600">{value}</div>
              <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{label}</div>
            </div>
          ))}
        </div>
      </div>
    </ToolWrapper>
  );
}

export function CaseConverter() {
  const [text, setText] = useState('');
  const [output, setOutput] = useState('');
  const { darkMode } = useApp();

  const conversions = [
    { label: 'UPPERCASE', fn: (t: string) => t.toUpperCase(), icon: '⬆️' },
    { label: 'lowercase', fn: (t: string) => t.toLowerCase(), icon: '⬇️' },
    { label: 'Title Case', fn: (t: string) => t.replace(/\w\S*/g, w => w[0].toUpperCase() + w.slice(1).toLowerCase()), icon: '📌' },
    { label: 'Sentence case', fn: (t: string) => t.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, l => l.toUpperCase()), icon: '📝' },
    { label: 'camelCase', fn: (t: string) => t.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase()), icon: '🐪' },
    { label: 'snake_case', fn: (t: string) => t.toLowerCase().replace(/\s+/g, '_'), icon: '🐍' },
    { label: 'kebab-case', fn: (t: string) => t.toLowerCase().replace(/\s+/g, '-'), icon: '🍢' },
    { label: 'PascalCase', fn: (t: string) => t.replace(/\w\S*/g, w => w[0].toUpperCase() + w.slice(1).toLowerCase()).replace(/\s+/g, ''), icon: '🅿️' },
  ];

  return (
    <ToolWrapper title="Case Converter" icon="Aa">
      <div className="space-y-4">
        <TextArea label="Input Text" value={text} onChange={setText} rows={4} placeholder="Type text to convert..." />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {conversions.map(c => (
            <button key={c.label} onClick={() => setOutput(c.fn(text))}
              className={`flex items-center gap-1 px-3 py-2 rounded-xl text-sm font-medium transition-all hover:scale-105 ${darkMode ? 'bg-gray-700 hover:bg-purple-600 text-gray-200' : 'bg-gray-100 hover:bg-purple-100 text-gray-700'}`}>
              <span>{c.icon}</span><span className="truncate">{c.label}</span>
            </button>
          ))}
        </div>
        {output && <TextArea label="Output" value={output} readOnly rows={4} />}
      </div>
    </ToolWrapper>
  );
}

export function PasswordGenerator() {
  const [length, setLength] = useState(16);
  const [options, setOptions] = useState({ upper: true, lower: true, numbers: true, symbols: true });
  const [password, setPassword] = useState('');
  const [strength, setStrength] = useState(0);
  const { darkMode } = useApp();

  const generate = useCallback(() => {
    const sets: string[] = [];
    if (options.upper) sets.push('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
    if (options.lower) sets.push('abcdefghijklmnopqrstuvwxyz');
    if (options.numbers) sets.push('0123456789');
    if (options.symbols) sets.push('!@#$%^&*()_+-=[]{}|;:,.<>?');
    if (!sets.length) return;
    const charset = sets.join('');
    let pwd = '';
    for (let i = 0; i < length; i++) pwd += charset[Math.floor(Math.random() * charset.length)];
    setPassword(pwd);
    const s = (options.upper ? 1 : 0) + (options.lower ? 1 : 0) + (options.numbers ? 1 : 0) + (options.symbols ? 1 : 0);
    setStrength(Math.min(100, (s * 20) + Math.floor(length * 1.5)));
  }, [length, options]);

  const [copied, setCopied] = useState(false);
  const copy = () => {
    requestAdGatedDownload({
      title: 'Copy Password',
      action: () => {
        navigator.clipboard.writeText(password);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
    });
  };

  const strengthColor = strength < 40 ? 'bg-red-500' : strength < 70 ? 'bg-yellow-500' : 'bg-green-500';
  const strengthLabel = strength < 40 ? 'Weak' : strength < 70 ? 'Medium' : 'Strong';

  return (
    <ToolWrapper title="Password Generator" icon="🔐">
      <div className="space-y-5">
        {password && (
          <div className={`flex items-center gap-3 p-4 rounded-xl border-2 border-purple-500 ${darkMode ? 'bg-gray-700' : 'bg-purple-50'}`}>
            <code className={`flex-1 font-mono text-sm break-all ${darkMode ? 'text-purple-300' : 'text-purple-700'}`}>{password}</code>
            <button onClick={copy} className="flex-shrink-0 px-3 py-1.5 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700">
              {copied ? '✓' : '📋'}
            </button>
          </div>
        )}
        {password && (
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-gray-500">
              <span>Password Strength</span>
              <span className={strength < 40 ? 'text-red-500' : strength < 70 ? 'text-yellow-500' : 'text-green-500'}>{strengthLabel}</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div className={`${strengthColor} h-2 rounded-full transition-all`} style={{ width: `${strength}%` }} />
            </div>
          </div>
        )}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Length: {length}</label>
          </div>
          <input type="range" min="8" max="64" value={length} onChange={e => setLength(parseInt(e.target.value))}
            className="w-full accent-purple-600" />
          <div className="grid grid-cols-2 gap-3">
            {Object.entries(options).map(([key, val]) => (
              <label key={key} className={`flex items-center gap-2 p-3 rounded-xl cursor-pointer border transition-all ${val ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' : darkMode ? 'border-gray-600 bg-gray-700' : 'border-gray-200 bg-gray-50'}`}>
                <input type="checkbox" checked={val} onChange={e => setOptions(prev => ({ ...prev, [key]: e.target.checked }))}
                  className="accent-purple-600" />
                <span className="text-sm capitalize">{key === 'upper' ? 'Uppercase (A-Z)' : key === 'lower' ? 'Lowercase (a-z)' : key === 'numbers' ? 'Numbers (0-9)' : 'Symbols (!@#)'}</span>
              </label>
            ))}
          </div>
        </div>
        <button onClick={generate}
          className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all active:scale-95">
          🔐 Generate Password
        </button>
      </div>
    </ToolWrapper>
  );
}

export function QRGenerator() {
  const [text, setText] = useState('');
  const [size, setSize] = useState(256);
  const { darkMode } = useApp();

  const qrUrl = text ? `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(text)}&bgcolor=ffffff&color=4f46e5&margin=10` : '';

  return (
    <ToolWrapper title="QR Code Generator" icon="⬛">
      <div className="space-y-4">
        <div className="space-y-1">
          <label className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Enter URL or Text</label>
          <input type="text" value={text} onChange={e => setText(e.target.value)} placeholder="https://example.com"
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-gray-600 dark:text-gray-400 whitespace-nowrap">Size: {size}px</label>
          <input type="range" min="128" max="512" step="64" value={size} onChange={e => setSize(parseInt(e.target.value))} className="flex-1 accent-purple-600" />
        </div>
        {qrUrl && (
          <div className="flex flex-col items-center gap-4">
            <div className="p-4 bg-white rounded-2xl shadow-lg">
              <img src={qrUrl} alt="QR Code" width={size} height={size} className="max-w-full" />
            </div>
            <button
              type="button"
              onClick={() => {
                requestAdGatedDownload({
                  title: 'Download',
                  action: async () => {
                    try {
                      const res = await fetch(qrUrl);
                      const blob = await res.blob();
                      downloadBlobNow(blob, 'qrcode.png');
                    } catch {
                      downloadUrlNow(qrUrl, 'qrcode.png');
                    }
                  },
                });
              }}
              className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-medium hover:from-purple-700 hover:to-blue-700 transition-all"
            >
              ⬇️ Download QR Code
            </button>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function TextCompare() {
  const [text1, setText1] = useState('');
  const [text2, setText2] = useState('');
  const { darkMode } = useApp();

  const getDiff = () => {
    const lines1 = text1.split('\n');
    const lines2 = text2.split('\n');
    const added = lines2.filter(l => !lines1.includes(l)).length;
    const removed = lines1.filter(l => !lines2.includes(l)).length;
    return { added, removed, same: lines1.filter(l => lines2.includes(l)).length };
  };
  const diff = (text1 || text2) ? getDiff() : null;

  return (
    <ToolWrapper title="Text Compare" icon="🔀">
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextArea label="Original Text" value={text1} onChange={setText1} rows={8} placeholder="Enter first text..." />
          <TextArea label="Modified Text" value={text2} onChange={setText2} rows={8} placeholder="Enter second text..." />
        </div>
        {diff && (
          <div className="grid grid-cols-3 gap-3">
            <div className={`rounded-xl p-3 text-center ${darkMode ? 'bg-green-900/30' : 'bg-green-50'}`}>
              <div className="text-2xl font-bold text-green-500">+{diff.added}</div>
              <div className="text-xs text-green-600">Added lines</div>
            </div>
            <div className={`rounded-xl p-3 text-center ${darkMode ? 'bg-red-900/30' : 'bg-red-50'}`}>
              <div className="text-2xl font-bold text-red-500">-{diff.removed}</div>
              <div className="text-xs text-red-600">Removed lines</div>
            </div>
            <div className={`rounded-xl p-3 text-center ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <div className="text-2xl font-bold text-gray-500">{diff.same}</div>
              <div className="text-xs text-gray-500">Matching lines</div>
            </div>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function LoremIpsum() {
  const [count, setCount] = useState(3);
  const [type, setType] = useState<'paragraphs' | 'sentences' | 'words'>('paragraphs');
  const [output, setOutput] = useState('');
  const { darkMode } = useApp();

  const loremBase = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.";
  const sentences = loremBase.split('. ');
  const words = loremBase.replace(/[,.]/g, '').split(' ');

  const generate = () => {
    if (type === 'paragraphs') setOutput(Array(count).fill(loremBase).join('\n\n'));
    else if (type === 'sentences') setOutput(Array.from({ length: count }, (_, i) => sentences[i % sentences.length] + '.').join(' '));
    else setOutput(Array.from({ length: count }, (_, i) => words[i % words.length]).join(' '));
  };

  return (
    <ToolWrapper title="Lorem Ipsum Generator" icon="📄">
      <div className="space-y-4">
        <div className="flex gap-2">
          {(['paragraphs', 'sentences', 'words'] as const).map(t => (
            <button key={t} onClick={() => setType(t)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium capitalize transition-all ${type === t ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
              {t}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <label className="text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">Count: {count}</label>
          <input type="range" min="1" max="10" value={count} onChange={e => setCount(parseInt(e.target.value))} className="flex-1 accent-purple-600" />
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all">
          Generate Lorem Ipsum
        </button>
        {output && <TextArea label="Generated Text" value={output} readOnly rows={8} />}
      </div>
    </ToolWrapper>
  );
}

export function FancyText() {
  const [input, setInput] = useState('');
  const [copied, setCopied] = useState('');
  const { darkMode } = useApp();

  const styles: { name: string; fn: (t: string) => string }[] = [
    { name: '𝕭𝖔𝖑𝖉 𝕱𝖗𝖆𝖐𝖙𝖚𝖗', fn: t => t.split('').map(c => { const map: Record<string, string> = {a:'𝕬',b:'𝕭',c:'𝕮',d:'𝕯',e:'𝕰',f:'𝕱',g:'𝕲',h:'𝕳',i:'𝕴',j:'𝕵',k:'𝕶',l:'𝕷',m:'𝕸',n:'𝕹',o:'𝕺',p:'𝕻',q:'𝕼',r:'𝕽',s:'𝕾',t:'𝕿',u:'𝖀',v:'𝖁',w:'𝖂',x:'𝖃',y:'𝖄',z:'𝖅',A:'𝕬',B:'𝕭',C:'𝕮',D:'𝕯',E:'𝕰',F:'𝕱',G:'𝕲',H:'𝕳',I:'𝕴',J:'𝕵',K:'𝕶',L:'𝕷',M:'𝕸',N:'𝕹',O:'𝕺',P:'𝕻',Q:'��',R:'𝕽',S:'𝕾',T:'𝕿',U:'𝖀',V:'𝖁',W:'𝖂',X:'𝖃',Y:'𝖄',Z:'𝖅'}; return map[c] || c; }).join('') },
    { name: '𝓢𝓬𝓻𝓲𝓹𝓽', fn: t => t.split('').map(c => { const o = c.charCodeAt(0); if (o >= 65 && o <= 90) return String.fromCodePoint(o + 119951); if (o >= 97 && o <= 122) return String.fromCodePoint(o + 119945); return c; }).join('') },
    { name: '𝔻𝕠𝕦𝕓𝕝𝕖', fn: t => t.split('').map(c => { const o = c.charCodeAt(0); if (o >= 65 && o <= 90) return String.fromCodePoint(o + 120211); if (o >= 97 && o <= 122) return String.fromCodePoint(o + 120205); return c; }).join('') },
    { name: 'S̶t̶r̶i̶k̶e̶', fn: t => t.split('').map(c => c + '\u0336').join('') },
    { name: 'Ṭ̈ïl̈d̈ë', fn: t => t.split('').map(c => c + '\u0308').join('') },
    { name: 'U͟n͟d͟e͟r͟l͟i͟n͟e͟', fn: t => t.split('').map(c => c + '\u0332').join('') },
    { name: 'ＷＩＤＥ', fn: t => t.split('').map(c => { const o = c.charCodeAt(0); if (o >= 33 && o <= 126) return String.fromCodePoint(o + 65248); return c; }).join('') },
    { name: 'ᵗⁱⁿʸ', fn: t => t.toLowerCase().split('').map(c => 'aᵃbᵇcᶜdᵈeᵉfᶠgᵍhʰiⁱjʲkᵏlˡmᵐnⁿoᵒpᵖrʳsˢtᵗuᵘvᵛwʷxˣyʸzᶻ '.split('').reduce((acc, v, i, a) => i % 2 === 0 ? acc : {...acc, [a[i-1]]: v}, {} as Record<string, string>)[c] || c).join('') },
  ];

  const copy = (text: string, name: string) => {
    requestAdGatedDownload({
      title: 'Copy',
      action: () => {
        navigator.clipboard.writeText(text);
        setCopied(name);
        setTimeout(() => setCopied(''), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="Fancy Text Generator" icon="✨">
      <div className="space-y-4">
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Enter your text</label>
          <input type="text" value={input} onChange={e => setInput(e.target.value)} placeholder="Hello World"
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        {input && (
          <div className="space-y-2">
            {styles.map(style => {
              const result = style.fn(input);
              return (
                <div key={style.name} className={`flex items-center justify-between p-3 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                  <div>
                    <div className="text-xs text-gray-400 mb-0.5">{style.name}</div>
                    <div className={`text-lg ${darkMode ? 'text-white' : 'text-gray-800'}`}>{result}</div>
                  </div>
                  <button onClick={() => copy(result, style.name)}
                    className={`ml-3 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${copied === style.name ? 'bg-green-500 text-white' : 'bg-purple-100 text-purple-700 hover:bg-purple-200 dark:bg-purple-900/30 dark:text-purple-300'}`}>
                    {copied === style.name ? '✓ Copied!' : 'Copy'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function TextReverser() {
  const [input, setInput] = useState('');
  const { darkMode } = useApp();
  const [copied, setCopied] = useState('');

  const results = input ? [
    { label: 'Reverse Text', result: input.split('').reverse().join('') },
    { label: 'Reverse Words', result: input.split(' ').reverse().join(' ') },
    { label: 'Reverse Lines', result: input.split('\n').reverse().join('\n') },
    { label: 'Flip Upside Down', result: input.split('').reverse().map(c => 'aɐbqcɔdpfɟghɥijʎklɯmnuoOqdbɹsʇnʌʍxʎz '.split('').reduce((acc, v, i, a) => i % 2 === 0 ? acc : {...acc, [a[i-1]]: v}, {} as Record<string, string>)[c] || c).join('') },
  ] : [];

  const copy = (t: string, k: string) => {
    requestAdGatedDownload({
      title: 'Copy',
      action: () => {
        navigator.clipboard.writeText(t);
        setCopied(k);
        setTimeout(() => setCopied(''), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="Text Reverser" icon="🔁">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Input Text</label>
          <textarea value={input} onChange={e => setInput(e.target.value)} rows={4} placeholder="Enter text to reverse..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        {results.map(({ label, result }) => (
          <div key={label} className={`rounded-xl p-3 border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs text-gray-400 mb-1">{label}</div>
                <div className={`text-sm break-all ${darkMode ? 'text-white' : 'text-gray-800'}`}>{result}</div>
              </div>
              <button onClick={() => copy(result, label)} className={`flex-shrink-0 px-2 py-1 rounded text-xs ${copied === label ? 'text-green-500' : 'text-purple-500 hover:text-purple-600'}`}>
                {copied === label ? '✓' : '📋'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToolWrapper>
  );
}

export function DuplicateRemover() {
  const [input, setInput] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(true);
  const { darkMode } = useApp();

  const output = input ? (() => {
    const lines = input.split('\n');
    const seen = new Set<string>();
    return lines.filter(line => {
      const key = caseSensitive ? line : line.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).join('\n');
  })() : '';

  const removed = input ? input.split('\n').length - output.split('\n').length : 0;
  const [copied, setCopied] = useState(false);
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
    <ToolWrapper title="Duplicate Line Remover" icon="🗑️">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <label className={`flex items-center gap-2 text-sm cursor-pointer ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            <input type="checkbox" checked={caseSensitive} onChange={e => setCaseSensitive(e.target.checked)} className="accent-purple-600" />
            Case Sensitive
          </label>
          {removed > 0 && (
            <span className="text-xs text-green-500 font-medium">✓ Removed {removed} duplicates</span>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 block">Input (with duplicates)</label>
            <textarea value={input} onChange={e => setInput(e.target.value)} rows={10} placeholder={"apple\nbanana\napple\norange\nbanana"}
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Output (unique lines)</label>
              {output && <button onClick={copy} className="text-xs text-purple-500">{copied ? '✓ Copied!' : '📋 Copy'}</button>}
            </div>
            <textarea value={output} readOnly rows={10}
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-900 border-gray-600 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-700'} cursor-default`} />
          </div>
        </div>
      </div>
    </ToolWrapper>
  );
}
