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
    .slice(0, 4);
}

export function LinkedInHeadlineGenerator() {
  const { darkMode } = useApp();
  const [role, setRole] = useState('');
  const [skills, setSkills] = useState('');
  const [headlines, setHeadlines] = useState<string[]>([]);
  const [copied, setCopied] = useState('');

  const generate = () => {
    const r = role || 'Professional';
    const s = cleanWords(skills).join(' • ') || 'Growth • Strategy';
    setHeadlines([
      `${r} | ${s} | Helping teams deliver results`,
      `${r} | ${s} | Open to opportunities`,
      `${r} | ${s} | Building impactful products`,
      `${r} | ${s} | Turning ideas into outcomes`,
    ]);
  };

  const copy = (h: string) => {
    requestAdGatedDownload({
      title: 'Copy Headline',
      action: () => {
        navigator.clipboard.writeText(h);
        setCopied(h);
        setTimeout(() => setCopied(''), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="Headline Generator" icon="💼">
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={`text-xs font-medium block mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Role</label>
            <input value={role} onChange={e => setRole(e.target.value)} placeholder="Product Manager"
              className={`w-full px-3 py-2 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
          </div>
          <div>
            <label className={`text-xs font-medium block mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Top Skills</label>
            <input value={skills} onChange={e => setSkills(e.target.value)} placeholder="analytics leadership strategy"
              className={`w-full px-3 py-2 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
          </div>
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-sky-600 to-blue-800 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Headlines
        </button>
        {headlines.length > 0 && (
          <div className="space-y-2">
            {headlines.map(h => (
              <div key={h} className={`flex items-center gap-3 p-3 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <span className={`flex-1 text-sm ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{h}</span>
                <button onClick={() => copy(h)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${copied === h ? 'bg-green-500 text-white' : 'bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300'}`}>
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

export function LinkedInProfileOptimizer() {
  const { darkMode } = useApp();
  const [role, setRole] = useState('');
  const checklist = useMemo(() => {
    const r = role || 'your role';
    return [
      `Headline: "${r} | Outcome + niche + keywords"`,
      'About section: 3 short paragraphs (who you are, what you do, proof)',
      'Feature section: 2–3 best projects/links',
      'Experience: add measurable results (numbers)',
      'Skills: 20+ relevant skills, pin top 3',
      'Banner: clear value proposition + CTA',
      'Profile photo: high-quality, simple background',
    ];
  }, [role]);

  return (
    <ToolWrapper title="Profile Optimizer" icon="✅">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Your Role</label>
          <input value={role} onChange={e => setRole(e.target.value)} placeholder="Data Analyst, Designer..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-sky-600 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <div className={`rounded-2xl border p-4 ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
          <div className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Checklist</div>
          <ul className={`mt-2 text-sm list-disc pl-5 space-y-1 ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
            {checklist.map(i => <li key={i}>{i}</li>)}
          </ul>
        </div>
      </div>
    </ToolWrapper>
  );
}

export function LinkedInPostGenerator() {
  const { darkMode } = useApp();
  const [topic, setTopic] = useState('');
  const [format, setFormat] = useState<'story' | 'tips' | 'opinion'>('tips');
  const [post, setPost] = useState('');
  const [copied, setCopied] = useState(false);

  const generate = () => {
    const t = topic || 'this';
    const templates: Record<string, string> = {
      tips: `3 things I learned about ${t}:\n\n1) \n2) \n3) \n\nIf you want a checklist, comment "${t}".`,
      story: `I struggled with ${t} for a long time.\n\nHere’s what changed:\n- \n- \n- \n\nWhat worked for you?`,
      opinion: `Unpopular opinion: ${t} is overrated unless you do this.\n\nReason:\n\nAction:\n\nAgree or disagree?`,
    };
    setPost(templates[format]);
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
    <ToolWrapper title="Post Generator" icon="📝">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Topic</label>
          <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="leadership, hiring..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-sky-600 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <div className="flex gap-2">
          {(['tips', 'story', 'opinion'] as const).map(f => (
            <button key={f} onClick={() => setFormat(f)}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold uppercase transition-all ${format === f ? 'bg-sky-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
              {f}
            </button>
          ))}
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-sky-600 to-blue-800 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Post
        </button>
        {post && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Post</div>
              <button onClick={copy} className="text-xs text-sky-500 font-semibold">{copied ? '✓ Copied' : 'Copy'}</button>
            </div>
            <pre className={`p-4 rounded-xl border text-sm whitespace-pre-wrap font-sans ${darkMode ? 'bg-gray-700 border-gray-600 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-700'}`}>{post}</pre>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

