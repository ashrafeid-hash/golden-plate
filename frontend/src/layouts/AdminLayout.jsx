import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  UtensilsCrossed,
  FolderKanban,
  CalendarCheck,
  Users,
  MessageSquare,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/admin', label: 'نظرة عامة', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'الطلبات', icon: ShoppingBag },
  { to: '/admin/products', label: 'الأطباق', icon: UtensilsCrossed },
  { to: '/admin/categories', label: 'الأقسام', icon: FolderKanban },
  { to: '/admin/reservations', label: 'الحجوزات', icon: CalendarCheck },
  { to: '/admin/customers', label: 'العملاء', icon: Users },
  { to: '/admin/reviews', label: 'التقييمات', icon: MessageSquare },
];

export const AdminLayout = () => {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-obsidian-700 px-5 py-4">
        <Link to="/admin" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-gold-500/40 bg-gold-500/15 text-gold-400">
            <UtensilsCrossed className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span
              className="block text-sm font-bold tracking-wider text-cream-50"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              GOLDEN PLATE
            </span>
            <span className="block text-[11px] text-gold-400">لوحة الإدارة</span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1 text-taupe-400 hover:bg-obsidian-800 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                isActive
                  ? 'border border-gold-500/30 bg-gold-500/15 text-gold-300'
                  : 'border border-transparent text-taupe-300 hover:bg-obsidian-800 hover:text-cream-100'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-2 border-t border-obsidian-700 p-3">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-taupe-300 transition hover:bg-obsidian-800 hover:text-gold-300"
        >
          <ExternalLink className="h-4 w-4" />
          عرض الموقع الرئيسي
        </Link>
        <div className="flex items-center justify-between rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2.5">
          <div className="min-w-0">
            <span className="block truncate text-xs font-bold text-cream-100">
              {admin?.username || 'Admin'}
            </span>
            <span className="block text-[10px] text-gold-400">مدير النظام</span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg p-1.5 text-taupe-400 transition hover:bg-rose-500/15 hover:text-rose-300"
            title="تسجيل الخروج"
            aria-label="تسجيل الخروج"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-obsidian-900">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-l border-obsidian-700 bg-obsidian-950 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="h-full w-64 border-l border-obsidian-700 bg-obsidian-950"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-obsidian-700 bg-obsidian-900/90 px-4 py-3 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-xl border border-obsidian-700 bg-obsidian-850 p-2 text-cream-100"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-sm font-bold text-gold-300">لوحة إدارة الطبق الذهبي</span>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-xl border border-obsidian-700 bg-obsidian-850 p-2 text-rose-300"
            aria-label="خروج"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
