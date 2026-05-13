import { useState } from 'react';
import { useApp } from '../context/AppContext';

function ToolWrapper({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  const { darkMode } = useApp();
  return (
    <div className={`rounded-2xl border p-6 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} shadow-sm`}>
      <h2 className={`text-xl font-bold mb-6 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
        <span className="text-2xl">{icon}</span> {title}
      </h2>
      {children}
    </div>
  );
}

function InputField({ label, value, onChange, type = 'text', placeholder = '', textarea = false, rows = 3 }: any) {
  const { darkMode } = useApp();
  const cls = `w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`;
  return (
    <div className="space-y-1">
      <label className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{label}</label>
      {textarea
        ? <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={rows} className={cls} />
        : <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className={cls} />
      }
    </div>
  );
}

export function MetaTagGenerator() {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [keywords, setKeywords] = useState('');
  const [author, setAuthor] = useState('');
  const [canonical, setCanonical] = useState('');
  const [ogType, setOgType] = useState('website');
  const [twitter, setTwitter] = useState('');
  const [copied, setCopied] = useState(false);
  const { darkMode } = useApp();

  const titleLen = title.length;
  const descLen = desc.length;

  const output = `<!-- Primary Meta Tags -->
<title>${title}</title>
<meta name="title" content="${title}">
<meta name="description" content="${desc}">
<meta name="keywords" content="${keywords}">
${author ? `<meta name="author" content="${author}">` : ''}
${canonical ? `<link rel="canonical" href="${canonical}">` : ''}

<!-- Open Graph / Facebook -->
<meta property="og:type" content="${ogType}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
${canonical ? `<meta property="og:url" content="${canonical}">` : ''}

<!-- Twitter -->
<meta property="twitter:card" content="summary_large_image">
<meta property="twitter:title" content="${title}">
<meta property="twitter:description" content="${desc}">
${twitter ? `<meta property="twitter:site" content="@${twitter.replace('@', '')}">` : ''}`;

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <ToolWrapper title="Meta Tag Generator" icon="🏷️">
      <div className="space-y-4">
        <div>
          <InputField label={`Page Title (${titleLen}/60)`} value={title} onChange={setTitle} placeholder="My Awesome Website" />
          <div className="mt-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all ${titleLen > 60 ? 'bg-red-500' : titleLen > 50 ? 'bg-yellow-500' : 'bg-green-500'}`} style={{ width: `${Math.min(100, (titleLen / 60) * 100)}%` }} />
          </div>
        </div>
        <div>
          <InputField label={`Meta Description (${descLen}/160)`} value={desc} onChange={setDesc} placeholder="A brief description of your page..." textarea rows={3} />
          <div className="mt-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all ${descLen > 160 ? 'bg-red-500' : descLen > 140 ? 'bg-yellow-500' : 'bg-green-500'}`} style={{ width: `${Math.min(100, (descLen / 160) * 100)}%` }} />
          </div>
        </div>
        <InputField label="Keywords (comma separated)" value={keywords} onChange={setKeywords} placeholder="seo, tools, website" />
        <div className="grid grid-cols-2 gap-3">
          <InputField label="Author" value={author} onChange={setAuthor} placeholder="John Doe" />
          <InputField label="Twitter Handle" value={twitter} onChange={setTwitter} placeholder="@yourhandle" />
        </div>
        <InputField label="Canonical URL" value={canonical} onChange={setCanonical} placeholder="https://yoursite.com/page" />

        {/* Google Preview */}
        {(title || desc) && (
          <div className={`rounded-xl p-4 ${darkMode ? 'bg-gray-900' : 'bg-white border border-gray-200'}`}>
            <div className="text-xs text-gray-400 mb-2">Google Search Preview</div>
            <div className="text-blue-500 text-sm truncate hover:underline cursor-pointer">{canonical || 'https://yoursite.com'}</div>
            <div className="text-purple-600 dark:text-blue-400 font-medium truncate">{title || 'Page Title'}</div>
            <div className="text-xs text-gray-500 mt-1 line-clamp-2">{desc || 'Meta description will appear here...'}</div>
          </div>
        )}

        {title && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Generated Meta Tags</label>
              <button onClick={copy} className={`text-sm px-3 py-1.5 rounded-lg transition-all ${copied ? 'bg-green-500 text-white' : 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'}`}>
                {copied ? '✓ Copied!' : '📋 Copy All'}
              </button>
            </div>
            <pre className={`text-xs p-4 rounded-xl overflow-x-auto font-mono ${darkMode ? 'bg-gray-900 text-green-400' : 'bg-gray-900 text-green-400'}`}>
              {output}
            </pre>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function KeywordDensity() {
  const [text, setText] = useState('');
  const { darkMode } = useApp();

  const analyze = () => {
    const words = text.toLowerCase().replace(/[^a-z\s]/g, '').split(/\s+/).filter(w => w.length > 2);
    const stopWords = new Set(['the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had', 'her', 'was', 'one', 'our', 'out', 'day', 'get', 'has', 'him', 'his', 'how', 'man', 'new', 'now', 'old', 'see', 'two', 'way', 'who', 'boy', 'did', 'its', 'let', 'put', 'say', 'she', 'too', 'use', 'that', 'this', 'with', 'have', 'from', 'they', 'will', 'been', 'when', 'your', 'said', 'each', 'which', 'their', 'time', 'more', 'very', 'just', 'also', 'than', 'then', 'these', 'some', 'would', 'make', 'like', 'into', 'about', 'there']);
    const freq: Record<string, number> = {};
    words.forEach(w => { if (!stopWords.has(w)) freq[w] = (freq[w] || 0) + 1; });
    return Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 20).map(([word, count]) => ({
      word, count, density: ((count / words.length) * 100).toFixed(2)
    }));
  };

  const keywords = text.trim() ? analyze() : [];

  return (
    <ToolWrapper title="Keyword Density Checker" icon="🔍">
      <div className="space-y-4">
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Paste your content</label>
          <textarea value={text} onChange={e => setText(e.target.value)} rows={8} placeholder="Paste your article or web page content here..."
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm resize-y focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        </div>
        {keywords.length > 0 && (
          <div>
            <div className={`flex items-center justify-between mb-3 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              <span>{text.split(/\s+/).filter(w => w).length} words total</span>
              <span>Top {keywords.length} keywords (stop words excluded)</span>
            </div>
            <div className="space-y-2">
              {keywords.map(({ word, count, density }, i) => (
                <div key={word} className={`flex items-center gap-3 p-2 rounded-xl ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <span className={`text-xs w-5 text-center ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{i + 1}</span>
                  <span className={`flex-1 font-medium text-sm ${darkMode ? 'text-white' : 'text-gray-800'}`}>{word}</span>
                  <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{count}×</span>
                  <div className="w-24 bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                    <div className="bg-purple-500 h-2 rounded-full" style={{ width: `${Math.min(100, parseFloat(density) * 20)}%` }} />
                  </div>
                  <span className="text-xs text-purple-500 w-10 text-right">{density}%</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}

export function SitemapGenerator() {
  const [domain, setDomain] = useState('');
  const [pages, setPages] = useState('about\ncontact\nblog\nservices\nfaq');
  const [changefreq, setChangefreq] = useState('weekly');
  const [priority, setPriority] = useState('0.8');
  const [copied, setCopied] = useState(false);
  const { darkMode } = useApp();

  const sitemap = domain ? `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${domain.replace(/\/$/, '')}/</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
  </url>
${pages.split('\n').filter(p => p.trim()).map(p => `  <url>
    <loc>${domain.replace(/\/$/, '')}/${p.trim().replace(/^\//, '')}/</loc>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
  </url>`).join('\n')}
</urlset>` : '';

  const copy = () => { navigator.clipboard.writeText(sitemap); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  const download = () => {
    const blob = new Blob([sitemap], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'sitemap.xml'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolWrapper title="Sitemap Generator" icon="🗺️">
      <div className="space-y-4">
        <InputField label="Domain URL" value={domain} onChange={setDomain} placeholder="https://yourwebsite.com" />
        <div>
          <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Pages (one per line)</label>
          <textarea value={pages} onChange={e => setPages(e.target.value)} rows={6} placeholder={"about\ncontact\nblog"}
            className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Change Frequency</label>
            <select value={changefreq} onChange={e => setChangefreq(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`}>
              {['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly'].map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Priority</label>
            <select value={priority} onChange={e => setPriority(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`}>
              {['1.0', '0.9', '0.8', '0.7', '0.6', '0.5'].map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>
        {sitemap && (
          <>
            <div className="flex gap-2">
              <button onClick={copy} className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${copied ? 'bg-green-500 text-white' : 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 hover:bg-purple-200'}`}>
                {copied ? '✓ Copied!' : '📋 Copy XML'}
              </button>
              <button onClick={download} className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-90">
                ⬇️ Download sitemap.xml
              </button>
            </div>
            <pre className="text-xs p-4 rounded-xl bg-gray-900 text-green-400 font-mono overflow-x-auto max-h-64 overflow-y-auto">{sitemap}</pre>
          </>
        )}
      </div>
    </ToolWrapper>
  );
}

export function RobotsTxtGenerator() {
  const [userAgent, setUserAgent] = useState('*');
  const [allow, setAllow] = useState('/');
  const [disallow, setDisallow] = useState('/admin/\n/private/\n/wp-admin/');
  const [sitemap, setSitemap] = useState('');
  const [crawlDelay, setCrawlDelay] = useState('');
  const [copied, setCopied] = useState(false);

  const output = `User-agent: ${userAgent}
${allow.split('\n').filter(p => p.trim()).map(p => `Allow: ${p.trim()}`).join('\n')}
${disallow.split('\n').filter(p => p.trim()).map(p => `Disallow: ${p.trim()}`).join('\n')}
${crawlDelay ? `Crawl-delay: ${crawlDelay}` : ''}
${sitemap ? `\nSitemap: ${sitemap}` : ''}`.trim();

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  const download = () => {
    const blob = new Blob([output], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'robots.txt'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolWrapper title="Robots.txt Generator" icon="🤖">
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium block mb-1 text-gray-700 dark:text-gray-300">User-agent</label>
          <input value={userAgent} onChange={e => setUserAgent(e.target.value)} placeholder="*"
            className="w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white" />
        </div>
        <div>
          <label className="text-sm font-medium block mb-1 text-gray-700 dark:text-gray-300">Allow (one per line)</label>
          <textarea value={allow} onChange={e => setAllow(e.target.value)} rows={3}
            className="w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white" />
        </div>
        <div>
          <label className="text-sm font-medium block mb-1 text-gray-700 dark:text-gray-300">Disallow (one per line)</label>
          <textarea value={disallow} onChange={e => setDisallow(e.target.value)} rows={4}
            className="w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium block mb-1 text-gray-700 dark:text-gray-300">Crawl Delay (optional)</label>
            <input value={crawlDelay} onChange={e => setCrawlDelay(e.target.value)} placeholder="10"
              className="w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white" />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1 text-gray-700 dark:text-gray-300">Sitemap URL (optional)</label>
            <input value={sitemap} onChange={e => setSitemap(e.target.value)} placeholder="https://site.com/sitemap.xml"
              className="w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white" />
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={copy} className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${copied ? 'bg-green-500 text-white' : 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 hover:bg-purple-200'}`}>
            {copied ? '✓ Copied!' : '📋 Copy'}
          </button>
          <button onClick={download} className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-90">
            ⬇️ Download robots.txt
          </button>
        </div>
        <pre className="text-xs p-4 rounded-xl bg-gray-900 text-green-400 font-mono">{output}</pre>
      </div>
    </ToolWrapper>
  );
}

export function OpenGraphGenerator() {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [url, setUrl] = useState('');
  const [image, setImage] = useState('');
  const [type, setType] = useState('website');
  const [siteName, setSiteName] = useState('');
  const [copied, setCopied] = useState(false);
  const { darkMode } = useApp();

  const output = `<!-- Open Graph Meta Tags -->
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="${type}">
${url ? `<meta property="og:url" content="${url}">` : ''}
${image ? `<meta property="og:image" content="${image}">` : ''}
${siteName ? `<meta property="og:site_name" content="${siteName}">` : ''}

<!-- Twitter Card -->
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}">
${image ? `<meta name="twitter:image" content="${image}">` : ''}`;

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <ToolWrapper title="Open Graph Generator" icon="📊">
      <div className="space-y-4">
        <div className="space-y-3">
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Title</label>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Page Title"
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
          </div>
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Description</label>
            <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={3} placeholder="Page description for social sharing..."
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>URL</label>
              <input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://yoursite.com/page"
                className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
            </div>
            <div>
              <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Type</label>
              <select value={type} onChange={e => setType(e.target.value)}
                className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`}>
                {['website', 'article', 'product', 'video', 'music', 'book'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Image URL</label>
            <input value={image} onChange={e => setImage(e.target.value)} placeholder="https://yoursite.com/image.jpg"
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
          </div>
          <div>
            <label className={`text-sm font-medium block mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Site Name</label>
            <input value={siteName} onChange={e => setSiteName(e.target.value)} placeholder="My Website"
              className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
          </div>
        </div>
        {title && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Generated Tags</label>
              <button onClick={copy} className={`text-sm px-3 py-1.5 rounded-lg transition-all ${copied ? 'bg-green-500 text-white' : 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'}`}>
                {copied ? '✓ Copied!' : '📋 Copy All'}
              </button>
            </div>
            <pre className="text-xs p-4 rounded-xl bg-gray-900 text-green-400 font-mono overflow-x-auto">{output}</pre>
          </div>
        )}
      </div>
    </ToolWrapper>
  );
}
