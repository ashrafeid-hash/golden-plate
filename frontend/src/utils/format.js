export const formatPrice = (amount) => {
  const value = Number(amount || 0);
  return `${value.toLocaleString('ar-EG', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} ج.م`;
};

export const discountedPrice = (price, discount = 0) => {
  const p = Number(price || 0);
  const d = Number(discount || 0);
  if (d <= 0) return p;
  return Number((p * (1 - d / 100)).toFixed(2));
};

export const formatDate = (isoString) => {
  if (!isoString) return '—';
  try {
    return new Date(isoString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
};

export const safeImageUrl = (url) => {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^\/(?!\/)/.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    return '';
  }
  return '';
};

export const ORDER_STATUS_META = {
  Pending: { label: 'قيد الانتظار', color: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  Confirmed: { label: 'مؤكد', color: 'bg-sky-500/15 text-sky-300 border-sky-500/30' },
  Preparing: { label: 'قيد التحضير', color: 'bg-violet-500/15 text-violet-300 border-violet-500/30' },
  Ready: { label: 'جاهز', color: 'bg-teal-500/15 text-teal-300 border-teal-500/30' },
  Delivered: { label: 'تم التوصيل', color: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  Cancelled: { label: 'ملغي', color: 'bg-rose-500/15 text-rose-300 border-rose-500/30' },
};

export const PAYMENT_STATUS_META = {
  Unpaid: { label: 'غير مدفوع', color: 'bg-stone-500/15 text-stone-300 border-stone-500/30' },
  Pending: { label: 'جاري الدفع', color: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  Paid: { label: 'مدفوع', color: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  Failed: { label: 'فشل الدفع', color: 'bg-rose-500/15 text-rose-300 border-rose-500/30' },
  Refunded: { label: 'مسترد', color: 'bg-sky-500/15 text-sky-300 border-sky-500/30' },
};

export const RESERVATION_STATUS_META = {
  Pending: { label: 'قيد الانتظار', color: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  Confirmed: { label: 'مؤكد', color: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  Cancelled: { label: 'ملغي', color: 'bg-rose-500/15 text-rose-300 border-rose-500/30' },
};

export const ORDER_STATUSES = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Delivered', 'Cancelled'];
export const RESERVATION_STATUSES = ['Pending', 'Confirmed', 'Cancelled'];
