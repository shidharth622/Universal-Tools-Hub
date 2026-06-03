import { useApp } from '../context/AppContext';

export default function HelpCenterPage() {
  const { darkMode, navigateToPage } = useApp();

  return (
    <div className="min-h-screen pt-24 pb-12 px-4">
      <div className={`max-w-5xl mx-auto rounded-3xl border p-8 shadow-xl ${darkMode ? 'bg-gray-900 border-gray-800 text-white' : 'bg-white border-gray-200 text-gray-900'}`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-4xl font-extrabold">Help Center</h1>
            <p className={`mt-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Find answers, tutorials, support articles, and ways to contact the team.</p>
          </div>
          <button onClick={() => navigateToPage('contact')} className="rounded-2xl bg-purple-600 px-5 py-3 text-white font-semibold">Contact support</button>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {[
            { title: 'Getting started', description: 'Learn how to use tools, manage your premium plan, and customize your experience.' },
            { title: 'Subscription help', description: 'Billing, invoices, payment issues, refunds, and premium plan details.' },
            { title: 'Technical support', description: 'Report a bug, request a feature, or ask about account and performance issues.' },
          ].map(item => (
            <div key={item.title} className={`rounded-3xl border p-6 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
              <h2 className="text-lg font-semibold mb-2">{item.title}</h2>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{item.description}</p>
            </div>
          ))}
        </div>

        <div className={`mt-10 rounded-3xl border p-6 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
          <h2 className="text-2xl font-semibold mb-4">Popular questions</h2>
          <dl className="space-y-4 text-sm">
            <div>
              <dt className="font-semibold">How do I upgrade to premium?</dt>
              <dd className={`mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Open the Premium page and follow the secure Stripe checkout flow. Your plan is then stored in your account and this browser session.</dd>
            </div>
            <div>
              <dt className="font-semibold">What happens to saved tools and favorites?</dt>
              <dd className={`mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Favorites and recent tools are stored locally in your browser, and with account sign-in, you'll get a better retention experience.</dd>
            </div>
            <div>
              <dt className="font-semibold">Can I use the service on mobile?</dt>
              <dd className={`mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Yes. The interface is responsive and adapts for mobile, tablet, and desktop.</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
