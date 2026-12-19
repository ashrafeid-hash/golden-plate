import { useState, useEffect, useCallback } from 'react';
import { Star, Plus, Minus, ShoppingBag, UtensilsCrossed, MessageSquare, Send } from 'lucide-react';
import { Modal, Spinner, InputField, TextareaField } from './UI';
import { discountedPrice, formatDate, formatPrice, safeImageUrl } from '../utils/format';
import { reviewApi, getErrorMessage } from '../api/client';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export const ProductModal = ({ product, open, onClose }) => {
  const { addItem, setIsOpen } = useCart();
  const { showToast } = useToast();

  const [selectedSize, setSelectedSize] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadReviews = useCallback(async () => {
    if (!product?._id) return;
    setLoadingReviews(true);
    try {
      const { data } = await reviewApi.getByProduct(product._id, { page: 1, limit: 10 });
      setReviews(data?.data || []);
    } catch {
      setReviews([]);
    } finally {
      setLoadingReviews(false);
    }
  }, [product?._id]);

  useEffect(() => {
    if (open && product) {
      setSelectedSize(product.priceList?.[0] || null);
      setQuantity(1);
      loadReviews();
    }
  }, [open, product, loadReviews]);

  if (!product) return null;

  const img = safeImageUrl(product.itemImage);
  const unitPrice = selectedSize?.price ?? 0;
  const finalPrice = discountedPrice(unitPrice, product.discount);

  const handleAddToCart = () => {
    if (!selectedSize) return;
    addItem(product, selectedSize, quantity);
    showToast(`تمت إضافة "${product.name}" إلى السلة`);
    onClose();
    setIsOpen(true);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      await reviewApi.create({
        rating,
        comment,
        productId: product._id,
        customerName,
        customerPhone,
      });
      showToast('شكرًا لك! تم إضافة تقييمك بنجاح');
      setComment('');
      setRating(5);
      await loadReviews();
    } catch (err) {
      showToast(getErrorMessage(err, 'تعذر إضافة التقييم'), 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={product.name} maxWidth="max-w-3xl">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-obsidian-800 md:aspect-square">
          {img ? (
            <img src={img} alt={product.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-gold-500/40">
              <UtensilsCrossed className="h-14 w-14" />
            </div>
          )}
          {Number(product.discount) > 0 && (
            <span className="absolute top-3 right-3 rounded-full bg-rose-600 px-3 py-1 text-xs font-bold text-white">
              خصم {product.discount}%
            </span>
          )}
        </div>

        <div className="flex flex-col">
          {product.categoryId?.name && (
            <span className="mb-2 inline-flex w-fit rounded-full border border-gold-500/30 bg-gold-500/10 px-3 py-0.5 text-xs font-semibold text-gold-300">
              {product.categoryId.name}
            </span>
          )}
          <p className="text-sm leading-relaxed text-taupe-300">
            {product.description || 'طبق معد بعناية من أجود المكونات الطازجة.'}
          </p>

          {product.ingredients && (
            <div className="mt-4 rounded-xl border border-obsidian-700 bg-obsidian-900/70 p-3">
              <span className="text-xs font-bold text-gold-300">المكونات:</span>
              <p className="mt-1 text-xs leading-relaxed text-taupe-300">{product.ingredients}</p>
            </div>
          )}

          <div className="mt-5">
            <span className="mb-2 block text-xs font-bold text-cream-200">اختر الحجم:</span>
            <div className="flex flex-wrap gap-2">
              {product.priceList?.map((opt) => {
                const active = selectedSize?.size === opt.size;
                return (
                  <button
                    key={opt.size}
                    type="button"
                    onClick={() => setSelectedSize(opt)}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                      active
                        ? 'border-gold-400 bg-gold-500/20 text-gold-200'
                        : 'border-obsidian-700 bg-obsidian-900 text-taupe-300 hover:border-obsidian-600'
                    }`}
                  >
                    {opt.size} — {formatPrice(discountedPrice(opt.price, product.discount))}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-auto pt-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 rounded-xl border border-obsidian-700 bg-obsidian-900 p-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="rounded-lg p-1.5 text-taupe-300 hover:bg-obsidian-700"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-8 text-center text-sm font-bold text-cream-100">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(100, q + 1))}
                  className="rounded-lg p-1.5 text-taupe-300 hover:bg-obsidian-700"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <div className="text-left">
                {Number(product.discount) > 0 && (
                  <span className="block text-xs text-taupe-500 line-through">
                    {formatPrice(unitPrice * quantity)}
                  </span>
                )}
                <span className="text-xl font-extrabold text-gold-300">
                  {formatPrice(finalPrice * quantity)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-gold-500 to-gold-600 px-5 py-3 text-sm font-bold text-obsidian-950 shadow-lg shadow-gold-600/20 transition hover:from-gold-400 hover:to-gold-500"
            >
              <ShoppingBag className="h-4 w-4" />
              إضافة إلى السلة
            </button>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-8 border-t border-obsidian-700 pt-6">
        <div className="mb-4 flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-gold-400" />
          <h3 className="text-base font-bold text-cream-100">تقييمات العملاء ({reviews.length})</h3>
        </div>

        <form
          onSubmit={handleSubmitReview}
          className="mb-6 space-y-3 rounded-2xl border border-obsidian-700 bg-obsidian-900/70 p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-cream-200">أضف تقييمك لهذا الطبق</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-0.5 transition hover:scale-110"
                  aria-label={`${star} نجوم`}
                >
                  <Star
                    className={`h-5 w-5 ${
                      star <= rating ? 'fill-gold-400 text-gold-400' : 'text-obsidian-600'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <InputField
              placeholder="اسمك"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
              maxLength={100}
            />
            <InputField
              placeholder="رقم الهاتف"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              required
              maxLength={20}
              dir="ltr"
            />
          </div>

          <TextareaField
            rows={2}
            placeholder="شاركنا رأيك في الطبق..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            required
            maxLength={1000}
          />

          <button
            type="submit"
            disabled={submittingReview}
            className="inline-flex items-center gap-2 rounded-xl border border-gold-500/40 bg-gold-500/15 px-4 py-2 text-xs font-bold text-gold-300 transition hover:bg-gold-500 hover:text-obsidian-950 disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            {submittingReview ? 'جاري الإرسال...' : 'نشر التقييم'}
          </button>
        </form>

        {loadingReviews ? (
          <Spinner label="جاري تحميل التقييمات..." />
        ) : reviews.length === 0 ? (
          <p className="py-6 text-center text-sm text-taupe-400">
            لا توجد تقييمات بعد — كن أول من يقيّم هذا الطبق!
          </p>
        ) : (
          <div className="space-y-3">
            {reviews.map((rev) => (
              <div
                key={rev._id}
                className="rounded-xl border border-obsidian-700 bg-obsidian-900/50 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-bold text-cream-100">{rev.customerName}</span>
                    <span className="mr-2 text-xs text-taupe-500">{formatDate(rev.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`h-3.5 w-3.5 ${
                          s <= rev.rating ? 'fill-gold-400 text-gold-400' : 'text-obsidian-600'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-2 text-sm text-taupe-300">{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
};
