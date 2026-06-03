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
    .slice(0, 6);
}

function uniq(arr: string[]) {
  return Array.from(new Set(arr));
}

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function normalizePhone(p: string) {
  const digits = p.replace(/[^\d]/g, '');
  return digits.startsWith('0') ? digits.slice(1) : digits;
}

export function WhatsAppLinkGenerator() {
  const { darkMode } = useApp();
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [link, setLink] = useState('');
  const [copied, setCopied] = useState(false);

  const generate = () => {
    const p = normalizePhone(phone);
    if (!p) return;
    const url = `https://wa.me/${p}${message.trim() ? `?text=${encodeURIComponent(message.trim())}` : ''}`;
    setLink(url);
  };

  const copy = () => {
    requestAdGatedDownload({
      title: 'Copy Link',
      action: () => {
        navigator.clipboard.writeText(link);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="WhatsApp Link Generator" icon="💬">
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={`text-xs font-medium block mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Phone (with country code)</label>
            <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="919999999999"
              className={`w-full px-3 py-2 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
          </div>
          <div>
            <label className={`text-xs font-medium block mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Message (optional)</label>
            <input value={message} onChange={e => setMessage(e.target.value)} placeholder="Hello!"
              className={`w-full px-3 py-2 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
          </div>
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-green-600 to-emerald-700 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Link
        </button>
        {link && (
          <div className={`rounded-2xl border p-4 ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'} space-y-3`}>
            <div className={`text-sm break-all ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{link}</div>
            <div className="flex gap-2">
              <button onClick={copy} className={`flex-1 py-2.5 rounded-xl font-semibold text-sm ${copied ? 'bg-green-500 text-white' : 'bg-gradient-to-r from-green-600 to-emerald-700 text-white hover:opacity-90'}`}>
                {copied ? '✓ Copied' : 'Copy'}
              </button>
              <a href={link} target="_blank" rel="noopener noreferrer" className={`flex-1 text-center py-2.5 rounded-xl font-semibold text-sm ${darkMode ? 'bg-gray-800 text-gray-200' : 'bg-white text-gray-700 border border-gray-200'}`}>
                Open
              </a>
            </div>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function WhatsAppQRGenerator() {
  const { darkMode } = useApp();
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const link = useMemo(() => {
    const p = normalizePhone(phone);
    if (!p) return '';
    return `https://wa.me/${p}${message.trim() ? `?text=${encodeURIComponent(message.trim())}` : ''}`;
  }, [message, phone]);
  const qrUrl = useMemo(() => (link ? `https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=${encodeURIComponent(link)}&bgcolor=ffffff&color=16a34a&margin=10` : ''), [link]);

  return (
    <ToolWrapper title="WhatsApp QR Generator" icon="⬛">
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={`text-xs font-medium block mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Phone (with country code)</label>
            <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="919999999999"
              className={`w-full px-3 py-2 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
          </div>
          <div>
            <label className={`text-xs font-medium block mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Message (optional)</label>
            <input value={message} onChange={e => setMessage(e.target.value)} placeholder="Hello!"
              className={`w-full px-3 py-2 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
          </div>
        </div>
        {qrUrl && (
          <div className="flex flex-col items-center gap-4">
            <div className="p-4 bg-white rounded-2xl shadow-lg">
              <img src={qrUrl} alt="QR Code" width={320} height={320} className="max-w-full" />
            </div>
            <button
              type="button"
              onClick={() => requestAdGatedUrlDownload(qrUrl, 'whatsapp-qr.png', 'Download')}
              className="px-6 py-2.5 bg-gradient-to-r from-green-600 to-emerald-700 text-white rounded-xl font-medium hover:opacity-90"
            >
              Download QR
            </button>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function WhatsAppClickToChatGenerator() {
  const { darkMode } = useApp();
  const [phone, setPhone] = useState('');
  const [link, setLink] = useState('');
  const [copied, setCopied] = useState(false);

  const generate = () => {
    const p = normalizePhone(phone);
    if (!p) return;
    setLink(`https://wa.me/${p}`);
  };

  const copy = () => {
    requestAdGatedDownload({
      title: 'Copy Link',
      action: () => {
        navigator.clipboard.writeText(link);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
    });
  };

  return (
    <ToolWrapper title="Click-to-Chat Generator" icon="🔗">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Phone (with country code)</label>
          <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="919999999999"
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-green-600 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-green-600 to-emerald-700 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Link
        </button>
        {link && (
          <div className={`rounded-2xl border p-4 ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'} space-y-3`}>
            <div className={`text-sm break-all ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{link}</div>
            <div className="flex gap-2">
              <button onClick={copy} className={`flex-1 py-2.5 rounded-xl font-semibold text-sm ${copied ? 'bg-green-500 text-white' : 'bg-gradient-to-r from-green-600 to-emerald-700 text-white hover:opacity-90'}`}>
                {copied ? '✓ Copied' : 'Copy'}
              </button>
              <a href={link} target="_blank" rel="noopener noreferrer" className={`flex-1 text-center py-2.5 rounded-xl font-semibold text-sm ${darkMode ? 'bg-gray-800 text-gray-200' : 'bg-white text-gray-700 border border-gray-200'}`}>
                Open
              </a>
            </div>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function TelegramUsernameGenerator() {
  const { darkMode } = useApp();
  const [keywords, setKeywords] = useState('');
  const [generated, setGenerated] = useState<string[]>([]);
  const [copied, setCopied] = useState('');

  const generate = () => {
    const base = cleanWords(keywords);
    const words = base.length ? base : ['telegram'];
    const suf = ['channel', 'hub', 'official', 'daily', 'updates', 'news', 'chat', 'club'];
    const out: string[] = [];
    for (let i = 0; i < 30; i++) {
      const w1 = words[randInt(0, words.length - 1)];
      const w2 = words[randInt(0, words.length - 1)];
      const s = suf[randInt(0, suf.length - 1)];
      let u = uniq([w1, Math.random() > 0.5 ? w2 : s]).join('_');
      if (Math.random() > 0.6) u = `${u}_${randInt(1, 999)}`;
      u = u.replace(/[^a-z0-9_]/g, '').slice(0, 28);
      if (u.length >= 5) out.push(u);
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
    <ToolWrapper title="Telegram Username Generator" icon="✈️">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Keywords</label>
          <input value={keywords} onChange={e => setKeywords(e.target.value)} placeholder="news, tech, crypto..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-sky-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-sky-500 to-blue-600 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Usernames
        </button>
        {generated.length > 0 && (
          <div className="space-y-2">
            {generated.map(u => (
              <div key={u} className={`flex items-center gap-3 p-3 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <span className={`flex-1 text-sm font-mono ${darkMode ? 'text-white' : 'text-gray-900'}`}>@{u}</span>
                <button onClick={() => copy(u)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${copied === u ? 'bg-green-500 text-white' : 'bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300'}`}>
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

export function TelegramBioGenerator() {
  const { darkMode } = useApp();
  const [niche, setNiche] = useState('');
  const [bios, setBios] = useState<string[]>([]);
  const [copied, setCopied] = useState('');

  const generate = () => {
    const n = niche || 'updates';
    setBios([
      `Daily ${n} | join the channel ✨`,
      `Sharing ${n} tips & resources.`,
      `Fast ${n} updates | no spam.`,
      `Community for ${n}.`,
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
    <ToolWrapper title="Telegram Bio Generator" icon="📝">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Topic</label>
          <input value={niche} onChange={e => setNiche(e.target.value)} placeholder="news, crypto, tech..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-sky-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        <button onClick={generate} className="w-full py-3 bg-gradient-to-r from-sky-500 to-blue-600 text-white rounded-xl font-semibold hover:opacity-90">
          Generate Bios
        </button>
        {bios.length > 0 && (
          <div className="space-y-2">
            {bios.map(b => (
              <div key={b} className={`flex items-center gap-3 p-3 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <span className={`flex-1 text-sm ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{b}</span>
                <button onClick={() => copy(b)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${copied === b ? 'bg-green-500 text-white' : 'bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300'}`}>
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

