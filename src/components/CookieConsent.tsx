import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { ADSENSE_CONSENT_EVENT, ADSENSE_CONSENT_KEY } from '../utils/adsense';

export default function CookieConsent() {
  const { darkMode } = useApp();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(ADSENSE_CONSENT_KEY);
    if (stored !== 'accepted') setVisible(true);
  }, []);

  const accept = () => {
    localStorage.setItem(ADSENSE_CONSENT_KEY, 'accepted');
    window.dispatchEvent(new Event(ADSENSE_CONSENT_EVENT));
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className={`fixed bottom-0 left-0 right-0 z-50 border-t ${darkMode ? 'bg-gray-900 border-gray-800 text-white' : 'bg-white border-gray-200 text-gray-900'}`}>
      <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="text-sm leading-6">
          <strong>We use cookies and local storage</strong> to personalize your experience, improve performance, analyze usage, and support ads for free users. By continuing, you accept our Cookie Policy.
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={accept} className="rounded-2xl bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-500">
            Accept cookies
          </button>
          <a href="/cookies" className="rounded-2xl border px-4 py-2 text-sm font-semibold text-purple-600 hover:bg-purple-50 dark:hover:bg-gray-800">
            Manage preferences
          </a>
        </div>
      </div>
    </div>
  );
}
