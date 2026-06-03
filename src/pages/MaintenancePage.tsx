import { useApp } from '../context/AppContext';

export default function MaintenancePage() {
  const { darkMode, navigateToPage } = useApp();

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 flex items-center justify-center">
      <div className={`w-full max-w-2xl rounded-3xl border p-10 text-center ${darkMode ? 'bg-gray-900 border-gray-800 text-white' : 'bg-white border-gray-200 text-gray-900'}`}>
        <h1 className="text-5xl font-extrabold mb-4">We'll be back soon</h1>
        <p className={`text-lg mb-6 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>We are performing scheduled maintenance to improve your experience. Check back shortly.</p>
        <button onClick={() => navigateToPage('home')} className="rounded-2xl bg-purple-600 px-5 py-3 text-white font-semibold">Return home</button>
      </div>
    </div>
  );
}
