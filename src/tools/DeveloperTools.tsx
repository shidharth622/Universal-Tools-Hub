import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ModernToolWrapper as ToolWrapper } from '../components/tools/ModernToolWrapper';
import { requestAdGatedDownload } from '../utils/download';


function CodeArea({ label, value, onChange, readOnly = false, rows = 12, language = '' }: any) {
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
        {readOnly && value && <button onClick={copy} className="text-xs text-purple-500">{copied ? '✓ Copied!' : '📋 Copy'}</button>}
      </div>
      <textarea value={value} onChange={onChange ? e => onChange(e.target.value) : undefined} readOnly={readOnly} rows={rows}
        spellCheck={false}
        className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm font-mono resize-y focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-900 border-gray-600 text-green-400 placeholder-gray-600' : 'bg-gray-900 border-gray-700 text-green-400'}`} />
    </div>
  );
}

export function JSONFormatter() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [spaces, setSpaces] = useState(2);
  const { darkMode } = useApp();

  const format = () => {
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, spaces));
      setError('');
    } catch (e: any) {
      setError(e.message);
      setOutput('');
    }
  };

  const minify = () => {
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed));
      setError('');
    } catch (e: any) {
      setError(e.message);
      setOutput('');
    }
  };

  const validate = () => {
    try {
      JSON.parse(input);
      setError('✅ Valid JSON!');
      setOutput('');
    } catch (e: any) {
      setError('❌ Invalid JSON: ' + e.message);
    }
  };

  return (
    <ToolWrapper title="JSON Formatter" icon="{ }">
      <div className="space-y-4">
        <CodeArea label="Input JSON" value={input} onChange={setInput} rows={8} />
        {error && (
          <div className={`p-3 rounded-xl text-sm font-mono ${error.startsWith('✅') ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
            {error}
          </div>
        )}
        <div className="flex flex-wrap gap-2 items-center">
          <div className="flex gap-1 items-center">
            <label className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Spaces:</label>
            {[2, 4].map(s => (
              <button key={s} onClick={() => setSpaces(s)}
                className={`px-3 py-1.5 rounded-lg text-sm ${spaces === s ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                {s}
              </button>
            ))}
          </div>
          <button onClick={format} className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl text-sm font-medium hover:opacity-90">
            ✨ Format
          </button>
          <button onClick={minify} className="px-4 py-2 bg-gray-600 text-white rounded-xl text-sm font-medium hover:bg-gray-700">
            🗜️ Minify
          </button>
          <button onClick={validate} className="px-4 py-2 bg-green-600 text-white rounded-xl text-sm font-medium hover:bg-green-700">
            ✅ Validate
          </button>
        </div>
        {output && <CodeArea label="Output" value={output} readOnly rows={10} />}
      </div>
    </ToolWrapper>
  );
}

export function Base64Encoder() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [error, setError] = useState('');

  const process = () => {
    try {
      if (mode === 'encode') setOutput(btoa(unescape(encodeURIComponent(input))));
      else setOutput(decodeURIComponent(escape(atob(input))));
      setError('');
    } catch { setError('Invalid input for ' + mode + 'ing'); }
  };

  return (
    <ToolWrapper title="Base64 Encoder/Decoder" icon="🔡">
      <div className="space-y-4">
        <div className="flex gap-2">
          {(['encode', 'decode'] as const).map(m => (
            <button key={m} onClick={() => setMode(m)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium capitalize transition-all ${mode === m ? 'bg-purple-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}>
              {m}
            </button>
          ))}
        </div>
        <CodeArea label={mode === 'encode' ? 'Plain Text' : 'Base64 String'} value={input} onChange={setInput} rows={5} />
        {error && <div className="p-3 rounded-xl text-sm text-red-400 bg-red-500/20">{error}</div>}
        <button onClick={process} className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:opacity-90">
          {mode === 'encode' ? '🔒 Encode to Base64' : '🔓 Decode from Base64'}
        </button>
        {output && <CodeArea label={mode === 'encode' ? 'Base64 Output' : 'Decoded Text'} value={output} readOnly rows={5} />}
      </div>
    </ToolWrapper>
  );
}

export function HTMLFormatter() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');

  const format = () => {
    let indent = 0;
    const result = input.replace(/></g, '>\n<').split('\n').map(line => {
      line = line.trim();
      if (!line) return '';
      if (line.startsWith('</')) indent = Math.max(0, indent - 1);
      const spaces = '  '.repeat(indent);
      if (!line.startsWith('</') && !line.endsWith('/>') && !line.includes('</') && line.startsWith('<')) indent++;
      return spaces + line;
    }).filter(l => l).join('\n');
    setOutput(result);
  };

  return (
    <ToolWrapper title="HTML Formatter" icon="📐">
      <div className="space-y-4">
        <CodeArea label="Input HTML" value={input} onChange={setInput} rows={8} />
        <button onClick={format} className="w-full py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-semibold hover:opacity-90">
          ✨ Format HTML
        </button>
        {output && <CodeArea label="Formatted HTML" value={output} readOnly rows={10} />}
      </div>
    </ToolWrapper>
  );
}

export function CSSMinifier() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');

  const minify = () => {
    const minified = input
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\s+/g, ' ')
      .replace(/\s*{\s*/g, '{')
      .replace(/\s*}\s*/g, '}')
      .replace(/\s*:\s*/g, ':')
      .replace(/\s*;\s*/g, ';')
      .replace(/\s*,\s*/g, ',')
      .trim();
    setOutput(minified);
  };

  const saved = input && output ? Math.round((1 - output.length / input.length) * 100) : 0;

  return (
    <ToolWrapper title="CSS Minifier" icon="🗜️">
      <div className="space-y-4">
        <CodeArea label="Input CSS" value={input} onChange={setInput} rows={8} />
        <button onClick={minify} className="w-full py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-semibold hover:opacity-90">
          🗜️ Minify CSS
        </button>
        {output && (
          <>
            <div className="flex gap-3">
              <div className="flex-1 rounded-xl bg-gray-700 p-3 text-center">
                <div className="text-xs text-gray-400">Original</div>
                <div className="text-white font-bold">{input.length} bytes</div>
              </div>
              <div className="flex-1 rounded-xl bg-green-500/20 p-3 text-center">
                <div className="text-xs text-gray-400">Minified</div>
                <div className="text-green-400 font-bold">{output.length} bytes</div>
              </div>
              <div className="flex-1 rounded-xl bg-purple-500/20 p-3 text-center">
                <div className="text-xs text-gray-400">Saved</div>
                <div className="text-purple-400 font-bold">{saved}%</div>
              </div>
            </div>
            <CodeArea label="Minified CSS" value={output} readOnly rows={6} />
          </>
        )}
      </div>
    </ToolWrapper>
  );
}

export function JSMinifier() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');

  const minify = () => {
    const minified = input
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/.*/g, '')
      .replace(/\s+/g, ' ')
      .replace(/\s*([{}();,=+\-*/<>!&|])\s*/g, '$1')
      .trim();
    setOutput(minified);
  };

  const saved = input && output ? Math.round((1 - output.length / input.length) * 100) : 0;

  return (
    <ToolWrapper title="JS Minifier" icon="⚡">
      <div className="space-y-4">
        <CodeArea label="Input JavaScript" value={input} onChange={setInput} rows={8} />
        <button onClick={minify} className="w-full py-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-xl font-semibold hover:opacity-90">
          ⚡ Minify JavaScript
        </button>
        {output && (
          <>
            <div className="flex gap-3">
              <div className="flex-1 rounded-xl bg-gray-700 p-3 text-center">
                <div className="text-xs text-gray-400">Original</div>
                <div className="text-white font-bold">{input.length} bytes</div>
              </div>
              <div className="flex-1 rounded-xl bg-green-500/20 p-3 text-center">
                <div className="text-xs text-gray-400">Minified</div>
                <div className="text-green-400 font-bold">{output.length} bytes</div>
              </div>
              <div className="flex-1 rounded-xl bg-purple-500/20 p-3 text-center">
                <div className="text-xs text-gray-400">Saved</div>
                <div className="text-purple-400 font-bold">{saved}%</div>
              </div>
            </div>
            <CodeArea label="Minified JS" value={output} readOnly rows={6} />
          </>
        )}
      </div>
    </ToolWrapper>
  );
}

export function RegexTester() {
  const [pattern, setPattern] = useState('');
  const [flags, setFlags] = useState('g');
  const [testStr, setTestStr] = useState('');
  const { darkMode } = useApp();

  const getMatches = () => {
    try {
      const re = new RegExp(pattern, flags);
      const matches: { match: string; index: number; groups: string[] }[] = [];
      let m;
      const str = flags.includes('g') ? testStr : testStr.slice(0, 1000);
      if (flags.includes('g')) {
        while ((m = re.exec(str)) !== null) {
          matches.push({ match: m[0], index: m.index, groups: m.slice(1) });
          if (matches.length > 100) break;
        }
      } else {
        m = re.exec(str);
        if (m) matches.push({ match: m[0], index: m.index, groups: m.slice(1) });
      }
      return { matches, error: null };
    } catch (e: any) {
      return { matches: [], error: e.message };
    }
  };

  const { matches, error } = pattern ? getMatches() : { matches: [], error: null };

  const highlighted = pattern && testStr ? (() => {
    try {
      const re = new RegExp(pattern, flags.includes('g') ? flags : flags + 'g');
      return testStr.replace(re, m => `<mark class="bg-yellow-300 dark:bg-yellow-600 rounded px-0.5">${m}</mark>`);
    } catch { return testStr; }
  })() : testStr;

  return (
    <ToolWrapper title="Regex Tester" icon="🔎">
      <div className="space-y-4">
        <div className="flex gap-2">
          <div className="flex-1 space-y-1">
            <label className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Pattern</label>
            <div className={`flex items-center rounded-xl border focus-within:ring-2 focus-within:ring-purple-500 ${darkMode ? 'bg-gray-900 border-gray-600' : 'bg-gray-900 border-gray-700'}`}>
              <span className="px-3 text-green-400 font-mono">/</span>
              <input type="text" value={pattern} onChange={e => setPattern(e.target.value)} placeholder="[a-z]+"
                className="flex-1 bg-transparent outline-none py-2.5 text-sm font-mono text-green-400" />
              <span className="px-1 text-green-400 font-mono">/</span>
              <input type="text" value={flags} onChange={e => setFlags(e.target.value)} placeholder="gi" maxLength={6}
                className="w-12 bg-transparent outline-none py-2.5 text-sm font-mono text-blue-400" />
            </div>
          </div>
        </div>
        <div className="space-y-1">
          <label className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Test String</label>
          <textarea value={testStr} onChange={e => setTestStr(e.target.value)} rows={4} placeholder="Enter text to test regex against..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm font-mono focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-900 border-gray-600 text-gray-300' : 'bg-gray-900 border-gray-700 text-gray-300'}`} />
        </div>
        {error && <div className="p-3 rounded-xl text-sm text-red-400 bg-red-500/20">❌ {error}</div>}
        {pattern && testStr && !error && (
          <>
            <div className={`p-3 rounded-xl ${matches.length > 0 ? 'bg-green-500/20' : 'bg-gray-700'}`}>
              <span className={`text-sm font-medium ${matches.length > 0 ? 'text-green-400' : 'text-gray-400'}`}>
                {matches.length > 0 ? `✅ ${matches.length} match${matches.length > 1 ? 'es' : ''} found` : '❌ No matches found'}
              </span>
            </div>
            {matches.length > 0 && (
              <div>
                <div className="text-sm font-medium text-gray-400 mb-2">Highlighted matches:</div>
                <div className={`p-3 rounded-xl text-sm font-mono ${darkMode ? 'bg-gray-900 text-gray-300' : 'bg-gray-100 text-gray-800'}`}
                  dangerouslySetInnerHTML={{ __html: highlighted }} />
              </div>
            )}
            {matches.slice(0, 10).map((m, i) => (
              <div key={i} className={`flex gap-3 p-2 rounded-xl text-sm font-mono ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <span className="text-gray-400">#{i + 1}</span>
                <span className="text-yellow-400">"{m.match}"</span>
                <span className="text-gray-500">at index {m.index}</span>
              </div>
            ))}
          </>
        )}
      </div>
    </ToolWrapper>
  );
}

export function MD5Generator() {
  const [input, setInput] = useState('');
  const [hash, setHash] = useState('');
  const [copied, setCopied] = useState(false);
  const { darkMode } = useApp();

  // Simple MD5 implementation
  const md5 = (str: string): string => {
    function safeAdd(x: number, y: number) { const lsw = (x & 0xffff) + (y & 0xffff); const msw = (x >> 16) + (y >> 16) + (lsw >> 16); return (msw << 16) | (lsw & 0xffff); }
    function bitRotateLeft(num: number, cnt: number) { return (num << cnt) | (num >>> (32 - cnt)); }
    function md5cmn(q: number, a: number, b: number, x: number, s: number, t: number) { return safeAdd(bitRotateLeft(safeAdd(safeAdd(a, q), safeAdd(x, t)), s), b); }
    function md5ff(a: number, b: number, c: number, d: number, x: number, s: number, t: number) { return md5cmn((b & c) | (~b & d), a, b, x, s, t); }
    function md5gg(a: number, b: number, c: number, d: number, x: number, s: number, t: number) { return md5cmn((b & d) | (c & ~d), a, b, x, s, t); }
    function md5hh(a: number, b: number, c: number, d: number, x: number, s: number, t: number) { return md5cmn(b ^ c ^ d, a, b, x, s, t); }
    function md5ii(a: number, b: number, c: number, d: number, x: number, s: number, t: number) { return md5cmn(c ^ (b | ~d), a, b, x, s, t); }
    const msg = unescape(encodeURIComponent(str));
    const n = msg.length;
    const state = [1732584193, -271733879, -1732584194, 271733878];
    let i;
    const words: number[] = new Array(16).fill(0);
    for (i = 64; i <= n; i += 64) {
      const chunk = msg.substring(i - 64, i);
      for (let j = 0; j < 16; j++) words[j] = (chunk.charCodeAt(j * 4)) | (chunk.charCodeAt(j * 4 + 1) << 8) | (chunk.charCodeAt(j * 4 + 2) << 16) | (chunk.charCodeAt(j * 4 + 3) << 24);
      let [a, b, c, d] = state;
      a = md5ff(a,b,c,d,words[0],7,-680876936); d = md5ff(d,a,b,c,words[1],12,-389564586); c = md5ff(c,d,a,b,words[2],17,606105819); b = md5ff(b,c,d,a,words[3],22,-1044525330);
      state[0] = safeAdd(a, state[0]); state[1] = safeAdd(b, state[1]); state[2] = safeAdd(c, state[2]); state[3] = safeAdd(d, state[3]);
    }
    const tail = msg.substring(i - 64);
    const tailWords: number[] = new Array(16).fill(0);
    for (i = 0; i < tail.length; i++) tailWords[i >> 2] |= tail.charCodeAt(i) << ((i % 4) * 8);
    tailWords[i >> 2] |= 0x80 << ((i % 4) * 8);
    if (i > 55) { let [a, b, c, d] = state; tailWords[14] = n * 8; a = md5ff(a,b,c,d,tailWords[0],7,-680876936); state[0] = safeAdd(a, state[0]); state[1] = safeAdd(b, state[1]); }
    return state.map(n => { let s = n.toString(16); while (s.length < 8) s = '0' + s; return s.match(/../g)!.reverse().join(''); }).join('');
  };

  const generate = () => { setHash(md5(input)); };
  const copy = () => {
    requestAdGatedDownload({
      title: 'Copy',
      action: () => {
        navigator.clipboard.writeText(hash);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="MD5 Hash Generator" icon="#️⃣">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Input Text</label>
          <textarea value={input} onChange={e => setInput(e.target.value)} rows={4} placeholder="Enter text to hash..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:opacity-90">
          🔑 Generate MD5 Hash
        </button>
        {hash && (
          <div className={`flex items-center gap-3 p-4 rounded-xl border-2 border-purple-500 ${darkMode ? 'bg-gray-700' : 'bg-purple-50'}`}>
            <code className={`flex-1 font-mono text-sm break-all ${darkMode ? 'text-purple-300' : 'text-purple-700'}`}>{hash}</code>
            <button onClick={copy} className="flex-shrink-0 px-3 py-1.5 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700">
              {copied ? '✓' : '📋'}
            </button>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function URLEncoder() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');

  const output = input ? (mode === 'encode' ? encodeURIComponent(input) : decodeURIComponent(input)) : '';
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
    <ToolWrapper title="URL Encoder/Decoder" icon="🔗">
      <div className="space-y-4">
        <div className="flex gap-2">
          {(['encode', 'decode'] as const).map(m => (
            <button key={m} onClick={() => setMode(m)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium capitalize transition-all ${mode === m ? 'bg-purple-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}>
              {m}
            </button>
          ))}
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">
            {mode === 'encode' ? 'Original URL / Text' : 'Encoded URL'}
          </label>
          <textarea value={input} onChange={e => setInput(e.target.value)} rows={4} placeholder={mode === 'encode' ? 'https://example.com/path?q=hello world' : 'https%3A%2F%2Fexample.com%2Fpath%3Fq%3Dhello%20world'}
            className="w-full px-3 py-2.5 rounded-xl border outline-none text-sm font-mono focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500" />
        </div>
        {output && (
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {mode === 'encode' ? 'Encoded URL' : 'Decoded URL'}
              </label>
              <button onClick={copy} className="text-xs text-purple-500">{copied ? '✓ Copied!' : '📋 Copy'}</button>
            </div>
            <div className="p-3 rounded-xl bg-gray-900 border border-gray-700">
              <code className="text-green-400 text-sm break-all font-mono">{output}</code>
            </div>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function ColorPickerDev() {
  const [color, setColor] = useState('#7c3aed');
  const [copied, setCopied] = useState('');
  const { darkMode } = useApp();

  const hex = color;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const hsl = (() => {
    const r1 = r / 255, g1 = g / 255, b1 = b / 255;
    const max = Math.max(r1, g1, b1), min = Math.min(r1, g1, b1);
    let h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      h = max === r1 ? ((g1 - b1) / d + (g1 < b1 ? 6 : 0)) / 6 : max === g1 ? ((b1 - r1) / d + 2) / 6 : ((r1 - g1) / d + 4) / 6;
    }
    return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
  })();

  const rgb = `rgb(${r}, ${g}, ${b})`;
  const cmyk = (() => {
    const r1 = r / 255, g1 = g / 255, b1 = b / 255;
    const k = 1 - Math.max(r1, g1, b1);
    if (k === 1) return 'cmyk(0%, 0%, 0%, 100%)';
    const c = (1 - r1 - k) / (1 - k);
    const m = (1 - g1 - k) / (1 - k);
    const y = (1 - b1 - k) / (1 - k);
    return `cmyk(${Math.round(c * 100)}%, ${Math.round(m * 100)}%, ${Math.round(y * 100)}%, ${Math.round(k * 100)}%)`;
  })();

  const copy = (val: string, label: string) => {
    requestAdGatedDownload({
      title: 'Copy',
      action: () => {
        navigator.clipboard.writeText(val);
        setCopied(label);
        setTimeout(() => setCopied(''), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="Color Picker" icon="🎨">
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-24 h-24 rounded-2xl shadow-lg border-4 border-white dark:border-gray-600" style={{ backgroundColor: color }} />
          <div className="flex-1">
            <label className={`text-sm font-medium block mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Pick a Color</label>
            <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-full h-12 rounded-xl cursor-pointer border-0 bg-transparent" />
          </div>
        </div>
        <div className="space-y-2">
          {[['HEX', hex], ['RGB', rgb], ['HSL', hsl], ['CMYK', cmyk]].map(([label, val]) => (
            <div key={label} className={`flex items-center justify-between p-3 rounded-xl ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <div>
                <div className="text-xs text-gray-400">{label}</div>
                <code className={`text-sm font-mono ${darkMode ? 'text-white' : 'text-gray-800'}`}>{val}</code>
              </div>
              <button onClick={() => copy(val, label)} className={`px-3 py-1.5 rounded-lg text-xs transition-all ${copied === label ? 'bg-green-500 text-white' : 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 hover:bg-purple-200'}`}>
                {copied === label ? '✓' : 'Copy'}
              </button>
            </div>
          ))}
        </div>
        <div>
          <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Color Shades</div>
          <div className="flex gap-1">
            {[10, 20, 30, 40, 50, 60, 70, 80, 90].map(opacity => (
              <div key={opacity} className="flex-1 h-8 rounded-lg cursor-pointer hover:scale-110 transition-all"
                style={{ backgroundColor: color, opacity: opacity / 100 }}
                onClick={() => copy(color, `${opacity}%`)}
                title={`${opacity}% opacity`}
              />
            ))}
          </div>
        </div>
      </div>
    </ToolWrapper>
  );
}
