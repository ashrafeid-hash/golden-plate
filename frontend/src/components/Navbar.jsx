import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ShoppingBag, Menu, X, ShieldCheck, UtensilsCrossed } from 'lucide-react';
import { useCart } from '../context/CartContext';

const navLinks = [
  { to: '/', label: 'الرئيسية' },
  { to: '/menu', label: 'قائمة الطعام' },
  { to: '/reserve', label: 'حجز طاولة' },
];

export const Navbar = () => {
  const { count, setIsOpen } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-obsidian-700/80 bg-obsidian-900/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="group flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold-500/40 bg-gradient-to-br from-gold-500/25 to-gold-700/10 text-gold-400 shadow-inner transition group-hover:border-gold-400">
            <UtensilsCrossed className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span
              className="block text-base font-bold tracking-wider text-cream-50"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              GOLDEN PLATE
            </span>
            <span className="block text-[11px] font-medium text-gold-400">الطبق الذهبي</span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-gold-500/15 text-gold-300'
                    : 'text-taupe-300 hover:bg-obsidian-800 hover:text-cream-100'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            to="/admin"
            className="hidden items-center gap-1.5 rounded-xl border border-obsidian-700 bg-obsidian-850 px-3 py-2 text-xs font-semibold text-taupe-300 transition hover:border-gold-500/40 hover:text-gold-300 sm:inline-flex"
          >
            <ShieldCheck className="h-4 w-4" />
            الإدارة
          </Link>

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="relative inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-gold-500 to-gold-600 px-3.5 py-2 text-sm font-bold text-obsidian-950 shadow-lg shadow-gold-600/20 transition hover:from-gold-400 hover:to-gold-500"
            aria-label="فتح السلة"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">السلة</span>
            {count > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-obsidian-950 px-1 text-[11px] font-bold text-gold-300">
                {count}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex rounded-xl border border-obsidian-700 bg-obsidian-850 p-2 text-cream-100 md:hidden"
            aria-label="القائمة"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-obsidian-700 bg-obsidian-900 px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-gold-500/15 text-gold-300'
                      : 'text-taupe-300 hover:bg-obsidian-800 hover:text-cream-100'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="mt-1 flex items-center gap-2 rounded-xl border border-obsidian-700 px-4 py-2.5 text-sm font-semibold text-taupe-300"
            >
              <ShieldCheck className="h-4 w-4 text-gold-400" />
              لوحة الإدارة
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};
