import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { ModernToolWrapper as ToolWrapper } from '../components/tools/ModernToolWrapper';
import { requestAdGatedDownload } from '../utils/download';


export function FacebookBioGenerator() {
  const { darkMode } = useApp();
  const [niche, setNiche] = useState('');
  const [bios, setBios] = useState<string[]>([]);
  const [copied, setCopied] = useState('');

  const generate = () => {
    const n = niche || 'life';
    setBios([
      `Sharing ${n} + good vibes. ✨`,
      `${n} enthusiast | learning every day.`,
      `Simple living. Big dreams. ${n}.`,
      `Creating, exploring, and enjoying ${n}.`,
    ]);
  };

  const copy = (b: string) => {
    requestAdGatedDownload({
      title: 'Copy Bio',
      action: () => {
        navigator.clipboard.writeText(b);
        setCopied(b);
        setTimeout(() => setCopied(''), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="Facebook Bio Generator" icon="📘">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Niche/Topic</label>
          <input value={niche} onChange={e => setNiche(e.target.value)} placeholder="travel, business, fitness..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-blue-600 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Bios
        </button>
        {bios.length > 0 && (
          <div className="space-y-2">
            {bios.map(b => (
              <div key={b} className={`flex items-center gap-3 p-3 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <span className={`flex-1 text-sm ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{b}</span>
                <button onClick={() => copy(b)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${copied === b ? 'bg-green-500 text-white' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'}`}>
                  {copied === b ? '✓' : 'Copy'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function FacebookCaptionGenerator() {
  const { darkMode } = useApp();
  const [topic, setTopic] = useState('');
  const [caps, setCaps] = useState<string[]>([]);
  const [copied, setCopied] = useState('');

  const generate = () => {
    const t = topic || 'today';
    setCaps([
      `Feeling grateful for ${t}. 💙`,
      `A little reminder: ${t} matters.`,
      `New week, new energy. ${t} ✅`,
      `Sharing ${t} with you all. Thoughts?`,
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
    <ToolWrapper title="Facebook Caption Generator" icon="💬">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Topic</label>
          <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="family, business, travel..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-blue-600 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Captions
        </button>
        {caps.length > 0 && (
          <div className="space-y-2">
            {caps.map(c => (
              <div key={c} className={`flex items-center gap-3 p-3 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <span className={`flex-1 text-sm ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{c}</span>
                <button onClick={() => copy(c)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${copied === c ? 'bg-green-500 text-white' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'}`}>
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

export function FacebookAdCopyGenerator() {
  const { darkMode } = useApp();
  const [product, setProduct] = useState('');
  const [offer, setOffer] = useState('');
  const [audience, setAudience] = useState('');
  const [copies, setCopies] = useState<string[]>([]);
  const [copied, setCopied] = useState('');

  const generate = () => {
    const p = product || 'your product';
    const o = offer || 'a special offer';
    const a = audience || 'your audience';
    setCopies([
      `🚀 ${a}: Get ${p} today! Limited-time: ${o}. Tap “Learn More” now.`,
      `Stop scrolling—${p} is here. ${o}. Perfect for ${a}.`,
      `Want results fast? Try ${p}. ${o}. Click to get started.`,
      `New: ${p}. ${o}. Made for ${a}. Don’t miss out!`,
    ]);
  };

  const copy = (c: string) => {
    requestAdGatedDownload({
      title: 'Copy Ad Copy',
      action: () => {
        navigator.clipboard.writeText(c);
        setCopied(c);
        setTimeout(() => setCopied(''), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="Facebook Ad Copy Generator" icon="🧲">
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {([
            ['Product/Service', product, setProduct, 'online course, app, shop...'],
            ['Offer', offer, setOffer, '50% off, free trial...'],
            ['Audience', audience, setAudience, 'students, creators...'],
          ] as const).map(([label, val, setter, ph]) => (
            <div key={label}>
              <label className={`text-xs font-medium block mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{label}</label>
              <input value={val} onChange={e => setter(e.target.value)} placeholder={ph}
                className={`w-full px-3 py-2 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
            </div>
          ))}
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Ad Copy
        </button>
        {copies.length > 0 && (
          <div className="space-y-3">
            {copies.map((c, i) => (
              <div key={i} className={`p-4 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <div className={`text-sm ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{c}</div>
                <button onClick={() => copy(c)} className={`mt-2 px-3 py-1.5 rounded-lg text-xs font-semibold ${copied === c ? 'bg-green-500 text-white' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'}`}>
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

export function FacebookEngagementCalculator() {
  const { darkMode } = useApp();
  const [followers, setFollowers] = useState('');
  const [reactions, setReactions] = useState('');
  const [comments, setComments] = useState('');

  const result = useMemo(() => {
    const f = parseFloat(followers);
    const r = parseFloat(reactions);
    const c = parseFloat(comments);
    if (!f || f <= 0) return null;
    const rate = ((r + c) / f) * 100;
    const label = rate >= 4 ? 'Excellent' : rate >= 2 ? 'Good' : rate >= 1 ? 'Average' : 'Low';
    return { rate, label };
  }, [comments, followers, reactions]);

  return (
    <ToolWrapper title="Facebook Engagement Calculator" icon="📊">
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          {([
            ['Followers', followers, setFollowers],
            ['Avg Reactions', reactions, setReactions],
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

