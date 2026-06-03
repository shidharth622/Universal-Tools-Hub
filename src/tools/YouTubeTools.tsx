import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { ModernToolWrapper as ToolWrapper } from '../components/tools/ModernToolWrapper';
import { requestAdGatedDownload, requestAdGatedUrlDownload } from '../utils/download';


function cleanWords(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 8);
}

function uniq(arr: string[]) {
  return Array.from(new Set(arr));
}

function extractYouTubeId(input: string) {
  const trimmed = input.trim();
  if (!trimmed) return '';
  const m1 = trimmed.match(/[?&]v=([^&]+)/);
  if (m1?.[1]) return m1[1];
  const m2 = trimmed.match(/youtu\.be\/([^?&/]+)/);
  if (m2?.[1]) return m2[1];
  const m3 = trimmed.match(/shorts\/([^?&/]+)/);
  if (m3?.[1]) return m3[1];
  const m4 = trimmed.match(/embed\/([^?&/]+)/);
  if (m4?.[1]) return m4[1];
  if (/^[a-zA-Z0-9_-]{6,}$/.test(trimmed)) return trimmed;
  return '';
}

export function YouTubeTitleGenerator() {
  const { darkMode } = useApp();
  const [topic, setTopic] = useState('');
  const [titles, setTitles] = useState<string[]>([]);
  const [copied, setCopied] = useState('');

  const generate = () => {
    const t = topic || 'Your Topic';
    setTitles([
      `I Tried ${t} for 7 Days (Here’s What Happened)`,
      `${t} Explained in 10 Minutes`,
      `Top 10 ${t} Tips You’ll Wish You Knew Earlier`,
      `Don’t Start ${t} Until You Watch This`,
      `The Truth About ${t} Nobody Tells You`,
      `Beginner’s Guide to ${t} (Step-by-Step)`,
      `I Made a Mistake With ${t}… Learn From It`,
      `${t}: Mistakes to Avoid`,
    ]);
  };

  const copy = (t: string) => {
    requestAdGatedDownload({
      title: 'Copy Title',
      action: () => {
        navigator.clipboard.writeText(t);
        setCopied(t);
        setTimeout(() => setCopied(''), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="YouTube Title Generator" icon="▶️">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Video Topic</label>
          <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="productivity, AI, fitness..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-red-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Titles
        </button>
        {titles.length > 0 && (
          <div className="space-y-2">
            {titles.map((t, i) => (
              <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <span className={`flex-1 text-sm ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{t}</span>
                <button onClick={() => copy(t)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${copied === t ? 'bg-green-500 text-white' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'}`}>
                  {copied === t ? '✓' : 'Copy'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function YouTubeDescriptionGenerator() {
  const { darkMode } = useApp();
  const [topic, setTopic] = useState('');
  const [keywords, setKeywords] = useState('');
  const [desc, setDesc] = useState('');
  const [copied, setCopied] = useState(false);

  const generate = () => {
    const t = topic || 'this video';
    const keys = cleanWords(keywords).slice(0, 8);
    const hashtags = uniq(keys.map(k => `#${k}`)).slice(0, 6).join(' ');
    setDesc(
      `In this video, we cover ${t} step-by-step.\n\n` +
        `What you will learn:\n` +
        `- Key points and common mistakes\n` +
        `- Simple tips you can apply today\n` +
        `- A quick recap at the end\n\n` +
        `Chapters:\n00:00 Intro\n00:30 Main idea\n05:00 Tips\n08:30 Summary\n\n` +
        `Keywords: ${keys.join(', ')}\n\n` +
        `${hashtags}\n\n` +
        `Subscribe for more videos like this.`,
    );
  };

  const copy = () => {
    requestAdGatedDownload({
      title: 'Copy Description',
      action: () => {
        navigator.clipboard.writeText(desc);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="YouTube Description Generator" icon="🧾">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Topic</label>
          <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="How to..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-red-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Keywords</label>
          <input value={keywords} onChange={e => setKeywords(e.target.value)} placeholder="keyword1 keyword2 keyword3"
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-red-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Description
        </button>
        {desc && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Description</div>
              <button onClick={copy} className="text-xs text-red-500 font-semibold">{copied ? '✓ Copied' : 'Copy'}</button>
            </div>
            <pre className={`p-4 rounded-xl border text-sm whitespace-pre-wrap font-sans ${darkMode ? 'bg-gray-700 border-gray-600 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-700'}`}>{desc}</pre>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function YouTubeThumbnailPreview() {
  const { darkMode } = useApp();
  const [input, setInput] = useState('');
  const vid = useMemo(() => extractYouTubeId(input), [input]);
  const thumbs = useMemo(() => {
    if (!vid) return [];
    const base = `https://img.youtube.com/vi/${vid}`;
    return [
      { label: 'Max', url: `${base}/maxresdefault.jpg` },
      { label: 'SD', url: `${base}/sddefault.jpg` },
      { label: 'HQ', url: `${base}/hqdefault.jpg` },
      { label: 'MQ', url: `${base}/mqdefault.jpg` },
      { label: 'Default', url: `${base}/default.jpg` },
    ];
  }, [vid]);

  return (
    <ToolWrapper title="Thumbnail Preview" icon="🖼️">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>YouTube URL or Video ID</label>
          <input value={input} onChange={e => setInput(e.target.value)} placeholder="https://youtube.com/watch?v=..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-red-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        {!vid && input.trim() && <div className="text-sm text-yellow-400">Invalid video URL/ID</div>}
        {vid && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {thumbs.map(t => (
              <div key={t.label} className={`rounded-2xl border p-3 ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'} space-y-2`}>
                <div className="flex items-center justify-between">
                  <div className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{t.label}</div>
                  <button
                    type="button"
                    onClick={() => requestAdGatedUrlDownload(t.url, `${vid}-${t.label.toLowerCase()}.jpg`, 'Download Thumbnail')}
                    className="text-xs text-red-500 font-semibold"
                  >
                    Download
                  </button>
                </div>
                <img src={t.url} alt="" className="w-full rounded-xl bg-black/10" />
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function YouTubeEarningsCalculator() {
  const { darkMode, currencySymbol } = useApp();
  const [views, setViews] = useState('');
  const [rpm, setRpm] = useState('2');

  const result = useMemo(() => {
    const v = parseFloat(views);
    const r = parseFloat(rpm);
    if (!v || !r) return null;
    return (v / 1000) * r;
  }, [rpm, views]);

  return (
    <ToolWrapper title="YouTube Earnings Calculator" icon="💰">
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
        <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
          Ye estimate hai. Actual earnings channel niche, audience country, ads, content type par depend karta hai.
        </div>
      </div>
    </ToolWrapper>
  );
}

export function YouTubeKeywordFinder() {
  const { darkMode } = useApp();
  const [seed, setSeed] = useState('');
  const [keywords, setKeywords] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const generate = () => {
    const s = seed.trim();
    if (!s) return;
    const prefixes = ['how to', 'best', 'top', 'easy', 'beginner', 'advanced', 'tutorial', 'tips', 'mistakes'];
    const suffixes = ['2026', 'for beginners', 'step by step', 'fast', 'at home', 'without money', 'for students', 'explained'];
    const out: string[] = [];
    prefixes.forEach(p => out.push(`${p} ${s}`));
    suffixes.forEach(suf => out.push(`${s} ${suf}`));
    out.push(`${s} vs`);
    out.push(`${s} review`);
    out.push(`${s} ideas`);
    setKeywords(uniq(out).slice(0, 20));
  };

  const copyAll = () => {
    requestAdGatedDownload({
      title: 'Copy Keywords',
      action: () => {
        navigator.clipboard.writeText(keywords.join('\n'));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="Keyword Finder" icon="🔑">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Seed Keyword</label>
          <input value={seed} onChange={e => setSeed(e.target.value)} placeholder="ai video editing"
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-red-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Keywords
        </button>
        {keywords.length > 0 && (
          <div className={`rounded-2xl border p-4 ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'} space-y-3`}>
            <div className="space-y-2">
              {keywords.map(k => (
                <div key={k} className={`px-3 py-2 rounded-xl text-sm ${darkMode ? 'bg-gray-800 text-gray-200' : 'bg-white text-gray-700 border border-gray-200'}`}>{k}</div>
              ))}
            </div>
            <button onClick={copyAll} className={`w-full py-2.5 rounded-xl font-semibold text-sm ${copied ? 'bg-green-500 text-white' : 'bg-gradient-to-r from-red-600 to-rose-600 text-white hover:opacity-90'}`}>
              {copied ? '✓ Copied' : 'Copy All'}
            </button>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function YouTubeScriptGenerator() {
  const { darkMode } = useApp();
  const [topic, setTopic] = useState('');
  const [audience, setAudience] = useState('beginners');
  const [script, setScript] = useState('');
  const [copied, setCopied] = useState(false);

  const generate = () => {
    const t = topic || 'your topic';
    setScript(
      `Hook (0:00)\n` +
        `- Today we are talking about ${t}. If you are ${audience}, this is for you.\n\n` +
        `Intro (0:10)\n` +
        `- Quick intro + what viewers will learn\n\n` +
        `Main Points\n` +
        `1) What is ${t}?\n` +
        `2) Why it matters\n` +
        `3) Step-by-step method\n` +
        `4) Common mistakes\n\n` +
        `Call to Action\n` +
        `- Like, subscribe, comment your question\n\n` +
        `Outro\n` +
        `- Summary + next video tease`,
    );
  };

  const copy = () => {
    requestAdGatedDownload({
      title: 'Copy Script',
      action: () => {
        navigator.clipboard.writeText(script);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="Script Generator" icon="🧠">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Topic</label>
          <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="how to start freelancing..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-red-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Audience</label>
          <select value={audience} onChange={e => setAudience(e.target.value)}
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`}>
            {['beginners', 'intermediate', 'advanced'].map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Script Outline
        </button>
        {script && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Script Outline</div>
              <button onClick={copy} className="text-xs text-red-500 font-semibold">{copied ? '✓ Copied' : 'Copy'}</button>
            </div>
            <pre className={`p-4 rounded-xl border text-sm whitespace-pre-wrap font-sans ${darkMode ? 'bg-gray-700 border-gray-600 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-700'}`}>{script}</pre>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function YouTubeShortsCaptionGenerator() {
  const { darkMode } = useApp();
  const [topic, setTopic] = useState('');
  const [caps, setCaps] = useState<string[]>([]);
  const [copied, setCopied] = useState('');

  const generate = () => {
    const t = topic || 'this';
    setCaps([
      `Watch till end 👀 ${t}`,
      `3 seconds to learn ${t} ⚡`,
      `You need this ${t} tip ✅`,
      `Save this for later 📌`,
      `Try this today: ${t}`,
      `Comment “${t}” for part 2 👇`,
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
    <ToolWrapper title="Shorts Caption Generator" icon="⚡">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Topic</label>
          <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="gym, study, AI..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-red-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Captions
        </button>
        {caps.length > 0 && (
          <div className="space-y-2">
            {caps.map(c => (
              <div key={c} className={`flex items-center gap-3 p-3 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <span className={`flex-1 text-sm ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{c}</span>
                <button onClick={() => copy(c)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${copied === c ? 'bg-green-500 text-white' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'}`}>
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

export function YouTubeSEOScoreChecker() {
  const { darkMode } = useApp();
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [tags, setTags] = useState('');

  const score = useMemo(() => {
    if (!title && !desc && !tags) return null;
    let s = 0;
    const tips: string[] = [];
    const tlen = title.trim().length;
    if (tlen >= 40 && tlen <= 70) s += 35;
    else tips.push('Title 40–70 characters rakho');
    const dlen = desc.trim().length;
    if (dlen >= 200) s += 35;
    else tips.push('Description 200+ characters rakho');
    const tagCount = tags.split(/[,]/).map(x => x.trim()).filter(Boolean).length;
    if (tagCount >= 8) s += 20;
    else tips.push('8+ tags add karo');
    if (/[0-9]/.test(title) || /how|top|best|vs|guide/i.test(title)) s += 10;
    else tips.push('Hook words (How/Best/Top/Guide) try karo');
    return { s: Math.min(100, s), tips };
  }, [desc, tags, title]);

  return (
    <ToolWrapper title="SEO Score Checker" icon="📈">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Title</label>
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Your video title"
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-red-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Description</label>
          <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={4} placeholder="Paste your description"
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm resize-y focus:ring-2 focus:ring-red-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Tags (comma separated)</label>
          <input value={tags} onChange={e => setTags(e.target.value)} placeholder="tag1, tag2, tag3"
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-red-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        {score && (
          <div className={`rounded-2xl p-4 ${score.s >= 80 ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white' : score.s >= 60 ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white' : 'bg-gradient-to-r from-yellow-500 to-amber-600 text-white'}`}>
            <div className="text-sm font-semibold opacity-90">SEO Score</div>
            <div className="text-5xl font-extrabold mt-1">{score.s}/100</div>
            {score.tips.length > 0 && (
              <ul className="mt-3 text-sm list-disc pl-5 space-y-1 opacity-95">
                {score.tips.slice(0, 5).map(t => <li key={t}>{t}</li>)}
              </ul>
            )}
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

