import { Loader2, ChevronRight, ChevronLeft, X } from 'lucide-react';
import { useEffect } from 'react';

export const Spinner = ({ label = 'جاري التحميل...' }) => (
  <div className="flex flex-col items-center justify-center gap-3 py-16 text-taupe-400">
    <Loader2 className="h-8 w-8 animate-spin text-gold-400" />
    <span className="text-sm">{label}</span>
  </div>
);

export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-obsidian-700 bg-obsidian-850/60 px-6 py-14 text-center">
    {Icon && (
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-gold-500/20 bg-gold-500/10 text-gold-400">
        <Icon className="h-7 w-7" />
      </div>
    )}
    <h3 className="text-lg font-bold text-cream-100">{title}</h3>
    {description && <p className="mt-1.5 max-w-md text-sm text-taupe-400">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const StatusBadge = ({ meta, fallback }) => {
  const info = meta || {
    label: fallback || '—',
    color: 'bg-stone-500/15 text-stone-300 border-stone-500/30',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${info.color}`}
    >
      {info.label}
    </span>
  );
};

export const Pagination = ({ pagination, onPageChange }) => {
  if (!pagination || pagination.totalPages <= 1) return null;
  const { currentPage, totalPages, hasPreviousPage, hasNextPage } = pagination;

  return (
    <div className="mt-6 flex items-center justify-center gap-3">
      <button
        type="button"
        disabled={!hasPreviousPage}
        onClick={() => onPageChange(currentPage - 1)}
        className="inline-flex items-center gap-1 rounded-xl border border-obsidian-700 bg-obsidian-800 px-3.5 py-2 text-sm text-cream-100 transition hover:border-gold-500/50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronRight className="h-4 w-4" />
        السابق
      </button>
      <span className="text-sm text-taupe-300">
        صفحة <strong className="text-gold-400">{currentPage}</strong> من {totalPages}
      </span>
      <button
        type="button"
        disabled={!hasNextPage}
        onClick={() => onPageChange(currentPage + 1)}
        className="inline-flex items-center gap-1 rounded-xl border border-obsidian-700 bg-obsidian-800 px-3.5 py-2 text-sm text-cream-100 transition hover:border-gold-500/50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        التالي
        <ChevronLeft className="h-4 w-4" />
      </button>
    </div>
  );
};

export const Modal = ({ open, onClose, title, children, maxWidth = 'max-w-2xl' }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={`relative max-h-[90vh] w-full ${maxWidth} overflow-y-auto rounded-2xl border border-obsidian-700 bg-obsidian-850 shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-obsidian-700 bg-obsidian-850/95 px-6 py-4 backdrop-blur">
            <h2 className="text-lg font-bold text-cream-100">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-taupe-400 transition hover:bg-obsidian-700 hover:text-cream-100"
              aria-label="إغلاق"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        )}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

export const InputField = ({ label, error, required, className = '', ...props }) => (
  <label className={`block ${className}`}>
    {label && (
      <span className="mb-1.5 block text-sm font-medium text-cream-200">
        {label} {required && <span className="text-gold-400">*</span>}
      </span>
    )}
    <input
      {...props}
      className="w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3.5 py-2.5 text-sm text-cream-100 placeholder-taupe-500 transition outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20"
    />
    {error && <span className="mt-1 block text-xs text-rose-400">{error}</span>}
  </label>
);

export const TextareaField = ({ label, error, required, className = '', ...props }) => (
  <label className={`block ${className}`}>
    {label && (
      <span className="mb-1.5 block text-sm font-medium text-cream-200">
        {label} {required && <span className="text-gold-400">*</span>}
      </span>
    )}
    <textarea
      {...props}
      className="w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3.5 py-2.5 text-sm text-cream-100 placeholder-taupe-500 transition outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20"
    />
    {error && <span className="mt-1 block text-xs text-rose-400">{error}</span>}
  </label>
);
