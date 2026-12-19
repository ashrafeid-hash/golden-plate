import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Banknote,
  Users,
  UtensilsCrossed,
  CalendarCheck,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { dashboardApi, getErrorMessage } from '../../api/client';
import { Spinner, StatusBadge } from '../../components/UI';
import { ORDER_STATUS_META, formatDate, formatPrice } from '../../utils/format';
import { useToast } from '../../context/ToastContext';

const StatCard = ({ icon: Icon, label, value, sub, accent = 'text-gold-300' }) => (
  <div className="rounded-2xl border border-obsidian-700 bg-obsidian-850 p-5 transition hover:border-gold-500/35">
    <div className="flex items-start justify-between">
      <div>
        <span className="text-xs font-medium text-taupe-400">{label}</span>
        <p className={`mt-1.5 text-2xl font-extrabold ${accent}`}>{value}</p>
        {sub && <span className="mt-1 block text-xs text-taupe-500">{sub}</span>}
      </div>
      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-gold-500/25 bg-gold-500/10 text-gold-400">
        <Icon className="h-5 w-5" />
      </div>
    </div>
  </div>
);

export const AdminDashboardPage = () => {
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi
      .getOverview()
      .then((res) => setData(res.data?.data || null))
      .catch((err) => showToast(getErrorMessage(err, 'تعذر تحميل إحصائيات اللوحة'), 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  if (loading) return <Spinner label="جاري تحميل الإحصائيات..." />;
  if (!data) return null;

  const { statistics, monthlySales = [], topProducts = [], recentOrders = [] } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-cream-50">نظرة عامة</h1>
        <p className="mt-1 text-sm text-taupe-400">ملخص أداء المطعم والمبيعات خلال آخر 6 أشهر.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          icon={Banknote}
          label="إجمالي الإيرادات (الطلبات المسلّمة)"
          value={formatPrice(statistics.totalRevenue)}
          sub={`متوسط قيمة الطلب: ${formatPrice(statistics.averageOrderValue)}`}
        />
        <StatCard
          icon={ShoppingBag}
          label="إجمالي الطلبات"
          value={statistics.totalOrders}
          sub={`قيد الانتظار: ${statistics.pendingOrders} • تم التوصيل: ${statistics.deliveredOrders}`}
          accent="text-cream-50"
        />
        <StatCard
          icon={CalendarCheck}
          label="الحجوزات"
          value={statistics.totalReservations}
          sub={`بانتظار التأكيد: ${statistics.pendingReservations}`}
          accent="text-sky-300"
        />
        <StatCard
          icon={Users}
          label="العملاء المسجّلون"
          value={statistics.totalCustomers}
          accent="text-emerald-300"
        />
        <StatCard
          icon={UtensilsCrossed}
          label="عدد الأطباق"
          value={statistics.totalProducts}
          accent="text-amber-300"
        />
        <StatCard
          icon={TrendingUp}
          label="حالات الطلبات النشطة"
          value={statistics.confirmedOrders + statistics.preparingOrders + statistics.readyOrders}
          sub={`مؤكد: ${statistics.confirmedOrders} • تحضير: ${statistics.preparingOrders} • جاهز: ${statistics.readyOrders}`}
          accent="text-violet-300"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="rounded-2xl border border-obsidian-700 bg-obsidian-850 p-5 xl:col-span-8">
          <h2 className="mb-4 text-base font-bold text-cream-100">المبيعات الشهرية (آخر 6 أشهر)</h2>
          <div className="h-72 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlySales}>
                <defs>
                  <linearGradient id="goldRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C99A45" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#C99A45" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#28221C" />
                <XAxis dataKey="label" stroke="#A29587" fontSize={12} />
                <YAxis stroke="#A29587" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#15120F',
                    borderColor: '#3A3229',
                    borderRadius: '12px',
                    color: '#F5EFE6',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="الإيرادات (ج.م)"
                  stroke="#D8AE5E"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#goldRev)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-obsidian-700 bg-obsidian-850 p-5 xl:col-span-4">
          <h2 className="mb-4 text-base font-bold text-cream-100">الأكثر مبيعاً</h2>
          {topProducts.length === 0 ? (
            <p className="py-10 text-center text-sm text-taupe-400">لا توجد مبيعات مكتملة بعد.</p>
          ) : (
            <ul className="space-y-3">
              {topProducts.map((p, idx) => (
                <li
                  key={p._id || idx}
                  className="flex items-center justify-between gap-3 rounded-xl border border-obsidian-700 bg-obsidian-900 p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gold-500/15 text-xs font-bold text-gold-300">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <span className="block truncate text-sm font-bold text-cream-100">
                        {p.productName}
                      </span>
                      <span className="text-xs text-taupe-400">{p.quantitySold} وحدة</span>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-gold-300 whitespace-nowrap">
                    {formatPrice(p.revenue)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Recent orders */}
      <div className="rounded-2xl border border-obsidian-700 bg-obsidian-850 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-cream-100">أحدث الطلبات</h2>
          <Link to="/admin/orders" className="text-xs font-semibold text-gold-400 hover:text-gold-300">
            عرض جميع الطلبات ←
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead>
              <tr className="border-b border-obsidian-700 text-xs text-taupe-400">
                <th className="pb-3 font-semibold">العميل</th>
                <th className="pb-3 font-semibold">الهاتف</th>
                <th className="pb-3 font-semibold">الإجمالي</th>
                <th className="pb-3 font-semibold">الحالة</th>
                <th className="pb-3 font-semibold">التاريخ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-obsidian-800">
              {recentOrders.map((order) => (
                <tr key={order._id} className="hover:bg-obsidian-800/40">
                  <td className="py-3 font-semibold text-cream-100">{order.customerName}</td>
                  <td className="py-3 text-taupe-300" dir="ltr">
                    {order.customerPhone}
                  </td>
                  <td className="py-3 font-bold text-gold-300">{formatPrice(order.totalAmount)}</td>
                  <td className="py-3">
                    <StatusBadge meta={ORDER_STATUS_META[order.status]} fallback={order.status} />
                  </td>
                  <td className="py-3 text-xs text-taupe-400">{formatDate(order.createdAt)}</td>
                </tr>
              ))}
              {recentOrders.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-taupe-400">
                    لا توجد طلبات حتى الآن.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
