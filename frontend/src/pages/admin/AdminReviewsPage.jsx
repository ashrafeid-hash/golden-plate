import { useEffect, useState, useCallback } from 'react';
import { Star, Trash2, MessageSquare } from 'lucide-react';
import { reviewApi, getErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { EmptyState, Pagination, Spinner } from '../../components/UI';
import { formatDate } from '../../utils/format';

export const AdminReviewsPage = () => {
  const { showToast } = useToast();
  const [reviews, setReviews] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await reviewApi.getAll({ page, limit: 10 });
      setReviews(data?.data || []);
      setPagination(data?.pagination || null);
    } catch (err) {
      showToast(getErrorMessage(err, 'تعذر تحميل التقييمات'), 'error');
    } finally {
      setLoading(false);
    }
  }, [page, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا التقييم؟')) return;
    try {
      await reviewApi.remove(id);
      showToast('تم حذف التقييم');
      load();
    } catch (err) {
      showToast(getErrorMessage(err, 'تعذر حذف التقييم'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-cream-50">إدارة التقييمات</h1>
        <p className="mt-1 text-sm text-taupe-400">مراجعة آراء العملاء وحذف التقييمات المخالفة.</p>
      </div>

      {loading ? (
        <Spinner />
      ) : reviews.length === 0 ? (
        <EmptyState icon={MessageSquare} title="لا توجد تقييمات حتى الآن" />
      ) : (
        <div className="space-y-3">
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="flex flex-col gap-3 rounded-2xl border border-obsidian-700 bg-obsidian-850 p-5 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-bold text-cream-100">{rev.customerName}</span>
                  <span className="text-xs text-taupe-400" dir="ltr">
                    {rev.customerPhone}
                  </span>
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
                <p className="text-xs font-semibold text-gold-400">
                  الطبق: {rev.productId?.name || '—'}
                </p>
                <p className="text-sm text-taupe-200">{rev.comment}</p>
                <span className="block text-xs text-taupe-500">{formatDate(rev.createdAt)}</span>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(rev._id)}
                className="inline-flex items-center gap-1.5 self-start rounded-xl border border-obsidian-700 px-3 py-2 text-xs font-semibold text-rose-300 hover:border-rose-500/40 hover:bg-rose-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                حذف
              </button>
            </div>
          ))}
          <Pagination pagination={pagination} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
};
