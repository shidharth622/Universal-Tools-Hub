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
    .slice(0, 8);
}

function uniq(arr: string[]) {
  return Array.from(new Set(arr));
}

export function ViralHookGenerator() {
  const { darkMode } = useApp();
  const [topic, setTopic] = useState('');
  const [hooks, setHooks] = useState<string[]>([]);
  const [copied, setCopied] = useState('');

  const generate = () => {
    const t = topic || 'this';
    setHooks([
      `Stop scrolling — ${t} will change how you think.`,
      `Nobody is talking about ${t}. Here’s why.`,
      `I wish I knew this about ${t} earlier…`,
      `If you’re struggling with ${t}, do this.`,
      `3 seconds to learn ${t}. Watch.`,
      `This is the fastest way to improve ${t}.`,
      `Most people make this mistake with ${t}.`,
      `Do you agree? ${t} is overrated unless you…`,
    ]);
  };

  const copy = (h: string) => {
    requestAdGatedDownload({
      title: 'Copy Hook',
      action: () => {
        navigator.clipboard.writeText(h);
        setCopied(h);
        setTimeout(() => setCopied(''), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="Viral Hook Generator" icon="🪝">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Topic</label>
          <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="fitness, money, AI..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-cyan-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Hooks
        </button>
        {hooks.length > 0 && (
          <div className="space-y-2">
            {hooks.map(h => (
              <div key={h} className={`flex items-center gap-3 p-3 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <span className={`flex-1 text-sm ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{h}</span>
                <button onClick={() => copy(h)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${copied === h ? 'bg-green-500 text-white' : 'bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300'}`}>
                  {copied === h ? '✓' : 'Copy'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function AIPostGenerator() {
  const { darkMode } = useApp();
  const [topic, setTopic] = useState('');
  const [platform, setPlatform] = useState<'instagram' | 'twitter' | 'linkedin'>('instagram');
  const [post, setPost] = useState('');
  const [copied, setCopied] = useState(false);

  const generate = () => {
    const t = topic || 'this';
    const templates: Record<typeof platform, string> = {
      instagram: `✨ ${t}\n\n1) \n2) \n3) \n\nSave this for later ✅\n\n#${cleanWords(t).slice(0, 3).join(' #')}`,
      twitter: `Hot take: ${t} is easier if you focus on one thing.\n\nHere’s the framework:\n1)\n2)\n3)\n\nWhat would you add?`,
      linkedin: `3 insights about ${t}:\n\n1)\n2)\n3)\n\nIf you want a checklist, comment "${t}".`,
    };
    setPost(templates[platform]);
  };

  const copy = () => {
    requestAdGatedDownload({
      title: 'Copy Post',
      action: () => {
        navigator.clipboard.writeText(post);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="AI Post Generator" icon="🧠">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Topic</label>
          <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="personal branding..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-cyan-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <div className="flex gap-2">
          {(['instagram', 'twitter', 'linkedin'] as const).map(p => (
            <button key={p} onClick={() => setPlatform(p)}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold uppercase transition-all ${platform === p ? 'bg-cyan-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
              {p}
            </button>
          ))}
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Post
        </button>
        {post && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Post</div>
              <button onClick={copy} className="text-xs text-cyan-500 font-semibold">{copied ? '✓ Copied' : 'Copy'}</button>
            </div>
            <pre className={`p-4 rounded-xl border text-sm whitespace-pre-wrap font-sans ${darkMode ? 'bg-gray-700 border-gray-600 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-700'}`}>{post}</pre>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function MemeCaptionGenerator() {
  const { darkMode } = useApp();
  const [topic, setTopic] = useState('');
  const [moods, setMoods] = useState<string[]>([]);
  const [copied, setCopied] = useState('');

  const generate = () => {
    const t = topic || 'this';
    setMoods([
      `Me: “I’ll be productive.”\nAlso me: ${t} 🙃`,
      `POV: ${t} is your whole personality now 😭`,
      `When ${t} happens and you act like it’s fine 😅`,
      `${t}… and that’s enough internet for today 😂`,
      `I did ${t} so you don’t have to. You’re welcome.`,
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
    <ToolWrapper title="Meme Caption Generator" icon="😂">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Topic</label>
          <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="monday, exams, gym..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-cyan-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Captions
        </button>
        {moods.length > 0 && (
          <div className="space-y-3">
            {moods.map((c, i) => (
              <div key={i} className={`p-4 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <pre className={`text-sm whitespace-pre-wrap font-sans ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{c}</pre>
                <button onClick={() => copy(c)} className={`mt-2 px-3 py-1.5 rounded-lg text-xs font-semibold ${copied === c ? 'bg-green-500 text-white' : 'bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300'}`}>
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

export function AIScriptGenerator() {
  const { darkMode } = useApp();
  const [topic, setTopic] = useState('');
  const [format, setFormat] = useState<'short' | 'long'>('short');
  const [script, setScript] = useState('');
  const [copied, setCopied] = useState(false);

  const generate = () => {
    const t = topic || 'your topic';
    if (format === 'short') {
      setScript(`Hook: ${t} in 15 seconds.\n\nPoint 1:\nPoint 2:\nPoint 3:\n\nCTA: Follow for more.`);
      return;
    }
    setScript(
      `Hook (0:00)\n- Today we talk about ${t}.\n\n` +
        `Intro (0:10)\n- Why ${t} matters.\n\n` +
        `Main\n1) What is ${t}?\n2) Step-by-step\n3) Mistakes\n4) Example\n\n` +
        `CTA\n- Like, subscribe, comment.\n\n` +
        `Outro\n- Summary + next video tease.`,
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
    <ToolWrapper title="AI Script Generator" icon="🎬">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Topic</label>
          <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="how to learn coding..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-cyan-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <div className="flex gap-2">
          {(['short', 'long'] as const).map(f => (
            <button key={f} onClick={() => setFormat(f)}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold uppercase transition-all ${format === f ? 'bg-cyan-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
              {f}
            </button>
          ))}
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Script
        </button>
        {script && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Script</div>
              <button onClick={copy} className="text-xs text-cyan-500 font-semibold">{copied ? '✓ Copied' : 'Copy'}</button>
            </div>
            <pre className={`p-4 rounded-xl border text-sm whitespace-pre-wrap font-sans ${darkMode ? 'bg-gray-700 border-gray-600 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-700'}`}>{script}</pre>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function ContentRepurposeTool() {
  const { darkMode } = useApp();
  const [input, setInput] = useState('');
  const [outputs, setOutputs] = useState<string[]>([]);
  const [copied, setCopied] = useState('');

  const repurpose = () => {
    const text = input.trim();
    if (!text) return;
    const words = cleanWords(text);
    const kw = words.slice(0, 4).join(' ');
    setOutputs([
      `Twitter: ${kw} — here’s the key idea:\n${text.slice(0, 140)}…`,
      `LinkedIn: 3 takeaways from ${kw}:\n1)\n2)\n3)\n\nFull context:\n${text.slice(0, 240)}…`,
      `Instagram caption:\n${kw} ✨\n\n${text.slice(0, 120)}…\n\n#${words.slice(0, 3).join(' #')}`,
      `YouTube shorts script:\nHook: ${kw}\nPoint: ${text.slice(0, 80)}\nCTA: Follow/Subscribe`,
    ]);
  };

  const copy = (o: string) => {
    requestAdGatedDownload({
      title: 'Copy',
      action: () => {
        navigator.clipboard.writeText(o);
        setCopied(o);
        setTimeout(() => setCopied(''), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="Content Repurpose Tool" icon="♻️">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Your Content</label>
          <textarea value={input} onChange={e => setInput(e.target.value)} rows={6} placeholder="Paste your post/article here..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm resize-y focus:ring-2 focus:ring-cyan-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={repurpose} className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl font-semibold hover:opacity-90">
          Repurpose
        </button>
        {outputs.length > 0 && (
          <div className="space-y-3">
            {outputs.map((o, i) => (
              <div key={i} className={`p-4 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <pre className={`text-sm whitespace-pre-wrap font-sans ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{o}</pre>
                <button onClick={() => copy(o)} className={`mt-2 px-3 py-1.5 rounded-lg text-xs font-semibold ${copied === o ? 'bg-green-500 text-white' : 'bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300'}`}>
                  {copied === o ? '✓ Copied' : 'Copy'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function ContentIdeaGenerator() {
  const { darkMode } = useApp();
  const [niche, setNiche] = useState('');
  const [ideas, setIdeas] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const generate = () => {
    const n = niche.trim() || 'your niche';
    setIdeas([
      `3 mistakes in ${n}`,
      `Beginner guide to ${n}`,
      `Myth vs reality: ${n}`,
      `Day 1 vs Day 30 in ${n}`,
      `${n} tools I use daily`,
      `How I improved ${n} fast`,
      `${n} checklist`,
      `If I had to start ${n} again...`,
      `Best resources to learn ${n}`,
      `Answering common questions about ${n}`,
    ]);
  };

  const copyAll = () => {
    requestAdGatedDownload({
      title: 'Copy Ideas',
      action: () => {
        navigator.clipboard.writeText(ideas.join('\n'));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="Content Idea Generator" icon="💡">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Niche</label>
          <input value={niche} onChange={e => setNiche(e.target.value)} placeholder="fitness, finance, coding..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-cyan-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Ideas
        </button>
        {ideas.length > 0 && (
          <div className={`rounded-2xl border p-4 ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'} space-y-3`}>
            <div className="space-y-2">
              {ideas.map(i => (
                <div key={i} className={`px-3 py-2 rounded-xl text-sm ${darkMode ? 'bg-gray-800 text-gray-200' : 'bg-white text-gray-700 border border-gray-200'}`}>{i}</div>
              ))}
            </div>
            <button onClick={copyAll} className={`w-full py-2.5 rounded-xl font-semibold text-sm ${copied ? 'bg-green-500 text-white' : 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white hover:opacity-90'}`}>
              {copied ? '✓ Copied' : 'Copy All'}
            </button>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

