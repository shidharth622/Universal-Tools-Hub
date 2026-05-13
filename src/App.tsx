import { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import AllToolsPage from './pages/AllToolsPage';
import BlogPage from './pages/BlogPage';
import { AboutPage, ContactPage, PrivacyPage, TermsPage, AdPolicyPage } from './pages/StaticPages';
import ToolRouter from './tools/ToolRouter';
import AdminPanel from './pages/AdminPanel';
import AdBanner from './components/AdBanner';

function StickyBottomAd() {
  const { adSenseId, darkMode } = useApp();
  if (!adSenseId || adSenseId === 'ca-pub-XXXXXXXXXXXXXXXX') return null;
  return (
    <div className={`fixed bottom-0 left-0 right-0 z-40 ${darkMode ? 'bg-gray-900' : 'bg-white'} border-t ${darkMode ? 'border-gray-800' : 'border-gray-200'} py-1`}>
      <div className="max-w-7xl mx-auto px-4">
        <AdBanner slot="9999999999" format="horizontal" label="" />
      </div>
    </div>
  );
}

function AppContent() {
  const { activePage, activeToolId, activeCategoryId, darkMode } = useApp();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activePage, activeToolId]);

  useEffect(() => {
    // Update document title based on current page
    const titles: Record<string, string> = {
      home: 'Universal Tools Hub — 100+ Free Online Tools',
      tools: 'All Tools — Universal Tools Hub',
      trending: 'Trending Tools — Universal Tools Hub',
      new: 'New Tools — Universal Tools Hub',
      blog: 'Blog — Universal Tools Hub',
      about: 'About — Universal Tools Hub',
      contact: 'Contact — Universal Tools Hub',
      privacy: 'Privacy Policy — Universal Tools Hub',
      terms: 'Terms of Service — Universal Tools Hub',
      adpolicy: 'Ad Policy — Universal Tools Hub',
      admin: 'Admin — Universal Tools Hub',
    };
    document.title = titles[activePage] || 'Universal Tools Hub';
  }, [activePage]);

  const renderPage = () => {
    if (activePage === 'tool' && activeToolId) return <ToolRouter />;
    switch (activePage) {
      case 'home': return <HomePage />;
      case 'tools': return <AllToolsPage />;
      case 'trending': return <AllToolsPage filterTrending />;
      case 'new': return <AllToolsPage filterNew />;
      case 'category': return <AllToolsPage categoryFilter={activeCategoryId} />;
      case 'blog': return <BlogPage />;
      case 'about': return <AboutPage />;
      case 'contact': return <ContactPage />;
      case 'privacy': return <PrivacyPage />;
      case 'terms': return <TermsPage />;
      case 'adpolicy': return <AdPolicyPage />;
      case 'admin': return <AdminPanel />;
      default: return <HomePage />;
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
      <Navbar />
      <main className="pb-16">
        {renderPage()}
      </main>
      <Footer />
      <StickyBottomAd />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
