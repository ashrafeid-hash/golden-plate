import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, UtensilsCrossed, Search } from 'lucide-react';
import { categoryApi, productApi, getErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import {
  EmptyState,
  InputField,
  Modal,
  Pagination,
  Spinner,
  TextareaField,
} from '../../components/UI';
import { formatPrice, safeImageUrl } from '../../utils/format';

const emptyForm = () => ({
  name: '',
  description: '',
  itemImage: '',
  discount: 0,
  categoryId: '',
  ingredients: '',
  priceList: [{ size: 'وسط', price: '' }],
});

export const AdminProductsPage = () => {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (search.trim()) params.search = search.trim();
      const { data } = await productApi.getAll(params);
      setProducts(data?.data || []);
      setPagination(data?.pagination || null);
    } catch (err) {
      showToast(getErrorMessage(err, 'تعذر تحميل الأطباق'), 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search, showToast]);

  useEffect(() => {
    categoryApi
      .getAll()
      .then((res) => setCategories(Array.isArray(res.data?.data) ? res.data.data : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(loadProducts, 250);
    return () => clearTimeout(t);
  }, [loadProducts]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm(), categoryId: categories[0]?._id || '' });
    setModalOpen(true);
  };

  const openEdit = (prod) => {
    setEditing(prod);
    setForm({
      name: prod.name || '',
      description: prod.description || '',
      itemImage: prod.itemImage || '',
      discount: prod.discount || 0,
      categoryId: prod.categoryId?._id || prod.categoryId || '',
      ingredients: prod.ingredients || '',
      priceList:
        prod.priceList?.length > 0
          ? prod.priceList.map((p) => ({ size: p.size, price: p.price }))
          : [{ size: 'وسط', price: '' }],
    });
    setModalOpen(true);
  };

  const updatePriceRow = (idx, field, value) => {
    setForm((prev) => ({
      ...prev,
      priceList: prev.priceList.map((row, i) => (i === idx ? { ...row, [field]: value } : row)),
    }));
  };

  const addPriceRow = () => {
    setForm((prev) => ({
      ...prev,
      priceList: [...prev.priceList, { size: '', price: '' }],
    }));
  };

  const removePriceRow = (idx) => {
    setForm((prev) => ({
      ...prev,
      priceList: prev.priceList.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        itemImage: form.itemImage.trim(),
        discount: Number(form.discount || 0),
        categoryId: form.categoryId,
        ingredients: form.ingredients.trim(),
        priceList: form.priceList.map((r) => ({
          size: r.size.trim(),
          price: Number(r.price),
        })),
      };

      if (editing) {
        await productApi.update(editing._id, payload);
        showToast('تم تحديث الطبق');
      } else {
        await productApi.create(payload);
        showToast('تم إضافة الطبق');
      }
      setModalOpen(false);
      loadProducts();
    } catch (err) {
      showToast(getErrorMessage(err, 'تعذر حفظ الطبق'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا الطبق؟')) return;
    try {
      await productApi.remove(id);
      showToast('تم حذف الطبق');
      loadProducts();
    } catch (err) {
      showToast(getErrorMessage(err, 'تعذر حذف الطبق'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-cream-50">إدارة الأطباق</h1>
          <p className="mt-1 text-sm text-taupe-400">إضافة وتعديل وحذف الأطباق والأحجام والخصومات.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-4 py-2.5 text-sm font-bold text-obsidian-950 transition hover:bg-gold-400"
        >
          <Plus className="h-4 w-4" />
          إضافة طبق
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-taupe-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="ابحث باسم الطبق..."
          className="w-full rounded-xl border border-obsidian-700 bg-obsidian-850 py-2.5 pr-10 pl-3.5 text-sm text-cream-100 placeholder-taupe-500 outline-none focus:border-gold-500"
        />
      </div>

      {loading ? (
        <Spinner />
      ) : products.length === 0 ? (
        <EmptyState icon={UtensilsCrossed} title="لا توجد أطباق مطابقة" />
      ) : (
        <div className="rounded-2xl border border-obsidian-700 bg-obsidian-850 p-4">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b border-obsidian-700 text-xs text-taupe-400">
                  <th className="px-3 py-3 font-semibold">الطبق</th>
                  <th className="px-3 py-3 font-semibold">القسم</th>
                  <th className="px-3 py-3 font-semibold">الأسعار</th>
                  <th className="px-3 py-3 font-semibold">الخصم</th>
                  <th className="px-3 py-3 font-semibold">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-obsidian-800">
                {products.map((prod) => {
                  const img = safeImageUrl(prod.itemImage);
                  return (
                    <tr key={prod._id} className="hover:bg-obsidian-800/40">
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-obsidian-800">
                            {img ? (
                              <img src={img} alt={prod.name} className="h-full w-full object-cover" />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-gold-500/40">
                                <UtensilsCrossed className="h-5 w-5" />
                              </div>
                            )}
                          </div>
                          <div>
                            <span className="font-bold text-cream-100">{prod.name}</span>
                            <span className="block max-w-xs truncate text-xs text-taupe-400">
                              {prod.description || '—'}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-taupe-300">{prod.categoryId?.name || '—'}</td>
                      <td className="px-3 py-3 text-xs text-gold-300">
                        {prod.priceList?.map((p) => `${p.size}: ${formatPrice(p.price)}`).join(' • ')}
                      </td>
                      <td className="px-3 py-3">
                        {prod.discount > 0 ? (
                          <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-bold text-rose-300">
                            {prod.discount}%
                          </span>
                        ) : (
                          <span className="text-xs text-taupe-500">—</span>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(prod)}
                            className="rounded-lg border border-obsidian-700 p-1.5 text-taupe-300 hover:border-gold-500/40 hover:text-gold-300"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(prod._id)}
                            className="rounded-lg border border-obsidian-700 p-1.5 text-taupe-300 hover:border-rose-500/40 hover:text-rose-300"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'تعديل الطبق' : 'إضافة طبق جديد'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <InputField
              label="اسم الطبق"
              required
              minLength={2}
              maxLength={100}
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-cream-200">
                القسم <span className="text-gold-400">*</span>
              </span>
              <select
                required
                value={form.categoryId}
                onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value }))}
                className="w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3.5 py-2.5 text-sm text-cream-100 outline-none focus:border-gold-500"
              >
                <option value="">اختر القسم</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <InputField
              label="رابط الصورة (HTTPS فقط أو مسار نسبي)"
              type="text"
              dir="ltr"
              value={form.itemImage}
              onChange={(e) => setForm((p) => ({ ...p, itemImage: e.target.value }))}
              placeholder="https://example.com/dish.jpg"
            />
            <InputField
              label="نسبة الخصم (%)"
              type="number"
              min={0}
              max={100}
              step="0.5"
              value={form.discount}
              onChange={(e) => setForm((p) => ({ ...p, discount: e.target.value }))}
            />
          </div>

          <TextareaField
            label="الوصف"
            rows={2}
            maxLength={1000}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          />
          <TextareaField
            label="المكونات"
            rows={2}
            maxLength={1000}
            value={form.ingredients}
            onChange={(e) => setForm((p) => ({ ...p, ingredients: e.target.value }))}
          />

          <div className="space-y-2 rounded-xl border border-obsidian-700 bg-obsidian-900/70 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-cream-100">الأحجام والأسعار</span>
              <button
                type="button"
                onClick={addPriceRow}
                className="text-xs font-bold text-gold-400 hover:text-gold-300"
              >
                + إضافة حجم
              </button>
            </div>
            {form.priceList.map((row, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  required
                  placeholder="الحجم (مثال: كبير)"
                  value={row.size}
                  onChange={(e) => updatePriceRow(idx, 'size', e.target.value)}
                  className="flex-1 rounded-xl border border-obsidian-700 bg-obsidian-950 px-3 py-2 text-sm text-cream-100 outline-none focus:border-gold-500"
                />
                <input
                  type="number"
                  required
                  min={0}
                  step="0.01"
                  placeholder="السعر"
                  value={row.price}
                  onChange={(e) => updatePriceRow(idx, 'price', e.target.value)}
                  className="w-32 rounded-xl border border-obsidian-700 bg-obsidian-950 px-3 py-2 text-sm text-cream-100 outline-none focus:border-gold-500"
                />
                {form.priceList.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removePriceRow(idx)}
                    className="rounded-xl border border-obsidian-700 px-3 text-rose-300 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-xl bg-gold-500 py-3 text-sm font-bold text-obsidian-950 hover:bg-gold-400 disabled:opacity-60"
          >
            {saving ? 'جاري الحفظ...' : 'حفظ الطبق'}
          </button>
        </form>
      </Modal>
    </div>
  );
};
