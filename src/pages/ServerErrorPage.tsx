import { AlertTriangle, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ServerErrorPage() {
  const { darkMode, navigateToPage } = useApp();

  return (
    <div className={`min-h-screen px-4 pt-24 pb-12 ${darkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      <div className={`mx-auto max-w-2xl rounded-3xl border p-8 text-center shadow-sm ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <h1 className="mt-5 text-3xl font-extrabold">Something went wrong</h1>
        <p className={`mt-3 text-sm leading-6 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          The page could not be completed safely. Please refresh, return to the homepage, or try the tool again in a moment.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-2 text-sm font-semibold text-white"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh page
          </button>
          <button
            type="button"
            onClick={() => navigateToPage('home')}
            className={`rounded-xl border px-4 py-2 text-sm font-semibold ${darkMode ? 'border-gray-600 text-gray-200' : 'border-gray-300 text-gray-700'}`}
          >
            Go home
          </button>
        </div>
      </div>
    </div>
  );
}
