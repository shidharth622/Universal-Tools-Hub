import { useMemo, useState, type ReactNode } from 'react';
import {
  BarChart3,
  Bell,
  Bot,
  Boxes,
  CreditCard,
  FileText,
  Film,
  Gauge,
  HeartPulse,
  Image as ImageIcon,
  LayoutDashboard,
  LifeBuoy,
  Lock,
  Megaphone,
  Menu,
  Receipt,
  Search,
  Settings,
  Shield,
  Tags,
  TicketPercent,
  UserCog,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import BrandLogo from '../brand/BrandLogo';

export const adminNavItems = [
  { label: 'Dashboard', page: 'admin', route: '/admin', icon: LayoutDashboard },
  { label: 'Users', page: 'admin-users', route: '/admin/users', icon: Users },
  { label: 'Admins', page: 'admin-admins', route: '/admin/admins', icon: UserCog },
  { label: 'Tools', page: 'admin-tools', route: '/admin/tools', icon: Wrench },
  { label: 'Categories', page: 'admin-categories', route: '/admin/categories', icon: Tags },
  { label: 'AI Tools', page: 'admin-ai-tools', route: '/admin/ai-tools', icon: Bot },
  { label: 'AI Image Studio', page: 'admin-ai-image-studio', route: '/admin/ai-image-studio', icon: ImageIcon },
  { label: 'AI Video Studio', page: 'admin-ai-video-studio', route: '/admin/ai-video-studio', icon: Film },
  { label: 'AI Assistant', page: 'admin-ai-assistant', route: '/admin/ai-assistant', icon: Bot },
  { label: 'AI Usage & Cost', page: 'admin-ai-usage-cost', route: '/admin/ai-usage-cost', icon: Bot },
  { label: 'Ads', page: 'admin-ads', route: '/admin/ads', icon: Megaphone },
  { label: 'Plans', page: 'admin-plans', route: '/admin/plans', icon: Boxes },
  { label: 'Subscriptions', page: 'admin-subscriptions', route: '/admin/subscriptions', icon: CreditCard },
  { label: 'Payments', page: 'admin-payments', route: '/admin/payments', icon: Receipt },
  { label: 'Coupons', page: 'admin-coupons', route: '/admin/coupons', icon: TicketPercent },
  { label: 'Blog', page: 'admin-blog', route: '/admin/blog', icon: FileText },
  { label: 'SEO', page: 'admin-seo', route: '/admin/seo', icon: Search },
  { label: 'Traffic & SEO', page: 'admin-traffic-seo', route: '/admin/traffic-seo', icon: Search },
  { label: 'Analytics', page: 'admin-analytics', route: '/admin/analytics', icon: BarChart3 },
  { label: 'Notifications', page: 'admin-notifications', route: '/admin/notifications', icon: Bell },
  { label: 'Email Campaigns', page: 'admin-email-campaigns', route: '/admin/email-campaigns', icon: Bell },
  { label: 'Support', page: 'admin-support', route: '/admin/support', icon: LifeBuoy },
  { label: 'Contact Messages', page: 'admin-contact-messages', route: '/admin/contact-messages', icon: LifeBuoy },
  { label: 'API Health Center', page: 'admin-api-health', route: '/admin/api-health', icon: HeartPulse },
  { label: 'Webhook Logs', page: 'admin-webhook-logs', route: '/admin/webhook-logs', icon: Gauge },
  { label: 'Error Logs', page: 'admin-error-logs', route: '/admin/error-logs', icon: FileText },
  { label: 'Audit Logs', page: 'admin-audit-logs', route: '/admin/audit-logs', icon: Shield },
  { label: 'Reports', page: 'admin-reports', route: '/admin/reports', icon: Shield },
  { label: 'Security', page: 'admin-security', route: '/admin/security', icon: Lock },
  { label: 'Firestore Monitor', page: 'admin-firestore-monitor', route: '/admin/firestore-monitor', icon: Boxes },
  { label: 'Storage Monitor', page: 'admin-storage-monitor', route: '/admin/storage-monitor', icon: FileText },
  { label: 'Feature Flags', page: 'admin-feature-flags', route: '/admin/feature-flags', icon: Settings },
  { label: 'Settings', page: 'admin-settings', route: '/admin/settings', icon: Settings },
  { label: 'Global Settings', page: 'admin-global-settings', route: '/admin/global-settings', icon: Settings },
  { label: 'Legal', page: 'admin-legal', route: '/admin/legal', icon: FileText },
  { label: 'Logs', page: 'admin-logs', route: '/admin/logs', icon: Gauge },
  { label: 'Backup/Export', page: 'admin-backup-export', route: '/admin/backup-export', icon: FileText },
  { label: 'System Health', page: 'admin-system-health', route: '/admin/system-health', icon: HeartPulse },
  { label: 'System Status', page: 'admin-system-status', route: '/admin/system-status', icon: HeartPulse },
  { label: 'Owner Checklist', page: 'admin-owner-checklist', route: '/admin/owner-checklist', icon: CheckListIcon },
  { label: 'Manual Tasks', page: 'admin-manual-tasks', route: '/admin/manual-tasks', icon: CheckListIcon },
] as const;

function CheckListIcon({ className }: { className?: string }) {
  return <FileText className={className} />;
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { activePage, darkMode, navigateToPage } = useApp();
  const { user, userProfile, isSuperAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const current = useMemo(() => adminNavItems.find(item => item.page === activePage) || adminNavItems[0], [activePage]);
  const shell = darkMode ? 'bg-slate-950 text-white' : 'bg-slate-100 text-slate-950';
  const panel = darkMode ? 'border-white/10 bg-slate-900/85' : 'border-slate-200 bg-white/90';

  const nav = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 py-4">
        <BrandLogo variant="admin" theme="auto" size="sm" />
        <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-2 lg:hidden" aria-label="Close admin menu">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="px-4 pb-3 text-xs font-black uppercase tracking-[0.18em] text-slate-500">Control center</div>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        <div className="space-y-1">
          {adminNavItems.map(item => {
            const Icon = item.icon;
            const active = current.page === item.page;
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => {
                  navigateToPage(item.page);
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold transition ${active ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20' : darkMode ? 'text-slate-300 hover:bg-white/10' : 'text-slate-700 hover:bg-slate-100'}`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen pt-16 ${shell}`}>
      <aside className={`fixed bottom-0 left-0 top-16 z-40 hidden w-72 border-r backdrop-blur-xl lg:block ${panel}`}>
        {nav}
      </aside>
      {open && (
        <div className="fixed inset-0 z-[70] bg-slate-950/80 backdrop-blur lg:hidden" onClick={() => setOpen(false)}>
          <aside className={`h-full w-[min(86vw,20rem)] border-r ${panel}`} onClick={event => event.stopPropagation()}>
            {nav}
          </aside>
        </div>
      )}

      <header className={`sticky top-16 z-40 border-b backdrop-blur-xl lg:ml-72 ${panel}`}>
        <div className="flex h-16 items-center justify-between gap-3 px-4">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" onClick={() => setOpen(true)} className="rounded-xl border border-white/10 p-2 lg:hidden" aria-label="Open admin menu">
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="truncate text-sm font-black">{current.label}</div>
              <div className="truncate text-xs text-slate-500">{current.route}</div>
            </div>
          </div>
          <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.05] px-3 py-2">
            <Shield className={isSuperAdmin ? 'h-4 w-4 text-red-400' : 'h-4 w-4 text-cyan-400'} />
            <div className="hidden min-w-0 sm:block">
              <div className="truncate text-xs font-black">{userProfile?.name || user?.email || 'Admin'}</div>
              <div className="text-[11px] uppercase tracking-wide text-slate-500">{userProfile?.role || 'admin'}</div>
            </div>
          </div>
        </div>
      </header>

      <main className="lg:pl-72">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}
