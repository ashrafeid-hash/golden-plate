import { Link } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { discountedPrice, formatPrice, safeImageUrl } from '../utils/format';

export const CartDrawer = () => {
  const { items, isOpen, setIsOpen, updateQuantity, removeItem, subtotal, discountAmount, discountedSubtotal } =
    useCart();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      onClick={() => setIsOpen(false)}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col border-r border-obsidian-700 bg-obsidian-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-obsidian-700 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-gold-400" />
            <h2 className="text-lg font-bold text-cream-100">سلة الطلبات</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="rounded-lg p-1.5 text-taupe-400 transition hover:bg-obsidian-800 hover:text-cream-100"
            aria-label="إغلاق السلة"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-gold-500/20 bg-gold-500/10 text-gold-400">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <p className="text-base font-semibold text-cream-100">سلتك فارغة حالياً</p>
              <p className="mt-1 text-sm text-taupe-400">تصفّح قائمة الطعام وأضف أطباقك المفضلة</p>
              <Link
                to="/menu"
                onClick={() => setIsOpen(false)}
                className="mt-5 rounded-xl bg-gold-500 px-5 py-2.5 text-sm font-bold text-obsidian-950 transition hover:bg-gold-400"
              >
                استعرض القائمة
              </Link>
            </div>
          ) : (
            <ul className="space-y-3.5">
              {items.map((item) => {
                const img = safeImageUrl(item.itemImage);
                const unitFinal = discountedPrice(item.unitPrice, item.discount);
                return (
                  <li
                    key={item.key}
                    className="flex gap-3.5 rounded-2xl border border-obsidian-700 bg-obsidian-850 p-3"
                  >
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-obsidian-800">
                      {img ? (
                        <img src={img} alt={item.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs text-taupe-500">
                          بدون صورة
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-cream-100">{item.name}</h3>
                          <span className="text-xs text-taupe-400">الحجم: {item.size}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          className="text-taupe-500 transition hover:text-rose-400"
                          aria-label="حذف"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center gap-1.5 rounded-lg border border-obsidian-700 bg-obsidian-900 p-0.5">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity - 1)}
                            className="rounded-md p-1 text-taupe-300 hover:bg-obsidian-700 hover:text-cream-100"
                            aria-label="تقليل"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-6 text-center text-xs font-bold text-cream-100">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity + 1)}
                            className="rounded-md p-1 text-taupe-300 hover:bg-obsidian-700 hover:text-cream-100"
                            aria-label="زيادة"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-bold text-gold-300">
                          {formatPrice(unitFinal * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-obsidian-700 bg-obsidian-850 p-5">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-taupe-300">
                <span>المجموع الفرعي</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>الخصم</span>
                  <span>- {formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-obsidian-700 pt-2 text-base font-bold text-cream-100">
                <span>الإجمالي (قبل التوصيل)</span>
                <span className="text-gold-300">{formatPrice(discountedSubtotal)}</span>
              </div>
            </div>
            <Link
              to="/checkout"
              onClick={() => setIsOpen(false)}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-gold-500 to-gold-600 px-5 py-3 text-sm font-bold text-obsidian-950 shadow-lg shadow-gold-600/20 transition hover:from-gold-400 hover:to-gold-500"
            >
              إتمام الطلب
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
};
