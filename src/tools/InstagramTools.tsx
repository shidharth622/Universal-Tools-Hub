import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { ModernToolWrapper as ToolWrapper } from '../components/tools/ModernToolWrapper';
import { downloadBlobNow, requestAdGatedDownload } from '../utils/download';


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

function makeTextBlob(content: string) {
  return new Blob([content], { type: 'text/plain;charset=utf-8' });
}

export function InstagramUsernameGenerator() {
  const { darkMode } = useApp();
  const [keywords, setKeywords] = useState('');
  const [style, setStyle] = useState<'clean' | 'underscore' | 'dots'>('clean');
  const [generated, setGenerated] = useState<string[]>([]);
  const [copied, setCopied] = useState('');

  const generate = () => {
    const words = cleanWords(keywords);
    const base = words.length ? words : ['creator'];
    const adj = ['real', 'official', 'daily', 'the', 'its', 'my', 'happy', 'wild', 'urban', 'cosmic', 'glow', 'minimal'];
    const suf = ['hub', 'studio', 'diary', 'zone', 'world', 'vibes', 'verse', 'daily', 'life', 'club'];
    const out: string[] = [];
    for (let i = 0; i < 30; i++) {
      const w1 = base[randInt(0, base.length - 1)];
      const w2 = base[randInt(0, base.length - 1)];
      const a = adj[randInt(0, adj.length - 1)];
      const s = suf[randInt(0, suf.length - 1)];
      const num = String(randInt(0, 99)).padStart(randInt(1, 2), '0');
      const parts = uniq([a, w1, Math.random() > 0.5 ? w2 : s]).filter(Boolean).slice(0, 3);
      let handle = parts.join('');
      if (style === 'underscore') handle = parts.join('_');
      if (style === 'dots') handle = parts.join('.');
      if (Math.random() > 0.6) handle = `${handle}${num}`;
      handle = handle.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '').slice(0, 30);
      if (handle.length >= 3) out.push(handle);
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
    <ToolWrapper title="Instagram Username Generator" icon="📸">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Keywords / Niche</label>
          <input value={keywords} onChange={e => setKeywords(e.target.value)} placeholder="travel, fitness, tech..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <div className="flex gap-2">
          {([
            ['clean', 'Clean'],
            ['underscore', 'Underscore'],
            ['dots', 'Dots'],
          ] as const).map(([k, label]) => (
            <button key={k} onClick={() => setStyle(k)}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all ${style === k ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
              {label}
            </button>
          ))}
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Usernames
        </button>
        {generated.length > 0 && (
          <div className="space-y-2">
            {generated.map(u => (
              <div key={u} className={`flex items-center gap-3 p-3 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <span className={`flex-1 text-sm font-mono ${darkMode ? 'text-white' : 'text-gray-900'}`}>@{u}</span>
                <button onClick={() => copy(u)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${copied === u ? 'bg-green-500 text-white' : 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'}`}>
                  {copied === u ? '✓ Copied' : 'Copy'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function InstagramCaptionGenerator() {
  const { darkMode } = useApp();
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState<'inspirational' | 'funny' | 'aesthetic' | 'professional'>('aesthetic');
  const [captions, setCaptions] = useState<string[]>([]);
  const [copied, setCopied] = useState('');

  const generate = () => {
    const t = topic || 'this moment';
    const templates: Record<string, string[]> = {
      aesthetic: [
        `soft days, loud dreams ✨\n${t} vibes only.\n\n#instagood #aesthetic #vibes`,
        `caught between ${t} and forever 🌙\n\n#mood #photography #life`,
        `proof that ${t} can be beautiful 🌿\n\n#explore #minimal #today`,
      ],
      inspirational: [
        `Keep going. ${t} is just the beginning. 🚀\n\n#motivation #growth #mindset`,
        `Your sign to start: ${t} ✅\n\n#success #goals #hustle`,
        `Small steps + ${t} = big results 💪\n\n#consistency #workhard`,
      ],
      funny: [
        `${t}… and I still forgot why I came here 😂\n\n#relatable #lol`,
        `me: “just one pic”\nalso me: 47 pics of ${t} 📸\n\n#oops`,
        `${t} called. I answered with snacks 😅\n\n#mood`,
      ],
      professional: [
        `Lessons from ${t}: consistency beats intensity.\n\n#business #career #growth`,
        `Working on ${t}. Progress over perfection.\n\n#productivity #focus`,
        `Sharing ${t} insights. What would you add?\n\n#community #learn`,
      ],
    };
    setCaptions(templates[tone] || templates.aesthetic);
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
    <ToolWrapper title="Instagram Caption Generator" icon="💬">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Topic</label>
          <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="sunset, gym, coffee..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <div className="flex gap-2 flex-wrap">
          {(['aesthetic', 'inspirational', 'funny', 'professional'] as const).map(t => (
            <button key={t} onClick={() => setTone(t)}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold capitalize transition-all ${tone === t ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
              {t}
            </button>
          ))}
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Captions
        </button>
        {captions.length > 0 && (
          <div className="space-y-3">
            {captions.map((c, i) => (
              <div key={i} className={`p-4 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <pre className={`text-sm whitespace-pre-wrap font-sans ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{c}</pre>
                <button onClick={() => copy(c)} className={`mt-2 px-3 py-1.5 rounded-lg text-xs font-semibold ${copied === c ? 'bg-green-500 text-white' : 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'}`}>
                  {copied === c ? '✓ Copied' : 'Copy'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function InstagramHashtagGenerator() {
  const { darkMode } = useApp();
  const [keywords, setKeywords] = useState('');
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const generate = () => {
    const words = cleanWords(keywords).map(w => w.replace(/[^a-z0-9]/g, ''));
    const base = words.length ? words : ['life'];
    const extras = [
      '#instagood',
      '#instagram',
      '#reels',
      '#explorepage',
      '#trending',
      '#viral',
      '#love',
      '#photooftheday',
      '#picoftheday',
      '#fashion',
      '#travel',
      '#fitness',
      '#food',
      '#photography',
    ];
    const out: string[] = [];
    base.forEach(w => {
      out.push(`#${w}`);
      out.push(`#${w}life`);
      out.push(`#${w}lover`);
      out.push(`#${w}daily`);
      out.push(`#best${w}`);
    });
    setHashtags(uniq([...out, ...extras]).slice(0, 30));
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
    <ToolWrapper title="Instagram Hashtag Generator" icon="#️⃣">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Keywords</label>
          <input value={keywords} onChange={e => setKeywords(e.target.value)} placeholder="travel beach sunset..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Hashtags
        </button>
        {hashtags.length > 0 && (
          <>
            <div className={`p-4 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
              <div className="flex flex-wrap gap-1.5">
                {hashtags.map(h => (
                  <span key={h} className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg text-xs font-medium">
                    {h}
                  </span>
                ))}
              </div>
            </div>
            <button onClick={copyAll} className={`w-full py-3 rounded-xl font-semibold text-sm ${copied ? 'bg-green-500 text-white' : 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-90'}`}>
              {copied ? '✓ Copied' : 'Copy All'}
            </button>
          </>
        )}
      </div>
    </ToolWrapper>
  );
}

export function InstagramEngagementCalculator() {
  const { darkMode } = useApp();
  const [followers, setFollowers] = useState('');
  const [likes, setLikes] = useState('');
  const [comments, setComments] = useState('');

  const result = useMemo(() => {
    const f = parseFloat(followers);
    const l = parseFloat(likes);
    const c = parseFloat(comments);
    if (!f || f <= 0) return null;
    const rate = ((l + c) / f) * 100;
    const label = rate >= 6 ? 'Excellent' : rate >= 3 ? 'Good' : rate >= 1.5 ? 'Average' : 'Low';
    return { rate, label };
  }, [comments, followers, likes]);

  return (
    <ToolWrapper title="Instagram Engagement Calculator" icon="📊">
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          {([
            ['Followers', followers, setFollowers],
            ['Avg Likes', likes, setLikes],
            ['Avg Comments', comments, setComments],
          ] as const).map(([label, val, setter]) => (
            <div key={label}>
              <label className={`text-xs font-medium block mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{label}</label>
              <input type="number" value={val} onChange={e => setter(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
            </div>
          ))}
        </div>
        {result && (
          <div className={`rounded-2xl p-4 text-center ${result.label === 'Excellent' ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white' : result.label === 'Good' ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white' : result.label === 'Average' ? 'bg-gradient-to-r from-yellow-500 to-amber-600 text-white' : 'bg-gradient-to-r from-red-500 to-rose-600 text-white'}`}>
            <div className="text-5xl font-extrabold">{result.rate.toFixed(2)}%</div>
            <div className="text-sm font-semibold mt-1">{result.label} Engagement</div>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function InstagramReelCaptionGenerator() {
  const { darkMode } = useApp();
  const [topic, setTopic] = useState('');
  const [style, setStyle] = useState<'hook' | 'funny' | 'aesthetic' | 'cta'>('hook');
  const [caps, setCaps] = useState<string[]>([]);
  const [copied, setCopied] = useState('');

  const generate = () => {
    const t = topic || 'this';
    const templates: Record<string, string[]> = {
      hook: [
        `Stop scrolling—${t} is wild 🤯`,
        `I wish I knew this about ${t} earlier…`,
        `${t} in 10 seconds. Watch till end 👀`,
        `POV: you finally understand ${t} ✅`,
      ],
      funny: [
        `Me trying ${t} like it’s a personality 😂`,
        `${t} said “be calm” — I said “no” 😭`,
        `If ${t} was easy, everyone would do it 😅`,
        `I did ${t} so you don’t have to 🙃`,
      ],
      aesthetic: [
        `${t} but make it cinematic 🎬`,
        `quiet moments, big dreams ✨`,
        `soft glow + ${t} vibes 🌙`,
        `in my ${t} era 🌿`,
      ],
      cta: [
        `Save this for later ✅`,
        `Follow for more ${t} tips 🔥`,
        `Comment “${t}” and I’ll send the checklist 👇`,
        `Share this with a friend who needs it 💬`,
      ],
    };
    setCaps(templates[style] || templates.hook);
  };

  const copy = (c: string) => {
    requestAdGatedDownload({
      title: 'Copy Reel Caption',
      action: () => {
        navigator.clipboard.writeText(c);
        setCopied(c);
        setTimeout(() => setCopied(''), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="Reel Caption Generator" icon="🎬">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Topic</label>
          <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="productivity, gym, travel..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <div className="flex gap-2 flex-wrap">
          {(['hook', 'funny', 'aesthetic', 'cta'] as const).map(s => (
            <button key={s} onClick={() => setStyle(s)}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold uppercase transition-all ${style === s ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
              {s}
            </button>
          ))}
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:opacity-90">
          Generate
        </button>
        {caps.length > 0 && (
          <div className="space-y-2">
            {caps.map((c, i) => (
              <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <span className={`flex-1 text-sm ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{c}</span>
                <button onClick={() => copy(c)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${copied === c ? 'bg-green-500 text-white' : 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'}`}>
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

export function InstagramUsernameChecker() {
  const { darkMode } = useApp();
  const [username, setUsername] = useState('');

  const result = useMemo(() => {
    const u = username.trim().replace(/^@/, '');
    if (!u) return null;
    const validChars = /^[a-zA-Z0-9._]+$/.test(u);
    const hasDotUnderscoreCombo = /[._]{2,}/.test(u);
    const lengthOk = u.length >= 3 && u.length <= 30;
    const startsEndsOk = !/^[._]/.test(u) && !/[._]$/.test(u);
    const ok = validChars && !hasDotUnderscoreCombo && lengthOk && startsEndsOk;
    return {
      ok,
      checks: [
        { label: 'Allowed characters (a-z, 0-9, . _)', pass: validChars },
        { label: 'Length 3–30', pass: lengthOk },
        { label: 'Cannot start/end with . or _', pass: startsEndsOk },
        { label: 'No consecutive dots/underscores', pass: !hasDotUnderscoreCombo },
      ],
    };
  }, [username]);

  return (
    <ToolWrapper title="Instagram Username Checker" icon="✅">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Username</label>
          <input value={username} onChange={e => setUsername(e.target.value)} placeholder="@yourname"
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        {result && (
          <div className={`rounded-2xl border p-4 ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
            <div className={`text-sm font-semibold ${result.ok ? 'text-green-500' : 'text-yellow-500'}`}>
              {result.ok ? 'Format OK' : 'Needs Fix'}
            </div>
            <div className={`text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              Availability verify Instagram ke bina possible nahi hota. Ye tool sirf format rules check karta hai.
            </div>
            <div className="mt-3 space-y-2">
              {result.checks.map(c => (
                <div key={c.label} className={`flex items-center justify-between text-sm ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                  <span>{c.label}</span>
                  <span className={c.pass ? 'text-green-500' : 'text-red-500'}>{c.pass ? '✓' : '✗'}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function InstagramGiveawayPicker() {
  const { darkMode } = useApp();
  const [list, setList] = useState('');
  const [count, setCount] = useState(1);
  const [winners, setWinners] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const pick = () => {
    const items = uniq(
      list
        .split(/[\n,]/)
        .map(s => s.trim())
        .filter(Boolean)
        .map(s => s.replace(/^@/, '')),
    );
    const out: string[] = [];
    const pool = [...items];
    while (out.length < Math.min(count, pool.length) && pool.length) {
      const idx = randInt(0, pool.length - 1);
      out.push(pool.splice(idx, 1)[0]);
    }
    setWinners(out);
  };

  const copyAll = () => {
    requestAdGatedDownload({
      title: 'Copy Winners',
      action: () => {
        navigator.clipboard.writeText(winners.map(w => `@${w}`).join('\n'));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
    });
  };

  const download = () => {
    const blob = makeTextBlob(winners.map(w => `@${w}`).join('\n'));
    requestAdGatedDownload({
      title: 'Download Winners',
      action: () => downloadBlobNow(blob, 'giveaway-winners.txt'),
    });
  };

  return (
    <ToolWrapper title="Instagram Giveaway Picker" icon="🎁">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Usernames (one per line or comma separated)</label>
          <textarea value={list} onChange={e => setList(e.target.value)} rows={6} placeholder="@user1\n@user2\n@user3"
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm resize-y focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <div className="flex items-center gap-3">
          <label className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Winners</label>
          <input type="number" min={1} max={20} value={count} onChange={e => setCount(Math.max(1, Math.min(20, parseInt(e.target.value) || 1)))}
            className={`w-24 px-3 py-2 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
          <button onClick={pick} className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold hover:opacity-90">
            Pick Winners
          </button>
        </div>
        {winners.length > 0 && (
          <div className={`rounded-2xl border p-4 ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-gray-50 border-gray-200'} space-y-3`}>
            <div className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Winners</div>
            <div className="space-y-2">
              {winners.map(w => (
                <div key={w} className={`px-3 py-2 rounded-xl ${darkMode ? 'bg-gray-800 text-gray-200' : 'bg-white text-gray-700 border border-gray-200'}`}>
                  @{w}
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <button onClick={copyAll} className={`flex-1 py-2.5 rounded-xl text-sm font-semibold ${copied ? 'bg-green-500 text-white' : 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-90'}`}>
                {copied ? '✓ Copied' : 'Copy'}
              </button>
              <button onClick={download} className={`flex-1 py-2.5 rounded-xl text-sm font-semibold ${darkMode ? 'bg-gray-800 text-gray-200' : 'bg-white text-gray-700 border border-gray-200'}`}>
                Download
              </button>
            </div>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function InstagramFontGenerator() {
  const { darkMode } = useApp();
  const [input, setInput] = useState('');
  const [copied, setCopied] = useState('');

  const maps: { name: string; map: Record<string, string> }[] = useMemo(() => {
    const alpha = 'abcdefghijklmnopqrstuvwxyz';
    const bold = '𝐚𝐛𝐜𝐝𝐞𝐟𝐠𝐡𝐢𝐣𝐤𝐥𝐦𝐧𝐨𝐩𝐪𝐫𝐬𝐭𝐮𝐯𝐰𝐱𝐲𝐳';
    const italic = '𝘢𝘣𝘤𝘥𝘦𝘧𝘨𝘩𝘪𝘫𝘬𝘭𝘮𝘯𝘰𝘱𝘲𝘳𝘴𝘵𝘶𝘷𝘸𝘹𝘺𝘻';
    const mono = '𝚊𝚋𝚌𝚍𝚎𝚏𝚐𝚑𝚒𝚓𝚔𝚕𝚖𝚗𝚘𝚙𝚚𝚛𝚜𝚝𝚞𝚟𝚠𝚡𝚢𝚣';
    const bubble = 'ⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ';
    const toMap = (set: string) => Object.fromEntries(alpha.split('').map((ch, i) => [ch, set[i]]));
    return [
      { name: 'Bold', map: toMap(bold) },
      { name: 'Italic', map: toMap(italic) },
      { name: 'Monospace', map: toMap(mono) },
      { name: 'Bubble', map: toMap(bubble) },
    ];
  }, []);

  const styles = useMemo(() => {
    const t = input || 'your text';
    return maps.map(s => {
      const v = t
        .split('')
        .map(ch => {
          const lower = ch.toLowerCase();
          const repl = s.map[lower];
          if (!repl) return ch;
          return ch === lower ? repl : repl.toUpperCase();
        })
        .join('');
      return { name: s.name, value: v };
    });
  }, [input, maps]);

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
    <ToolWrapper title="Instagram Font Generator" icon="✨">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Text</label>
          <input value={input} onChange={e => setInput(e.target.value)} placeholder="type here..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <div className="space-y-2">
          {styles.map(s => (
            <div key={s.name} className={`flex items-center gap-3 p-3 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
              <div className="flex-1">
                <div className={`text-xs font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{s.name}</div>
                <div className={`text-sm mt-0.5 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{s.value}</div>
              </div>
              <button onClick={() => copy(s.value, s.name)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${copied === s.name ? 'bg-green-500 text-white' : 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'}`}>
                {copied === s.name ? '✓' : 'Copy'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </ToolWrapper>
  );
}

export function InstagramStorySizeResizer() {
  const { darkMode } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [preset, setPreset] = useState<'story' | 'square' | 'portrait'>('story');
  const [outUrl, setOutUrl] = useState<string | null>(null);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);

  const presets = useMemo(
    () => ({
      story: { label: 'Story/Reel (1080×1920)', w: 1080, h: 1920 },
      square: { label: 'Post Square (1080×1080)', w: 1080, h: 1080 },
      portrait: { label: 'Portrait (1080×1350)', w: 1080, h: 1350 },
    }),
    [],
  );

  useEffect(() => {
    if (!file) {
      setSrc(null);
      setOutUrl(null);
      setOutBlob(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (!src) return;
    setBusy(true);
    const img = new Image();
    img.onload = () => {
      const { w, h } = presets[preset];
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d')!;
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const dx = (w - dw) / 2;
      const dy = (h - dh) / 2;
      ctx.drawImage(img, dx, dy, dw, dh);
      canvas.toBlob(blob => {
        setBusy(false);
        if (!blob) return;
        setOutBlob(blob);
        const ou = URL.createObjectURL(blob);
        setOutUrl(prev => {
          if (prev) URL.revokeObjectURL(prev);
          return ou;
        });
      }, 'image/png');
    };
    img.onerror = () => setBusy(false);
    img.src = src;
  }, [preset, presets, src]);

  const download = () => {
    if (!outBlob) return;
    const meta = presets[preset];
    requestAdGatedDownload({
      title: 'Download',
      action: () => downloadBlobNow(outBlob, `instagram-${preset}-${meta.w}x${meta.h}.png`),
    });
  };

  return (
    <ToolWrapper title="Story Size Resizer" icon="📐">
      <div className="space-y-4">
        <input type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} className={`w-full px-3 py-2 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
        <div className="flex gap-2">
          {(Object.keys(presets) as (keyof typeof presets)[]).map(k => (
            <button key={k} onClick={() => setPreset(k)}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all ${preset === k ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
              {presets[k].label}
            </button>
          ))}
        </div>
        {busy && <div className="text-sm text-purple-400">Working…</div>}
        {outUrl && !busy && (
          <div className={`rounded-2xl border p-4 ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-gray-50 border-gray-200'} space-y-3`}>
            <img src={outUrl} alt="" className="max-h-80 w-auto rounded-xl mx-auto block" />
            <button onClick={download} className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:opacity-90">
              Download PNG
            </button>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

