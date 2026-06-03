import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { ModernToolWrapper as ToolWrapper } from '../components/tools/ModernToolWrapper';
import { requestAdGatedDownload } from '../utils/download';


function cleanWords(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 6);
}

function uniq(arr: string[]) {
  return Array.from(new Set(arr));
}

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function TikTokViralCaptionGenerator() {
  const { darkMode } = useApp();
  const [topic, setTopic] = useState('');
  const [caps, setCaps] = useState<string[]>([]);
  const [copied, setCopied] = useState('');

  const generate = () => {
    const t = topic || 'this';
    setCaps([
      `Wait for it… ${t} 😳`,
      `This changed everything about ${t} 🔥`,
      `I wish someone told me this about ${t}`,
      `${t} in 15 seconds. Let’s go ⚡`,
      `If you’re doing ${t}, watch this ✅`,
      `Comment “${t}” for the full guide 👇`,
    ]);
  };

  const copy = (c: string) => {
    requestAdGatedDownload({
      title: 'Copy Caption',
      action: () => {
        navigator.clipboard.writeText(c);
        setCopied(c);
        setTimeout(() => setCopied(''), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="Viral Caption Generator" icon="🎵">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Topic</label>
          <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="study hacks, gym..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-gray-800 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-gray-900 to-gray-700 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Captions
        </button>
        {caps.length > 0 && (
          <div className="space-y-2">
            {caps.map(c => (
              <div key={c} className={`flex items-center gap-3 p-3 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <span className={`flex-1 text-sm ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{c}</span>
                <button onClick={() => copy(c)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${copied === c ? 'bg-green-500 text-white' : 'bg-gray-100 dark:bg-gray-900/30 text-gray-800 dark:text-gray-200'}`}>
                  {copied === c ? '✓' : 'Copy'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function TikTokUsernameGenerator() {
  const { darkMode } = useApp();
  const [keywords, setKeywords] = useState('');
  const [generated, setGenerated] = useState<string[]>([]);
  const [copied, setCopied] = useState('');

  const generate = () => {
    const words = cleanWords(keywords);
    const base = words.length ? words : ['tiktok'];
    const suf = ['tv', 'clips', 'daily', 'shorts', 'vibes', 'edit', 'zone', 'hub'];
    const out: string[] = [];
    for (let i = 0; i < 30; i++) {
      const w1 = base[randInt(0, base.length - 1)];
      const w2 = base[randInt(0, base.length - 1)];
      const s = suf[randInt(0, suf.length - 1)];
      const num = randInt(0, 999);
      let u = uniq([w1, Math.random() > 0.5 ? w2 : s]).join('');
      if (Math.random() > 0.6) u = `${u}${num}`;
      u = u.replace(/[^a-z0-9._]/g, '').slice(0, 24);
      if (u.length >= 3) out.push(u);
    }
    setGenerated(uniq(out).slice(0, 20));
  };

  const copy = (u: string) => {
    requestAdGatedDownload({
      title: 'Copy Username',
      action: () => {
        navigator.clipboard.writeText(u);
        setCopied(u);
        setTimeout(() => setCopied(''), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="TikTok Username Generator" icon="👤">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Keywords / Niche</label>
          <input value={keywords} onChange={e => setKeywords(e.target.value)} placeholder="gaming, fitness, edits..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-gray-800 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-gray-900 to-gray-700 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Usernames
        </button>
        {generated.length > 0 && (
          <div className="space-y-2">
            {generated.map(u => (
              <div key={u} className={`flex items-center gap-3 p-3 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <span className={`flex-1 text-sm font-mono ${darkMode ? 'text-white' : 'text-gray-900'}`}>@{u}</span>
                <button onClick={() => copy(u)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${copied === u ? 'bg-green-500 text-white' : 'bg-gray-100 dark:bg-gray-900/30 text-gray-800 dark:text-gray-200'}`}>
                  {copied === u ? '✓' : 'Copy'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function TikTokHashtagGenerator() {
  const { darkMode } = useApp();
  const [keywords, setKeywords] = useState('');
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const generate = () => {
    const base = cleanWords(keywords);
    const out: string[] = ['#fyp', '#foryou', '#viral', '#trending', '#tiktok', '#foryoupage'];
    base.forEach(w => {
      out.push(`#${w}`);
      out.push(`#${w}tok`);
      out.push(`#${w}tips`);
      out.push(`#${w}trend`);
    });
    setHashtags(uniq(out).slice(0, 30));
  };

  const copyAll = () => {
    requestAdGatedDownload({
      title: 'Copy Hashtags',
      action: () => {
        navigator.clipboard.writeText(hashtags.join(' '));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="TikTok Hashtag Generator" icon="#️⃣">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Keywords</label>
          <input value={keywords} onChange={e => setKeywords(e.target.value)} placeholder="gym, study, cooking..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-gray-800 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-gray-900 to-gray-700 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Hashtags
        </button>
        {hashtags.length > 0 && (
          <>
            <div className={`p-4 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
              <div className="flex flex-wrap gap-1.5">
                {hashtags.map(h => (
                  <span key={h} className="px-2 py-1 bg-gray-200 dark:bg-gray-900/30 text-gray-800 dark:text-gray-200 rounded-lg text-xs font-medium">
                    {h}
                  </span>
                ))}
              </div>
            </div>
            <button onClick={copyAll} className={`w-full py-3 rounded-xl font-semibold text-sm ${copied ? 'bg-green-500 text-white' : 'bg-gradient-to-r from-gray-900 to-gray-700 text-white hover:opacity-90'}`}>
              {copied ? '✓ Copied' : 'Copy All'}
            </button>
          </>
        )}
      </div>
    </ToolWrapper>
  );
}

export function TikTokTrendFinder() {
  const { darkMode } = useApp();
  const [niche, setNiche] = useState('');
  const [ideas, setIdeas] = useState<string[]>([]);

  const generate = () => {
    const n = niche.trim() || 'your niche';
    setIdeas([
      `${n}: 3 mistakes you must avoid`,
      `${n}: day 1 vs day 30`,
      `POV: you discovered ${n}`,
      `${n} hacks nobody told you`,
      `rating my ${n} setup`,
      `things I wish I knew before ${n}`,
      `${n} tools I use daily`,
      `${n} myths vs reality`,
    ]);
  };

  return (
    <ToolWrapper title="Trend Finder" icon="🔥">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Niche</label>
          <input value={niche} onChange={e => setNiche(e.target.value)} placeholder="fitness, beauty, coding..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-gray-800 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-gray-900 to-gray-700 text-white rounded-xl font-semibold hover:opacity-90">
          Find Trend Ideas
        </button>
        {ideas.length > 0 && (
          <div className="space-y-2">
            {ideas.map(i => (
              <div key={i} className={`p-3 rounded-xl border text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-700'}`}>
                {i}
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function TikTokEarningsCalculator() {
  const { darkMode, currencySymbol } = useApp();
  const [views, setViews] = useState('');
  const [rpm, setRpm] = useState('0.5');

  const result = useMemo(() => {
    const v = parseFloat(views);
    const r = parseFloat(rpm);
    if (!v || !r) return null;
    return (v / 1000) * r;
  }, [rpm, views]);

  return (
    <ToolWrapper title="Earnings Calculator" icon="💵">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={`text-xs font-medium block mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Views</label>
            <input type="number" value={views} onChange={e => setViews(e.target.value)}
              className={`w-full px-3 py-2 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
          </div>
          <div>
            <label className={`text-xs font-medium block mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>RPM (per 1000 views)</label>
            <input type="number" value={rpm} onChange={e => setRpm(e.target.value)}
              className={`w-full px-3 py-2 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
          </div>
        </div>
        {result !== null && (
          <div className="rounded-2xl bg-gradient-to-r from-green-500 to-emerald-600 p-4 text-white text-center">
            <div className="text-sm opacity-90">Estimated Earnings</div>
            <div className="text-5xl font-extrabold mt-1">{currencySymbol}{result.toFixed(2)}</div>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

