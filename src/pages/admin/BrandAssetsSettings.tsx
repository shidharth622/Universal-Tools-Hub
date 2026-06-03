import { Copy, FileText } from 'lucide-react';
import BrandLogo from '../../components/brand/BrandLogo';
import { brandAssets, getDocumentLogo, getFavicon, getLogo, getSocialImage, type LogoVariant } from '../../config/brandAssets';
import { useApp } from '../../context/AppContext';

const logoVariants: LogoVariant[] = [
  'main',
  'header',
  'footer',
  'sidebar',
  'admin',
  'auth',
  'dashboard',
  'loading',
  'watermark',
  'assistant-kartik',
  'assistant-krishna',
];

const extraAssets = [
  { label: 'Favicon', path: getFavicon() },
  { label: 'Apple touch icon', path: brandAssets.icons.appleTouchIcon },
  { label: 'PWA 192 icon', path: brandAssets.icons.pwa192 },
  { label: 'PWA 512 icon', path: brandAssets.icons.pwa512 },
  { label: 'Open Graph image', path: getSocialImage('og') },
  { label: 'Twitter image', path: getSocialImage('twitter') },
  { label: 'Receipt logo', path: getDocumentLogo('receiptLogo') },
  { label: 'Invoice logo', path: getDocumentLogo('invoiceLogo') },
  { label: 'PDF logo', path: getDocumentLogo('pdfLogo') },
  { label: 'Email logo', path: getDocumentLogo('emailLogo') },
];

export default function BrandAssetsSettings() {
  const { darkMode, navigateToPage } = useApp();
  const panel = darkMode ? 'border-white/10 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-950';
  const muted = darkMode ? 'text-slate-400' : 'text-slate-500';

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      window.prompt('Copy this path manually:', text);
    }
  };

  return (
    <div className={`min-h-screen px-4 pb-12 pt-24 ${darkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-950'}`}>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className={`rounded-3xl border p-6 shadow-sm ${panel}`}>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <BrandLogo variant="admin" theme="auto" size="lg" showText={false} />
              <div>
                <p className={`text-xs font-bold uppercase tracking-[0.18em] ${muted}`}>Admin-ready brand system</p>
                <h1 className="mt-1 text-3xl font-black">Brand Assets</h1>
                <p className={`mt-2 max-w-2xl text-sm ${muted}`}>
                  All website logo paths are centralized in <span className="font-semibold">src/config/brandAssets.ts</span>. This page previews the current configuration without storing uploads or secrets.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigateToPage('admin')}
                className={`rounded-xl border px-4 py-2 text-sm font-semibold ${darkMode ? 'border-white/10 hover:bg-white/10' : 'border-slate-200 hover:bg-slate-100'}`}
              >
                Back to Admin
              </button>
              <button
                type="button"
                onClick={() => copy('BRAND_ASSETS_GUIDE.md')}
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500"
              >
                <FileText className="h-4 w-4" /> Copy Guide Path
              </button>
            </div>
          </div>
        </div>

        <div className={`rounded-3xl border p-5 ${panel}`}>
          <h2 className="text-xl font-bold">Logo Variants</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {logoVariants.map(variant => {
              const path = getLogo(variant, darkMode ? 'dark' : 'light');
              return (
                <div key={variant} className={`rounded-2xl border p-4 ${darkMode ? 'border-white/10 bg-white/[0.03]' : 'border-slate-200 bg-slate-50'}`}>
                  <div className="flex items-center justify-between gap-3">
                    <BrandLogo variant={variant} theme="auto" size="md" showText={!variant.startsWith('assistant-')} />
                    <button
                      type="button"
                      onClick={() => copy(path || `${variant}: fallback text only`)}
                      className={`rounded-lg p-2 ${darkMode ? 'hover:bg-white/10' : 'hover:bg-slate-200'}`}
                      aria-label={`Copy ${variant} path`}
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                  <p className={`mt-3 break-all rounded-lg px-3 py-2 font-mono text-xs ${darkMode ? 'bg-slate-950 text-slate-300' : 'bg-white text-slate-600'}`}>
                    {path || 'No image file configured; fallback text is used.'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className={`rounded-3xl border p-5 ${panel}`}>
          <h2 className="text-xl font-bold">Icons, Social, and Documents</h2>
          <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200/20">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-sm">
                <thead className={darkMode ? 'bg-white/5' : 'bg-slate-100'}>
                  <tr>
                    <th className="p-3 text-left font-semibold">Asset</th>
                    <th className="p-3 text-left font-semibold">Path</th>
                    <th className="p-3 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {extraAssets.map(asset => (
                    <tr key={asset.label} className={darkMode ? 'border-t border-white/10' : 'border-t border-slate-200'}>
                      <td className="p-3 font-medium">{asset.label}</td>
                      <td className="p-3 font-mono text-xs">{asset.path || 'Not configured'}</td>
                      <td className="p-3 text-right">
                        <button type="button" onClick={() => copy(asset.path || '')} className="rounded-lg px-3 py-1.5 text-xs font-bold text-violet-500 hover:bg-violet-500/10">
                          Copy
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <p className={`mt-4 text-xs ${muted}`}>
            Manual editing is intentional here. Upload handling can be added later only if the admin backend/storage layer is configured.
          </p>
        </div>
      </div>
    </div>
  );
}
