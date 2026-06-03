import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import AdBanner from './AdBanner';

type DownloadGateModalProps = {
  open: boolean;
  title?: string;
  seconds?: number;
  onClose: () => void;
  onContinue: () => void;
};

export default function DownloadGateModal({ open, title, seconds = 5, onClose, onContinue }: DownloadGateModalProps) {
  const { darkMode } = useApp();
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    if (!open) return;
    setLeft(seconds);
    const t = window.setInterval(() => {
      setLeft(v => (v <= 1 ? 0 : v - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [open, seconds]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className={`relative w-full max-w-lg rounded-2xl border shadow-2xl ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'}`}>
        <div className="p-5 sm:p-6 space-y-4">
          <div className="space-y-1">
            <div className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{title || 'Download'}</div>
            <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              Continue karne se pehle thodi der ads dekhna zaroori hai.
            </div>
          </div>

          <AdBanner slot="3333333333" format="rectangle" label="" className="w-full" />

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 rounded-xl text-sm font-medium ${darkMode ? 'bg-gray-800 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onContinue}
              disabled={left > 0}
              className={`px-5 py-2 rounded-xl text-sm font-semibold text-white transition-all ${left > 0 ? 'bg-gray-500 cursor-not-allowed' : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:opacity-90'}`}
            >
              {left > 0 ? `Wait ${left}s` : 'Continue'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
