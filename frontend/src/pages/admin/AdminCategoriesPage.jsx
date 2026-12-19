import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, FolderKanban } from 'lucide-react';
import { categoryApi, getErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { EmptyState, InputField, Modal, Spinner, TextareaField } from '../../components/UI';

export const AdminCategoriesPage = () => {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await categoryApi.getAll();
      setCategories(Array.isArray(data?.data) ? data.data : []);
    } catch (err) {
      showToast(getErrorMessage(err, 'تعذر تحميل الأقسام'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', description: '' });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({ name: cat.name || '', description: cat.description || '' });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await categoryApi.update(editing._id, form);
        showToast('تم تحديث القسم');
      } else {
        await categoryApi.create(form);
        showToast('تم إضافة القسم');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(getErrorMessage(err, 'تعذر حفظ القسم'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا القسم؟')) return;
    try {
      await categoryApi.remove(id);
      showToast('تم حذف القسم');
      load();
    } catch (err) {
      showToast(getErrorMessage(err, 'تعذر حذف القسم'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-cream-50">إدارة الأقسام</h1>
          <p className="mt-1 text-sm text-taupe-400">تنظيم أصناف القائمة في أقسام واضحة.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-4 py-2.5 text-sm font-bold text-obsidian-950 transition hover:bg-gold-400"
        >
          <Plus className="h-4 w-4" />
          إضافة قسم
        </button>
      </div>

      {loading ? (
        <Spinner />
      ) : categories.length === 0 ? (
        <EmptyState icon={FolderKanban} title="لا توجد أقسام بعد" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="flex flex-col rounded-2xl border border-obsidian-700 bg-obsidian-850 p-5"
            >
              <h3 className="text-lg font-bold text-cream-100">{cat.name}</h3>
              <p className="mt-1.5 flex-1 text-sm text-taupe-400">
                {cat.description || 'بدون وصف'}
              </p>
              <div className="mt-4 flex gap-2 border-t border-obsidian-700 pt-3">
                <button
                  type="button"
                  onClick={() => openEdit(cat)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-obsidian-700 py-2 text-xs font-semibold text-cream-100 hover:border-gold-500/40 hover:text-gold-300"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  تعديل
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cat._id)}
                  className="inline-flex items-center justify-center rounded-xl border border-obsidian-700 px-3 py-2 text-rose-300 hover:border-rose-500/40 hover:bg-rose-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'تعديل القسم' : 'إضافة قسم جديد'}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <InputField
            label="اسم القسم"
            required
            maxLength={100}
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          />
          <TextareaField
            label="الوصف (اختياري)"
            rows={3}
            maxLength={500}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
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
