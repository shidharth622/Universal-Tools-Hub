import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ModernToolWrapper as ToolWrapper } from '../components/tools/ModernToolWrapper';
import { requestAdGatedDownload } from '../utils/download';


export function TwitterTweetGenerator() {
  const { darkMode } = useApp();
  const [topic, setTopic] = useState('');
  const [tweets, setTweets] = useState<string[]>([]);
  const [copied, setCopied] = useState('');

  const generate = () => {
    const t = topic || 'this';
    setTweets([
      `Hot take: ${t} is simpler than people think.`,
      `If you’re struggling with ${t}, start here:`,
      `3 lessons I learned about ${t}:`,
      `Unpopular opinion about ${t}:`,
      `What nobody tells you about ${t}:`,
    ]);
  };

  const copy = (v: string) => {
    requestAdGatedDownload({
      title: 'Copy Tweet',
      action: () => {
        navigator.clipboard.writeText(v);
        setCopied(v);
        setTimeout(() => setCopied(''), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="Tweet Generator" icon="🐦">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Topic</label>
          <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="startups, fitness, AI..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-slate-600 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-slate-700 to-gray-900 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Tweets
        </button>
        {tweets.length > 0 && (
          <div className="space-y-2">
            {tweets.map(t => (
              <div key={t} className={`flex items-center gap-3 p-3 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <span className={`flex-1 text-sm ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{t}</span>
                <button onClick={() => copy(t)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${copied === t ? 'bg-green-500 text-white' : 'bg-slate-100 dark:bg-slate-900/30 text-slate-700 dark:text-slate-300'}`}>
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

export function TwitterViralTweetGenerator() {
  const { darkMode } = useApp();
  const [topic, setTopic] = useState('');
  const [tweets, setTweets] = useState<string[]>([]);
  const [copied, setCopied] = useState('');

  const generate = () => {
    const t = topic || 'this';
    setTweets([
      `I spent 100 hours learning ${t}. Here are 7 things that work:`,
      `Most people get ${t} wrong. Do this instead:`,
      `If you’re serious about ${t}, read this:`,
      `The simplest framework for ${t}:`,
      `I wish I knew this about ${t} earlier:`,
    ]);
  };

  const copy = (v: string) => {
    requestAdGatedDownload({
      title: 'Copy Tweet',
      action: () => {
        navigator.clipboard.writeText(v);
        setCopied(v);
        setTimeout(() => setCopied(''), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="Viral Tweet Generator" icon="🔥">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Topic</label>
          <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="productivity, money, coding..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-slate-600 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-slate-700 to-gray-900 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Viral Tweets
        </button>
        {tweets.length > 0 && (
          <div className="space-y-2">
            {tweets.map(t => (
              <div key={t} className={`flex items-center gap-3 p-3 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <span className={`flex-1 text-sm ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{t}</span>
                <button onClick={() => copy(t)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${copied === t ? 'bg-green-500 text-white' : 'bg-slate-100 dark:bg-slate-900/30 text-slate-700 dark:text-slate-300'}`}>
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

export function TwitterThreadGenerator() {
  const { darkMode } = useApp();
  const [topic, setTopic] = useState('');
  const [thread, setThread] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const generate = () => {
    const t = topic || 'this';
    setThread([
      `1/ Here’s what I learned about ${t}:`,
      `2/ The biggest mistake people make:`,
      `3/ The simple framework I use:`,
      `4/ Example / case study:`,
      `5/ Action steps you can take today:`,
      `6/ Final thought + question for you:`,
    ]);
  };

  const copyAll = () => {
    requestAdGatedDownload({
      title: 'Copy Thread',
      action: () => {
        navigator.clipboard.writeText(thread.join('\n\n'));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="Thread Generator" icon="🧵">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Topic</label>
          <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="personal branding..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-slate-600 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-slate-700 to-gray-900 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Thread
        </button>
        {thread.length > 0 && (
          <div className={`rounded-2xl border p-4 ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'} space-y-3`}>
            <pre className={`text-sm whitespace-pre-wrap font-sans ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{thread.join('\n\n')}</pre>
            <button onClick={copyAll} className={`w-full py-2.5 rounded-xl font-semibold text-sm ${copied ? 'bg-green-500 text-white' : 'bg-gradient-to-r from-slate-700 to-gray-900 text-white hover:opacity-90'}`}>
              {copied ? '✓ Copied' : 'Copy Thread'}
            </button>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function TwitterBioGenerator() {
  const { darkMode } = useApp();
  const [niche, setNiche] = useState('');
  const [bios, setBios] = useState<string[]>([]);
  const [copied, setCopied] = useState('');

  const generate = () => {
    const n = niche || 'building';
    setBios([
      `${n} | sharing what I learn | tweets daily`,
      `Helping people with ${n} | DM open`,
      `${n} + mindset | growth | community`,
      `Learning ${n} in public | follow along`,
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
    <ToolWrapper title="Bio Generator" icon="📝">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Niche</label>
          <input value={niche} onChange={e => setNiche(e.target.value)} placeholder="AI, fitness, business..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-slate-600 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-slate-700 to-gray-900 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Bios
        </button>
        {bios.length > 0 && (
          <div className="space-y-2">
            {bios.map(b => (
              <div key={b} className={`flex items-center gap-3 p-3 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <span className={`flex-1 text-sm ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{b}</span>
                <button onClick={() => copy(b)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${copied === b ? 'bg-green-500 text-white' : 'bg-slate-100 dark:bg-slate-900/30 text-slate-700 dark:text-slate-300'}`}>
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

