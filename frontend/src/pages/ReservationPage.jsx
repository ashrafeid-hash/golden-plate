import { useState } from 'react';
import { CalendarCheck, CheckCircle2, Users, Clock, MapPin, Loader2 } from 'lucide-react';
import { reservationApi, getErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';
import { InputField, TextareaField } from '../components/UI';

const todayStr = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const ReservationPage = () => {
  const { showToast } = useToast();

  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    address: '',
    numberOfGuests: 2,
    dateOnly: todayStr(),
    timeOnly: '20:00',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(null);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const normalizedTime = form.timeOnly.length === 5 ? `${form.timeOnly}:00` : form.timeOnly;
      const { data } = await reservationApi.create({
        customerName: form.customerName.trim(),
        customerPhone: form.customerPhone.trim(),
        address: form.address.trim(),
        numberOfGuests: Number(form.numberOfGuests),
        dateOnly: form.dateOnly,
        timeOnly: normalizedTime,
        notes: form.notes.trim(),
      });
      setConfirmed(data?.data || true);
      showToast('تم تسجيل حجزك بنجاح! سنؤكد معك قريباً.');
    } catch (err) {
      showToast(getErrorMessage(err, 'تعذر إرسال الحجز'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/30 bg-gold-500/10 px-4 py-1 text-xs font-semibold text-gold-300">
          <CalendarCheck className="h-3.5 w-3.5" />
          حجز طاولة أو مناسبة
        </span>
        <h1 className="mt-4 text-3xl font-extrabold text-cream-50 sm:text-4xl">
          احجز موعدك في الطبق الذهبي
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-taupe-400">
          المواعيد بتوقيت القاهرة (Africa/Cairo). اختر وقتاً مستقبلياً وعدد الضيوف وسيتواصل معك فريقنا لتأكيد الحجز.
        </p>
      </div>

      {confirmed ? (
        <div className="mx-auto max-w-lg rounded-3xl border border-emerald-500/30 bg-obsidian-850 p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h2 className="text-2xl font-bold text-cream-50">تم تسجيل الحجز بنجاح</h2>
          <p className="mt-2 text-sm text-taupe-300">
            حجزك قيد المراجعة الآن، وسنتواصل معك لتأكيد التفاصيل.
          </p>
          {typeof confirmed === 'object' && (
            <div className="mt-5 space-y-2 rounded-2xl border border-obsidian-700 bg-obsidian-900 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-taupe-400">التاريخ</span>
                <span className="text-cream-100" dir="ltr">
                  {confirmed.dateOnly}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-taupe-400">الوقت</span>
                <span className="text-cream-100" dir="ltr">
                  {confirmed.timeOnly}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-taupe-400">عدد الضيوف</span>
                <span className="text-gold-300 font-bold">{confirmed.numberOfGuests}</span>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={() => setConfirmed(null)}
            className="mt-6 rounded-xl bg-gold-500 px-6 py-2.5 text-sm font-bold text-obsidian-950 transition hover:bg-gold-400"
          >
            إجراء حجز آخر
          </button>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-obsidian-700 bg-obsidian-850 p-5">
              <Clock className="mb-3 h-6 w-6 text-gold-400" />
              <h3 className="text-sm font-bold text-cream-100">مواعيد العمل</h3>
              <p className="mt-1 text-xs leading-relaxed text-taupe-400">
                يومياً من 12:00 ظهراً حتى 12:00 منتصف الليل بتوقيت القاهرة.
              </p>
            </div>
            <div className="rounded-2xl border border-obsidian-700 bg-obsidian-850 p-5">
              <Users className="mb-3 h-6 w-6 text-gold-400" />
              <h3 className="text-sm font-bold text-cream-100">المجموعات والمناسبات</h3>
              <p className="mt-1 text-xs leading-relaxed text-taupe-400">
                ندعم حجوزات الأفراد والعائلات والمناسبات الخاصة حتى 100 ضيف.
              </p>
            </div>
            <div className="rounded-2xl border border-obsidian-700 bg-obsidian-850 p-5">
              <MapPin className="mb-3 h-6 w-6 text-gold-400" />
              <h3 className="text-sm font-bold text-cream-100">الموقع</h3>
              <p className="mt-1 text-xs leading-relaxed text-taupe-400">
                القاهرة، جمهورية مصر العربية — يمكنك أيضاً إدخال عنوان المناسبة في النموذج.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-obsidian-700 bg-obsidian-850 p-6 lg:col-span-8"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <InputField
                label="الاسم الكامل"
                required
                maxLength={100}
                value={form.customerName}
                onChange={handleChange('customerName')}
                placeholder="مثال: سارة علي"
              />
              <InputField
                label="رقم الهاتف"
                required
                maxLength={20}
                dir="ltr"
                value={form.customerPhone}
                onChange={handleChange('customerPhone')}
                placeholder="01012345678"
              />
            </div>

            <InputField
              label="العنوان / الموقع"
              required
              maxLength={300}
              value={form.address}
              onChange={handleChange('address')}
              placeholder="الفرع أو عنوان المناسبة..."
            />

            <div className="grid gap-4 sm:grid-cols-3">
              <InputField
                label="عدد الضيوف"
                type="number"
                required
                min={1}
                max={100}
                value={form.numberOfGuests}
                onChange={handleChange('numberOfGuests')}
              />
              <InputField
                label="التاريخ"
                type="date"
                required
                min={todayStr()}
                dir="ltr"
                value={form.dateOnly}
                onChange={handleChange('dateOnly')}
              />
              <InputField
                label="الوقت"
                type="time"
                required
                dir="ltr"
                value={form.timeOnly}
                onChange={handleChange('timeOnly')}
              />
            </div>

            <TextareaField
              label="ملاحظات خاصة (اختياري)"
              rows={3}
              maxLength={500}
              value={form.notes}
              onChange={handleChange('notes')}
              placeholder="مثال: طاولة هادئة، احتفال بعيد ميلاد..."
            />

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-gold-500 to-gold-600 px-6 py-3.5 text-sm font-bold text-obsidian-950 shadow-lg shadow-gold-600/20 transition hover:from-gold-400 hover:to-gold-500 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  جاري تسجيل الحجز...
                </>
              ) : (
                'تأكيد الحجز'
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
