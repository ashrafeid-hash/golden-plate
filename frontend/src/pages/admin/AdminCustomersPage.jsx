import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Users, Search } from 'lucide-react';
import { customerApi, getErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { EmptyState, InputField, Modal, Pagination, Spinner } from '../../components/UI';

export const AdminCustomersPage = () => {
  const { showToast } = useToast();
  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '' });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10, sort };
      if (search.trim()) params.search = search.trim();
      const { data } = await customerApi.getAll(params);
      setCustomers(data?.data || []);
      setPagination(data?.pagination || null);
    } catch (err) {
      showToast(getErrorMessage(err, 'تعذر تحميل العملاء'), 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search, sort, showToast]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', phone: '' });
    setModalOpen(true);
  };

  const openEdit = (cust) => {
    setEditing(cust);
    setForm({ name: cust.name || '', phone: cust.phone || '' });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await customerApi.update(editing._id, form);
        showToast('تم تحديث بيانات العميل');
      } else {
        await customerApi.create(form);
        showToast('تم حفظ العميل');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(getErrorMessage(err, 'تعذر حفظ بيانات العميل'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا العميل؟')) return;
    try {
      await customerApi.remove(id);
      showToast('تم حذف العميل');
      load();
    } catch (err) {
      showToast(getErrorMessage(err, 'تعذر حذف العميل'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-cream-50">إدارة العملاء</h1>
          <p className="mt-1 text-sm text-taupe-400">عرض وبحث وتحديث بيانات العملاء المسجّلين.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-4 py-2.5 text-sm font-bold text-obsidian-950 hover:bg-gold-400"
        >
          <Plus className="h-4 w-4" />
          إضافة عميل
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-60">
          <Search className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-taupe-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="ابحث بالاسم أو رقم الهاتف..."
            className="w-full rounded-xl border border-obsidian-700 bg-obsidian-850 py-2.5 pr-10 pl-3.5 text-sm text-cream-100 placeholder-taupe-500 outline-none focus:border-gold-500"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-obsidian-700 bg-obsidian-850 px-3 py-2.5 text-sm text-cream-100 outline-none focus:border-gold-500"
        >
          <option value="newest">الأحدث</option>
          <option value="oldest">الأقدم</option>
          <option value="nameAsc">الاسم (أ - ي)</option>
          <option value="nameDesc">الاسم (ي - أ)</option>
        </select>
      </div>

      {loading ? (
        <Spinner />
      ) : customers.length === 0 ? (
        <EmptyState icon={Users} title="لا يوجد عملاء" />
      ) : (
        <div className="rounded-2xl border border-obsidian-700 bg-obsidian-850 p-4">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b border-obsidian-700 text-xs text-taupe-400">
                  <th className="px-3 py-3 font-semibold">الاسم</th>
                  <th className="px-3 py-3 font-semibold">رقم الهاتف</th>
                  <th className="px-3 py-3 font-semibold">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-obsidian-800">
                {customers.map((c) => (
                  <tr key={c._id} className="hover:bg-obsidian-800/40">
                    <td className="px-3 py-3 font-semibold text-cream-100">{c.name}</td>
                    <td className="px-3 py-3 text-gold-300" dir="ltr">
                      {c.phone}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(c)}
                          className="rounded-lg border border-obsidian-700 p-1.5 text-taupe-300 hover:border-gold-500/40 hover:text-gold-300"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(c._id)}
                          className="rounded-lg border border-obsidian-700 p-1.5 text-taupe-300 hover:border-rose-500/40 hover:text-rose-300"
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
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'تعديل عميل' : 'إضافة عميل جديد'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <InputField
            label="الاسم"
            required
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          />
          <InputField
            label="رقم الهاتف"
            required
            dir="ltr"
            value={form.phone}
            onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
          />
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-xl bg-gold-500 py-2.5 text-sm font-bold text-obsidian-950 hover:bg-gold-400 disabled:opacity-60"
          >
            {saving ? 'جاري الحفظ...' : 'حفظ'}
          </button>
        </form>
      </Modal>
    </div>
  );
};
