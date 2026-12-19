import { useEffect, useState, useCallback } from 'react';
import { CalendarCheck, Trash2 } from 'lucide-react';
import { reservationApi, getErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { EmptyState, Pagination, Spinner } from '../../components/UI';
import { RESERVATION_STATUSES, RESERVATION_STATUS_META } from '../../utils/format';

export const AdminReservationsPage = () => {
  const { showToast } = useToast();
  const [reservations, setReservations] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await reservationApi.getAll({ page, limit: 10 });
      setReservations(data?.data || []);
      setPagination(data?.pagination || null);
    } catch (err) {
      showToast(getErrorMessage(err, 'تعذر تحميل الحجوزات'), 'error');
    } finally {
      setLoading(false);
    }
  }, [page, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusChange = async (id, status) => {
    try {
      await reservationApi.updateStatus(id, status);
      showToast('تم تحديث حالة الحجز');
      load();
    } catch (err) {
      showToast(getErrorMessage(err, 'تعذر تحديث الحالة'), 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا الحجز؟')) return;
    try {
      await reservationApi.remove(id);
      showToast('تم حذف الحجز');
      load();
    } catch (err) {
      showToast(getErrorMessage(err, 'تعذر حذف الحجز'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-cream-50">إدارة الحجوزات</h1>
        <p className="mt-1 text-sm text-taupe-400">مراجعة وتأكيد حجوزات الطاولات والمناسبات.</p>
      </div>

      {loading ? (
        <Spinner />
      ) : reservations.length === 0 ? (
        <EmptyState icon={CalendarCheck} title="لا توجد حجوزات حالياً" />
      ) : (
        <div className="rounded-2xl border border-obsidian-700 bg-obsidian-850 p-4">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b border-obsidian-700 text-xs text-taupe-400">
                  <th className="px-3 py-3 font-semibold">العميل</th>
                  <th className="px-3 py-3 font-semibold">الهاتف</th>
                  <th className="px-3 py-3 font-semibold">التاريخ والوقت</th>
                  <th className="px-3 py-3 font-semibold">الضيوف</th>
                  <th className="px-3 py-3 font-semibold">العنوان</th>
                  <th className="px-3 py-3 font-semibold">الحالة</th>
                  <th className="px-3 py-3 font-semibold">حذف</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-obsidian-800">
                {reservations.map((res) => (
                  <tr key={res._id} className="hover:bg-obsidian-800/40">
                    <td className="px-3 py-3 font-semibold text-cream-100">{res.customerName}</td>
                    <td className="px-3 py-3 text-taupe-300" dir="ltr">
                      {res.customerPhone}
                    </td>
                    <td className="px-3 py-3 text-xs text-cream-200" dir="ltr">
                      {res.dateOnly} — {res.timeOnly}
                    </td>
                    <td className="px-3 py-3 font-bold text-gold-300">{res.numberOfGuests}</td>
                    <td className="max-w-xs truncate px-3 py-3 text-xs text-taupe-300">
                      {res.address}
                    </td>
                    <td className="px-3 py-3">
                      <select
                        value={res.status}
                        onChange={(e) => handleStatusChange(res._id, e.target.value)}
                        className="rounded-lg border border-obsidian-700 bg-obsidian-900 px-2 py-1 text-xs font-semibold text-cream-100 outline-none focus:border-gold-500"
                      >
                        {RESERVATION_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {RESERVATION_STATUS_META[st].label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-3">
                      <button
                        type="button"
                        onClick={() => handleDelete(res._id)}
                        className="rounded-lg border border-obsidian-700 p-1.5 text-taupe-300 hover:border-rose-500/40 hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
};
