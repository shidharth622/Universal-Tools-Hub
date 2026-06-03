import { useApp } from '../context/AppContext';
import { usePublicData } from '../context/PublicDataContext';
import BrandLogo from './brand/BrandLogo';

const ADMIN_PANEL_ENABLED = ((import.meta as any).env?.VITE_ENABLE_ADMIN_PANEL as string | undefined) === 'true';

export default function Footer() {
  const { darkMode, t, navigateToPage, navigateToCategory, navigateToTool } = useApp();
  const { publicCategories } = usePublicData();

  const toolLinks = [
    { label: 'Basic Calculator', page: 'tool', toolId: 'basic-calculator' },
    { label: 'Currency Converter', page: 'tool', toolId: 'currency-converter' },
    { label: 'Password Generator', page: 'tool', toolId: 'password-generator' },
    { label: 'Word Counter', page: 'tool', toolId: 'word-counter' },
    { label: 'JSON Formatter', page: 'tool', toolId: 'json-formatter' },
    { label: 'QR Code Generator', page: 'tool', toolId: 'qr-generator' },
    { label: 'BMI Calculator', page: 'tool', toolId: 'bmi-calculator' },
    { label: 'Age Calculator', page: 'tool', toolId: 'age-calculator' },
  ];

  return (
    <footer className={`site-footer-3d ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-gray-50 border-gray-200'} border-t`}>
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="col-span-2 sm:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <BrandLogo variant="footer" theme="auto" size="sm" textClassName="max-w-[11rem]" />
            </div>
            <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'} leading-relaxed`}>
              {t('footerDesc')}
            </p>
          </div>

          {/* Popular Tools */}
          <div>
            <h4 className={`font-semibold text-sm mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Popular Tools</h4>
            <ul className="space-y-1.5">
              {toolLinks.map(link => (
                <li key={link.toolId}>
                  <button onClick={() => navigateToTool(link.toolId)}
                    className={`footer-3d-link text-xs transition-colors ${darkMode ? 'text-gray-400 hover:text-purple-400' : 'text-gray-500 hover:text-purple-600'}`}>
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className={`font-semibold text-sm mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Categories</h4>
            <ul className="space-y-1.5">
              {publicCategories.slice(0, 8).map(cat => (
                <li key={cat.id}>
                  <button onClick={() => navigateToCategory(cat.id)}
                    className={`footer-3d-link text-xs transition-colors flex items-center gap-1 ${darkMode ? 'text-gray-400 hover:text-purple-400' : 'text-gray-500 hover:text-purple-600'}`}>
                    {cat.icon} {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className={`font-semibold text-sm mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Company</h4>
            <ul className="space-y-1.5">
              {[
                { label: t('about'), page: 'about' },
                { label: t('blog'), page: 'blog' },
                { label: 'Help', page: 'help' },
                { label: t('contact'), page: 'contact' },
                { label: 'Login', page: 'login' },
                { label: 'Signup', page: 'signup' },
                ...(ADMIN_PANEL_ENABLED ? [{ label: 'Admin', page: 'admin' }] : []),
                { label: t('privacy'), page: 'privacy' },
                { label: t('terms'), page: 'terms' },
                { label: 'Refund Policy', page: 'refund' },
                { label: 'Cookie Policy', page: 'cookies' },
                { label: 'Disclaimer', page: 'disclaimer' },
                { label: t('adPolicy'), page: 'adpolicy' },
              ].map(item => (
                <li key={item.page}>
                  <button onClick={() => navigateToPage(item.page)}
                    className={`footer-3d-link text-xs transition-colors ${darkMode ? 'text-gray-400 hover:text-purple-400' : 'text-gray-500 hover:text-purple-600'}`}>
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className={`border-t pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 ${darkMode ? 'border-gray-800' : 'border-gray-200'}`}>
          <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            © 2024 Universal Tools Hub. All rights reserved. Made with ❤️ for the world.
          </p>
          <div className="flex items-center gap-4">
            {[
              { label: t('privacy'), page: 'privacy' },
              { label: t('terms'), page: 'terms' },
              { label: t('adPolicy'), page: 'adpolicy' },
            ].map(item => (
              <button key={item.page} onClick={() => navigateToPage(item.page)}
                className={`footer-3d-link text-xs ${darkMode ? 'text-gray-500 hover:text-purple-400' : 'text-gray-400 hover:text-purple-600'}`}>
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
