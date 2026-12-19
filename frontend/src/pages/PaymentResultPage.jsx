import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, XCircle, Clock } from 'lucide-react';

export const PaymentResultPage = () => {
  const [params] = useSearchParams();
  const success = params.get('success');
  const pending = params.get('pending');
  const txnId = params.get('id');

  const isSuccess = success === 'true' && pending !== 'true';
  const isPending = pending === 'true';

  return (
    <div className="mx-auto max-w-lg px-4 py-20">
      <div className="rounded-3xl border border-obsidian-700 bg-obsidian-850 p-8 text-center shadow-2xl">
        <div
          className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl ${
            isSuccess
              ? 'bg-emerald-500/15 text-emerald-400'
              : isPending
              ? 'bg-amber-500/15 text-amber-400'
              : 'bg-rose-500/15 text-rose-400'
          }`}
        >
          {isSuccess ? (
            <CheckCircle2 className="h-9 w-9" />
          ) : isPending ? (
            <Clock className="h-9 w-9" />
          ) : (
            <XCircle className="h-9 w-9" />
          )}
        </div>

        <h1 className="text-2xl font-extrabold text-cream-50">
          {isSuccess
            ? 'تم الدفع بنجاح!'
            : isPending
            ? 'عملية الدفع قيد المعالجة'
            : 'لم تكتمل عملية الدفع'}
        </h1>
        <p className="mt-2 text-sm text-taupe-300">
          {isSuccess
            ? 'تم تأكيد معاملتك عبر Paymob وسيبدأ فريقنا فوراً في تحضير طلبك.'
            : isPending
            ? 'جاري التحقق من حالة الدفع لدى البنك، وسيتم تحديث طلبك تلقائياً.'
            : 'يمكنك المحاولة مرة أخرى أو اختيار الدفع عند الاستلام.'}
        </p>

        {txnId && (
          <div className="mt-5 rounded-xl border border-obsidian-700 bg-obsidian-900 p-3 text-xs text-taupe-400">
            رقم العملية:{' '}
            <span className="font-mono font-bold text-gold-300" dir="ltr">
              {txnId}
            </span>
          </div>
        )}

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to="/menu"
            className="rounded-xl bg-gold-500 px-5 py-2.5 text-sm font-bold text-obsidian-950 transition hover:bg-gold-400"
          >
            العودة للقائمة
          </Link>
          <Link
            to="/"
            className="rounded-xl border border-obsidian-700 bg-obsidian-900 px-5 py-2.5 text-sm font-bold text-cream-100 hover:border-gold-500/40"
          >
            الصفحة الرئيسية
          </Link>
        </div>
      </div>
    </div>
  );
};
