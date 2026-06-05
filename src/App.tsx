import { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PublicDataProvider } from './context/PublicDataContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import AllToolsPage from './pages/AllToolsPage';
import BlogPage from './pages/BlogPage';
import SearchResultsPage from './pages/SearchResultsPage';
import { AboutPage, ContactPage, PrivacyPage, TermsPage, AdPolicyPage, RefundPage, CookiePage, DisclaimerPage } from './pages/StaticPages';
import PremiumPage from './pages/PremiumPage';
import BankingPaymentCategoryPage from './pages/BankingPaymentCategoryPage';
import ImageGenerationCategoryPage from './pages/ImageGenerationCategoryPage';
import VideoGenerationCategoryPage from './pages/VideoGenerationCategoryPage';
import ProgrammaticSeoPage from './pages/ProgrammaticSeoPage';
import HelpCenterPage from './pages/HelpCenterPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import NotFoundPage from './pages/NotFoundPage';
import MaintenancePage from './pages/MaintenancePage';
import ServerErrorPage from './pages/ServerErrorPage';
import ToolRouter from './tools/ToolRouter';
import AIAssistantPage from './pages/AIAssistant';
import AdminAIAssistantSettings from './pages/admin/AIAssistantSettings';
import GlobalSettingsPage from './pages/admin/GlobalSettings';
import BrandAssetsSettings from './pages/admin/BrandAssetsSettings';
import {
  AdminCategoriesPage,
  AdminAIImageStudioPage,
  AdminAIVideoStudioPage,
  AdminApiHealthCenterPage,
  AdminAdsensePage,
  AdminDashboardPage,
  AdminFirestoreDataMonitorPage,
  AdminGenericPage,
  AdminManualTasksPage,
  AdminOwnerSetupChecklistPage,
  AdminPaymentsDashboardPage,
  AdminSecurityCenterPage,
  AdminStorageMonitorPage,
  AdminSystemHealthPage,
  AdminToolsPage,
  AdminUsersPage,
} from './pages/admin/AdminConsole';
import AdBanner from './components/AdBanner';
import DownloadGateModal from './components/DownloadGateModal';
import CookieConsent from './components/CookieConsent';
import SEOManager from './seo/SEOManager';
import { trackPageView } from './utils/analytics';
import LanguageTranslator from './components/LanguageTranslator';
import Global3DEffects from './components/Global3DEffects';
import AIAssistantWidget from './components/assistant/AIAssistantWidget';
import GlobalRobotAssistant from './components/assistant/GlobalRobotAssistant';
import BrandLogo from './components/brand/BrandLogo';
import ProtectedRoute from './components/auth/ProtectedRoute';

const ADMIN_PANEL_ENABLED = ((import.meta as any).env?.VITE_ENABLE_ADMIN_PANEL as string | undefined) === 'true';
const MAINTENANCE_MODE = ((import.meta as any).env?.VITE_MAINTENANCE_MODE as string | undefined) === 'true';
const REQUIRE_EMAIL_VERIFICATION = (((import.meta as any).env?.VITE_REQUIRE_EMAIL_VERIFICATION as string | undefined) || 'true') !== 'false';

function SiteHeaderAd() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-3">
      <AdBanner placement="header" format="horizontal" className="w-full" />
    </div>
  );
}

function SiteFooterAd() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-4">
      <AdBanner placement="footer" format="horizontal" className="w-full" />
    </div>
  );
}

function AppContent() {
  const { activePage, activeToolId, activeCategoryId, darkMode, downloadGateOpen, downloadGateTitle, closeDownloadGate, confirmDownloadGate } = useApp();
  const { user, loading, isAdmin, isSuperAdmin } = useAuth();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    trackPageView(window.location.pathname + window.location.search, document.title);
  }, [activePage, activeToolId]);

  useEffect(() => {
    // Update document title based on current page
    const titles: Record<string, string> = {
      home: 'Universal Tools Hub — 100+ Free Online Tools',
      tools: 'All Tools — Universal Tools Hub',
      trending: 'Trending Tools — Universal Tools Hub',
      new: 'New Tools — Universal Tools Hub',
      blog: 'Blog — Universal Tools Hub',
      premium: 'Premium — Universal Tools Hub',
      about: 'About — Universal Tools Hub',
      contact: 'Contact — Universal Tools Hub',
      privacy: 'Privacy Policy — Universal Tools Hub',
      terms: 'Terms of Service — Universal Tools Hub',
      adpolicy: 'Ad Policy — Universal Tools Hub',
      admin: 'Admin — Universal Tools Hub',
    };
    void titles;
  }, [activePage]);

  const renderPage = () => {
    if (MAINTENANCE_MODE && !isSuperAdmin) return <MaintenancePage />;
    if (loading) return (
      <div className={`min-h-screen pt-24 pb-12 px-4 flex items-center justify-center ${darkMode ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
        <div className="flex flex-col items-center gap-4 rounded-3xl border p-8 shadow-xl">
          <BrandLogo variant="loading" theme="auto" size="lg" />
          <span>Loading your experience...</span>
        </div>
      </div>
    );
    if (activePage === 'tool' && activeToolId) return <ToolRouter />;
    if (['login', 'signup', 'forgot-password'].includes(activePage) && user) return <ProtectedRoute guestOnly><DashboardPage /></ProtectedRoute>;
    switch (activePage) {
      case 'home': return <HomePage />;
      case 'tools': return <AllToolsPage />;
      case 'trending': return <AllToolsPage filterTrending />;
      case 'new': return <AllToolsPage filterNew />;
      case 'category':
        if (activeCategoryId === 'banking-payment-tools') return <BankingPaymentCategoryPage />;
        if (activeCategoryId === 'video-generation-editing-tools') return <VideoGenerationCategoryPage />;
        if (activeCategoryId === 'image-generation-tools') return <ImageGenerationCategoryPage />;
        return <AllToolsPage categoryFilter={activeCategoryId} />;
      case 'search': return <SearchResultsPage />;
      case 'blog': return <BlogPage />;
      case 'premium': return <PremiumPage />;
      case 'dashboard': return <ProtectedRoute requireEmailVerified={REQUIRE_EMAIL_VERIFICATION}><DashboardPage /></ProtectedRoute>;
      case 'profile': return <ProtectedRoute><ProfilePage /></ProtectedRoute>;
      case 'settings': return <ProtectedRoute requireEmailVerified={REQUIRE_EMAIL_VERIFICATION}><SettingsPage /></ProtectedRoute>;
      case 'help': return <HelpCenterPage />;
      case 'ai-assistant': return <AIAssistantPage />;
      case 'login': return <LoginPage />;
      case 'signup': return <SignupPage />;
      case 'forgot-password': return <ForgotPasswordPage />;
      case 'verify-email': return <ProtectedRoute><VerifyEmailPage /></ProtectedRoute>;
      case 'seo': return <ProgrammaticSeoPage />;
      case 'about': return <AboutPage />;
      case 'contact': return <ContactPage />;
      case 'privacy': return <PrivacyPage />;
      case 'terms': return <TermsPage />;
      case 'adpolicy': return <AdPolicyPage />;
      case 'refund': return <RefundPage />;
      case 'cookies': return <CookiePage />;
      case 'disclaimer': return <DisclaimerPage />;
      case 'admin':
      case 'admin-dashboard':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminDashboardPage /></ProtectedRoute> : <HomePage />;
      case 'admin-users':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminUsersPage /></ProtectedRoute> : <HomePage />;
      case 'admin-admins':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminUsersPage adminsOnly /></ProtectedRoute> : <HomePage />;
      case 'admin-tools':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminToolsPage /></ProtectedRoute> : <HomePage />;
      case 'admin-categories':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminCategoriesPage /></ProtectedRoute> : <HomePage />;
      case 'admin-ai-tools':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminToolsPage aiOnly /></ProtectedRoute> : <HomePage />;
      case 'admin-ai-image-studio':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminAIImageStudioPage /></ProtectedRoute> : <HomePage />;
      case 'admin-ai-video-studio':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminAIVideoStudioPage /></ProtectedRoute> : <HomePage />;
      case 'admin-ai-assistant':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminAIAssistantSettings /></ProtectedRoute> : <HomePage />;
      case 'admin-ai-usage-cost':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminGenericPage page="aiUsage" /></ProtectedRoute> : <HomePage />;
      case 'admin-ads':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminAdsensePage /></ProtectedRoute> : <HomePage />;
      case 'admin-plans':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminGenericPage page="plans" /></ProtectedRoute> : <HomePage />;
      case 'admin-subscriptions':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminGenericPage page="subscriptions" /></ProtectedRoute> : <HomePage />;
      case 'admin-payments':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminPaymentsDashboardPage /></ProtectedRoute> : <HomePage />;
      case 'admin-coupons':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminGenericPage page="coupons" /></ProtectedRoute> : <HomePage />;
      case 'admin-blog':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminGenericPage page="blog" /></ProtectedRoute> : <HomePage />;
      case 'admin-seo':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminGenericPage page="seo" /></ProtectedRoute> : <HomePage />;
      case 'admin-traffic-seo':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminGenericPage page="trafficSeo" /></ProtectedRoute> : <HomePage />;
      case 'admin-analytics':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminGenericPage page="analytics" /></ProtectedRoute> : <HomePage />;
      case 'admin-notifications':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminGenericPage page="notifications" /></ProtectedRoute> : <HomePage />;
      case 'admin-email-campaigns':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminGenericPage page="emailCampaigns" /></ProtectedRoute> : <HomePage />;
      case 'admin-support':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminGenericPage page="support" /></ProtectedRoute> : <HomePage />;
      case 'admin-contact-messages':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminGenericPage page="contactMessages" /></ProtectedRoute> : <HomePage />;
      case 'admin-api-health':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminApiHealthCenterPage /></ProtectedRoute> : <HomePage />;
      case 'admin-webhook-logs':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminGenericPage page="webhookLogs" /></ProtectedRoute> : <HomePage />;
      case 'admin-error-logs':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminGenericPage page="errorLogs" /></ProtectedRoute> : <HomePage />;
      case 'admin-audit-logs':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminGenericPage page="auditLogs" /></ProtectedRoute> : <HomePage />;
      case 'admin-reports':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminGenericPage page="reports" /></ProtectedRoute> : <HomePage />;
      case 'admin-security':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminSecurityCenterPage /></ProtectedRoute> : <HomePage />;
      case 'admin-firestore-monitor':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminFirestoreDataMonitorPage /></ProtectedRoute> : <HomePage />;
      case 'admin-storage-monitor':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminStorageMonitorPage /></ProtectedRoute> : <HomePage />;
      case 'admin-feature-flags':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminGenericPage page="featureFlags" /></ProtectedRoute> : <HomePage />;
      case 'admin-settings':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminGenericPage page="settings" /></ProtectedRoute> : <HomePage />;
      case 'admin-legal':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminGenericPage page="legal" /></ProtectedRoute> : <HomePage />;
      case 'admin-logs':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminGenericPage page="logs" /></ProtectedRoute> : <HomePage />;
      case 'admin-backup-export':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminGenericPage page="backupExport" /></ProtectedRoute> : <HomePage />;
      case 'admin-system-health':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminSystemHealthPage /></ProtectedRoute> : <HomePage />;
      case 'admin-system-status':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminGenericPage page="systemStatus" /></ProtectedRoute> : <HomePage />;
      case 'admin-owner-checklist':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminOwnerSetupChecklistPage /></ProtectedRoute> : <HomePage />;
      case 'admin-manual-tasks':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><AdminManualTasksPage /></ProtectedRoute> : <HomePage />;
      case 'admin-brand-assets':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><BrandAssetsSettings /></ProtectedRoute> : <HomePage />;
      case 'admin-global-settings':
      case 'admin-localization':
      case 'admin-currency-settings':
        return ADMIN_PANEL_ENABLED ? <ProtectedRoute requireAdmin adminAllowed={isAdmin}><GlobalSettingsPage /></ProtectedRoute> : <HomePage />;
      case 'maintenance': return <MaintenancePage />;
      case 'error': return <ServerErrorPage />;
      case 'notfound': return <NotFoundPage />;
      default: return <NotFoundPage />;
    }
  };

  return (
    <div className={`site-3d-shell relative isolate min-h-screen transition-colors duration-300 ${darkMode ? 'bg-gray-950 text-white' : 'bg-white text-gray-900'}`}>
      <GlobalRobotAssistant />
      <div className="relative z-10">
        <Global3DEffects />
        <Navbar />
        <SiteHeaderAd />
        <main className="pb-16">
          {renderPage()}
        </main>
        <SiteFooterAd />
        <Footer />
        <CookieConsent />
        <DownloadGateModal open={downloadGateOpen} title={downloadGateTitle} onClose={closeDownloadGate} onContinue={confirmDownloadGate} />
        <SEOManager />
        <LanguageTranslator />
        <AIAssistantWidget />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <PublicDataProvider>
          <AppContent />
        </PublicDataProvider>
      </AppProvider>
    </AuthProvider>
  );
}
