import { useEffect, useState, useCallback } from 'react';
import { Eye, Trash2, ShoppingBag } from 'lucide-react';
import { orderApi, getErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { EmptyState, Modal, Pagination, Spinner, StatusBadge } from '../../components/UI';
import {
  ORDER_STATUSES,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
  formatDate,
  formatPrice,
} from '../../utils/format';

export const AdminOrdersPage = () => {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await orderApi.getAll({ page, limit: 10 });
      setOrders(data?.data || []);
      setPagination(data?.pagination || null);
    } catch (err) {
      showToast(getErrorMessage(err, 'تعذر تحميل الطلبات'), 'error');
    } finally {
      setLoading(false);
    }
  }, [page, showToast]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      await orderApi.updateStatus(orderId, nextStatus);
      showToast('تم تحديث حالة الطلب');
      loadOrders();
      if (selectedOrder?._id === orderId) {
        setSelectedOrder((prev) => (prev ? { ...prev, status: nextStatus } : null));
      }
    } catch (err) {
      showToast(getErrorMessage(err, 'تعذر تحديث الحالة'), 'error');
    }
  };

  const handleDelete = async (orderId) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا الطلب نهائياً؟')) return;
    try {
      await orderApi.remove(orderId);
      showToast('تم حذف الطلب');
      setSelectedOrder(null);
      loadOrders();
    } catch (err) {
      showToast(getErrorMessage(err, 'تعذر حذف الطلب'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-cream-50">إدارة الطلبات</h1>
        <p className="mt-1 text-sm text-taupe-400">متابعة الطلبات وتحديث حالتها والتحقق من حالة الدفع.</p>
      </div>

      {loading ? (
        <Spinner />
      ) : orders.length === 0 ? (
        <EmptyState icon={ShoppingBag} title="لا توجد طلبات حالياً" />
      ) : (
        <div className="rounded-2xl border border-obsidian-700 bg-obsidian-850 p-4">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b border-obsidian-700 text-xs text-taupe-400">
                  <th className="px-3 py-3 font-semibold">العميل</th>
                  <th className="px-3 py-3 font-semibold">الهاتف</th>
                  <th className="px-3 py-3 font-semibold">الدفع</th>
                  <th className="px-3 py-3 font-semibold">الإجمالي</th>
                  <th className="px-3 py-3 font-semibold">الحالة</th>
                  <th className="px-3 py-3 font-semibold">التاريخ</th>
                  <th className="px-3 py-3 font-semibold">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-obsidian-800">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-obsidian-800/40">
                    <td className="px-3 py-3 font-semibold text-cream-100">{order.customerName}</td>
                    <td className="px-3 py-3 text-taupe-300" dir="ltr">
                      {order.customerPhone}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-col gap-1">
                        <span className="text-xs text-taupe-300">
                          {order.paymentMethod === 'Card' ? 'بطاقة' : 'نقدي'}
                        </span>
                        <StatusBadge
                          meta={PAYMENT_STATUS_META[order.paymentStatus]}
                          fallback={order.paymentStatus}
                        />
                      </div>
                    </td>
                    <td className="px-3 py-3 font-bold text-gold-300">
                      {formatPrice(order.totalAmount)}
                    </td>
                    <td className="px-3 py-3">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        className="rounded-lg border border-obsidian-700 bg-obsidian-900 px-2 py-1 text-xs font-semibold text-cream-100 outline-none focus:border-gold-500"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {ORDER_STATUS_META[st].label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-3 text-xs text-taupe-400">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="rounded-lg border border-obsidian-700 p-1.5 text-taupe-300 hover:border-gold-500/40 hover:text-gold-300"
                          title="تفاصيل الطلب"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(order._id)}
                          className="rounded-lg border border-obsidian-700 p-1.5 text-taupe-300 hover:border-rose-500/40 hover:text-rose-300"
                          title="حذف"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </div>
      )}

      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title="تفاصيل الطلب"
      >
        {selectedOrder && (
          <div className="space-y-4 text-sm">
            <div className="grid gap-3 rounded-xl border border-obsidian-700 bg-obsidian-900 p-4 sm:grid-cols-2">
              <div>
                <span className="text-xs text-taupe-400">العميل:</span>
                <p className="font-bold text-cream-100">{selectedOrder.customerName}</p>
              </div>
              <div>
                <span className="text-xs text-taupe-400">الهاتف:</span>
                <p className="font-semibold text-cream-100" dir="ltr">
                  {selectedOrder.customerPhone}
                </p>
              </div>
              <div>
                <span className="text-xs text-taupe-400">البريد:</span>
                <p className="text-cream-100" dir="ltr">
                  {selectedOrder.email || '—'}
                </p>
              </div>
              <div>
                <span className="text-xs text-taupe-400">المدينة / العنوان:</span>
                <p className="text-cream-100">
                  {selectedOrder.city} — {selectedOrder.address}
                </p>
              </div>
              {selectedOrder.notes && (
                <div className="sm:col-span-2">
                  <span className="text-xs text-taupe-400">ملاحظات:</span>
                  <p className="text-amber-200">{selectedOrder.notes}</p>
                </div>
              )}
            </div>

            <div>
              <h3 className="mb-2 font-bold text-cream-100">الأصناف</h3>
              <ul className="space-y-2">
                {selectedOrder.items?.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between rounded-xl border border-obsidian-700 bg-obsidian-900 p-3"
                  >
                    <div>
                      <span className="font-bold text-cream-100">{item.productName}</span>
                      <span className="block text-xs text-taupe-400">
                        الحجم: {item.size} × {item.quantity} ({formatPrice(item.unitPrice)})
                      </span>
                    </div>
                    <span className="font-bold text-gold-300">{formatPrice(item.totalPrice)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-1.5 rounded-xl border border-obsidian-700 bg-obsidian-900 p-4">
              <div className="flex justify-between text-taupe-300">
                <span>المجموع الفرعي</span>
                <span>{formatPrice(selectedOrder.subtotal)}</span>
              </div>
              <div className="flex justify-between text-emerald-400">
                <span>الخصم</span>
                <span>- {formatPrice(selectedOrder.discountAmount)}</span>
              </div>
              <div className="flex justify-between text-taupe-300">
                <span>التوصيل</span>
                <span>{formatPrice(selectedOrder.deliveryFee)}</span>
              </div>
              <div className="flex justify-between border-t border-obsidian-700 pt-2 text-base font-extrabold text-cream-50">
                <span>الإجمالي النهائي</span>
                <span className="text-gold-300">{formatPrice(selectedOrder.totalAmount)}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
