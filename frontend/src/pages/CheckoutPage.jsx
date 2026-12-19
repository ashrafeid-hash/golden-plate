import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CreditCard,
  Banknote,
  ShoppingBag,
  CheckCircle2,
  ShieldCheck,
  Loader2,
  ArrowLeft,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { orderApi, paymentApi, getErrorMessage } from '../api/client';
import { discountedPrice, formatPrice } from '../utils/format';
import { EmptyState, InputField, TextareaField } from '../components/UI';

export const CheckoutPage = () => {
  const { items, subtotal, discountAmount, discountedSubtotal, clearCart } = useCart();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    email: '',
    city: 'القاهرة',
    address: '',
    notes: '',
    paymentMethod: 'Cash',
  });
  const [submitting, setSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;

    setSubmitting(true);
    try {
      const payload = {
        customerName: form.customerName.trim(),
        customerPhone: form.customerPhone.trim(),
        email: form.email.trim(),
        city: form.city.trim(),
        address: form.address.trim(),
        notes: form.notes.trim(),
        paymentMethod: form.paymentMethod,
        items: items.map((i) => ({
          productId: i.productId,
          size: i.size,
          quantity: i.quantity,
        })),
      };

      const { data } = await orderApi.create(payload);
      const order = data?.data?.order;
      const guestAccessToken = data?.data?.guestAccessToken;

      if (form.paymentMethod === 'Card' && order?._id && guestAccessToken) {
        try {
          const payRes = await paymentApi.createSession(order._id, guestAccessToken);
          const paymentUrl = payRes.data?.data?.paymentUrl;
          if (paymentUrl) {
            clearCart();
            window.location.href = paymentUrl;
            return;
          }
        } catch (payErr) {
          showToast(
            getErrorMessage(payErr, 'تم إنشاء الطلب لكن تعذر فتح بوابة الدفع. تواصل معنا لاستكمال الدفع.'),
            'error'
          );
        }
      }

      clearCart();
      setCreatedOrder(order);
      showToast('تم إرسال طلبك بنجاح!');
    } catch (err) {
      showToast(getErrorMessage(err, 'تعذر إرسال الطلب'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (createdOrder) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="rounded-3xl border border-emerald-500/30 bg-obsidian-850 p-8 text-center shadow-2xl">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="text-2xl font-extrabold text-cream-50">تم استلام طلبك بنجاح!</h1>
          <p className="mt-2 text-sm text-taupe-300">
            شكراً لطلبك من الطبق الذهبي. سنبدأ بتحضير طلبك والتواصل معك في أقرب وقت.
          </p>

          <div className="mt-6 space-y-2 rounded-2xl border border-obsidian-700 bg-obsidian-900 p-4 text-sm">
            <div className="flex justify-between">
              <span className="text-taupe-400">رقم الطلب</span>
              <span className="font-mono text-xs text-gold-300" dir="ltr">
                {createdOrder._id}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-taupe-400">طريقة الدفع</span>
              <span className="text-cream-100">
                {createdOrder.paymentMethod === 'Card' ? 'بطاقة إلكترونية' : 'نقداً عند الاستلام'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-taupe-400">رسوم التوصيل</span>
              <span className="text-cream-100">{formatPrice(createdOrder.deliveryFee)}</span>
            </div>
            <div className="flex justify-between border-t border-obsidian-700 pt-2 text-base font-bold">
              <span className="text-cream-100">الإجمالي النهائي</span>
              <span className="text-gold-300">{formatPrice(createdOrder.totalAmount)}</span>
            </div>
          </div>

          <Link
            to="/menu"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gold-500 px-6 py-3 text-sm font-bold text-obsidian-950 transition hover:bg-gold-400"
          >
            العودة لقائمة الطعام
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="سلتك فارغة"
          description="أضف أطباقاً من قائمة الطعام أولاً لتتمكن من إتمام الطلب."
          action={
            <Link
              to="/menu"
              className="rounded-xl bg-gold-500 px-6 py-2.5 text-sm font-bold text-obsidian-950"
            >
              تصفّح القائمة
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="text-xs font-bold text-gold-400">الخطوة الأخيرة</span>
        <h1 className="mt-1 text-3xl font-extrabold text-cream-50">إتمام الطلب</h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-obsidian-700 bg-obsidian-850 p-6 lg:col-span-7"
        >
          <h2 className="text-lg font-bold text-cream-100">بيانات التوصيل</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <InputField
              label="الاسم الكامل"
              required
              minLength={2}
              maxLength={100}
              value={form.customerName}
              onChange={handleChange('customerName')}
              placeholder="مثال: أحمد محمد"
            />
            <InputField
              label="رقم الهاتف"
              required
              minLength={7}
              maxLength={20}
              dir="ltr"
              value={form.customerPhone}
              onChange={handleChange('customerPhone')}
              placeholder="01012345678"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <InputField
              label="البريد الإلكتروني"
              type="email"
              required
              maxLength={254}
              dir="ltr"
              value={form.email}
              onChange={handleChange('email')}
              placeholder="name@example.com"
            />
            <InputField
              label="المدينة"
              required
              minLength={2}
              maxLength={100}
              value={form.city}
              onChange={handleChange('city')}
              placeholder="القاهرة"
            />
          </div>

          <InputField
            label="العنوان بالتفصيل"
            required
            maxLength={300}
            value={form.address}
            onChange={handleChange('address')}
            placeholder="الشارع، رقم العمارة، الدور، الشقة..."
          />

          <TextareaField
            label="ملاحظات إضافية (اختياري)"
            rows={2}
            maxLength={500}
            value={form.notes}
            onChange={handleChange('notes')}
            placeholder="مثال: بدون بصل، اتصال قبل الوصول..."
          />

          <div>
            <span className="mb-2.5 block text-sm font-medium text-cream-200">
              طريقة الدفع <span className="text-gold-400">*</span>
            </span>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, paymentMethod: 'Cash' }))}
                className={`flex items-center gap-3 rounded-xl border p-4 text-right transition ${
                  form.paymentMethod === 'Cash'
                    ? 'border-gold-400 bg-gold-500/15 text-cream-50'
                    : 'border-obsidian-700 bg-obsidian-900 text-taupe-300 hover:border-obsidian-600'
                }`}
              >
                <Banknote className="h-6 w-6 shrink-0 text-gold-400" />
                <div>
                  <span className="block text-sm font-bold">نقداً عند الاستلام</span>
                  <span className="text-xs text-taupe-400">ادفع للمندوب عند استلام الطلب</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, paymentMethod: 'Card' }))}
                className={`flex items-center gap-3 rounded-xl border p-4 text-right transition ${
                  form.paymentMethod === 'Card'
                    ? 'border-gold-400 bg-gold-500/15 text-cream-50'
                    : 'border-obsidian-700 bg-obsidian-900 text-taupe-300 hover:border-obsidian-600'
                }`}
              >
                <CreditCard className="h-6 w-6 shrink-0 text-gold-400" />
                <div>
                  <span className="block text-sm font-bold">بطاقة بنكية (Paymob)</span>
                  <span className="text-xs text-taupe-400">دفع إلكتروني مشفّر وآمن</span>
                </div>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-gold-500 to-gold-600 px-6 py-3.5 text-sm font-bold text-obsidian-950 shadow-lg shadow-gold-600/20 transition hover:from-gold-400 hover:to-gold-500 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                جاري تنفيذ الطلب...
              </>
            ) : form.paymentMethod === 'Card' ? (
              'تأكيد الطلب والمتابعة للدفع'
            ) : (
              'تأكيد الطلب الآن'
            )}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-xs text-taupe-500">
            <ShieldCheck className="h-4 w-4 text-gold-500/70" />
            يتم احتساب الأسعار والخصومات تلقائياً وبأمان من السيرفر.
          </p>
        </form>

        {/* Summary */}
        <aside className="h-fit rounded-2xl border border-obsidian-700 bg-obsidian-850 p-6 lg:col-span-5">
          <h2 className="mb-4 text-lg font-bold text-cream-100">ملخص الطلب</h2>
          <ul className="space-y-3 border-b border-obsidian-700 pb-4">
            {items.map((item) => (
              <li key={item.key} className="flex items-start justify-between gap-3 text-sm">
                <div>
                  <span className="font-semibold text-cream-100">{item.name}</span>
                  <span className="block text-xs text-taupe-400">
                    {item.size} × {item.quantity}
                  </span>
                </div>
                <span className="font-bold text-gold-300">
                  {formatPrice(discountedPrice(item.unitPrice, item.discount) * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between text-taupe-300">
              <span>المجموع الفرعي</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-400">
                <span>إجمالي الخصم</span>
                <span>- {formatPrice(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-taupe-400">
              <span>رسوم التوصيل</span>
              <span className="text-xs">تُحسب عند التأكيد</span>
            </div>
            <div className="flex justify-between border-t border-obsidian-700 pt-3 text-base font-extrabold text-cream-50">
              <span>الإجمالي التقديري</span>
              <span className="text-gold-300">{formatPrice(discountedSubtotal)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
