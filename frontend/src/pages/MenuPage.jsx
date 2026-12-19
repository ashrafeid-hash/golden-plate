import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Tag, UtensilsCrossed } from 'lucide-react';
import { categoryApi, productApi, getErrorMessage } from '../api/client';
import { ProductCard } from '../components/ProductCard';
import { ProductModal } from '../components/ProductModal';
import { EmptyState, Pagination, Spinner } from '../components/UI';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export const MenuPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addItem, setIsOpen } = useCart();
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeProduct, setActiveProduct] = useState(null);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [categoryId, setCategoryId] = useState(searchParams.get('categoryId') || '');
  const [sort, setSort] = useState('newest');
  const [discountOnly, setDiscountOnly] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    categoryApi
      .getAll()
      .then((res) => setCategories(Array.isArray(res.data?.data) ? res.data.data : []))
      .catch(() => {});
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12, sort };
      if (search.trim()) params.search = search.trim();
      if (categoryId) params.categoryId = categoryId;
      if (discountOnly) params.discountOnly = 'true';

      const { data } = await productApi.getAll(params);
      setProducts(Array.isArray(data?.data) ? data.data : []);
      setPagination(data?.pagination || null);
    } catch (err) {
      showToast(getErrorMessage(err, 'تعذر تحميل قائمة الطعام'), 'error');
    } finally {
      setLoading(false);
    }
  }, [page, sort, search, categoryId, discountOnly, showToast]);

  useEffect(() => {
    const timer = setTimeout(fetchProducts, 250);
    return () => clearTimeout(timer);
  }, [fetchProducts]);

  const handleCategoryChange = (nextId) => {
    setCategoryId(nextId);
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (nextId) next.set('categoryId', nextId);
    else next.delete('categoryId');
    setSearchParams(next, { replace: true });
  };

  const handleQuickAdd = (product, sizeOption) => {
    if (!sizeOption) return;
    addItem(product, sizeOption, 1);
    showToast(`تمت إضافة "${product.name}" إلى السلة`);
    setIsOpen(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="text-xs font-bold text-gold-400">قائمة Golden Plate</span>
        <h1 className="mt-1 text-3xl font-extrabold text-cream-50 sm:text-4xl">قائمة الطعام</h1>
        <p className="mt-2 text-sm text-taupe-400">
          ابحث عن طبقك المفضل، صفّ حسب القسم أو العروض، واضغط على أي طبق لمشاهدة المكونات والتقييمات.
        </p>
      </div>

      {/* Filters bar */}
      <div className="mb-6 space-y-4 rounded-2xl border border-obsidian-700 bg-obsidian-850 p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-taupe-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="ابحث باسم الطبق أو الوصف..."
              maxLength={100}
              className="w-full rounded-xl border border-obsidian-700 bg-obsidian-900 py-2.5 pr-10 pl-3.5 text-sm text-cream-100 placeholder-taupe-500 outline-none focus:border-gold-500"
            />
          </div>

          <div className="flex items-center gap-2 md:col-span-4">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-taupe-400" />
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-obsidian-700 bg-obsidian-900 px-3 py-2.5 text-sm text-cream-100 outline-none focus:border-gold-500"
            >
              <option value="newest">الأحدث أولاً</option>
              <option value="oldest">الأقدم أولاً</option>
              <option value="nameAsc">الاسم (أ - ي)</option>
              <option value="nameDesc">الاسم (ي - أ)</option>
              <option value="discountHigh">الأعلى خصماً</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <button
              type="button"
              onClick={() => {
                setDiscountOnly((v) => !v);
                setPage(1);
              }}
              className={`flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                discountOnly
                  ? 'border-gold-400 bg-gold-500/20 text-gold-300'
                  : 'border-obsidian-700 bg-obsidian-900 text-taupe-300 hover:border-obsidian-600'
              }`}
            >
              <Tag className="h-4 w-4" />
              العروض فقط
            </button>
          </div>
        </div>

        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2 border-t border-obsidian-700/70 pt-3">
            <button
              type="button"
              onClick={() => handleCategoryChange('')}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                !categoryId
                  ? 'bg-gold-500 text-obsidian-950'
                  : 'border border-obsidian-700 bg-obsidian-900 text-taupe-300 hover:border-gold-500/40'
              }`}
            >
              الكل
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                type="button"
                onClick={() => handleCategoryChange(cat._id)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  categoryId === cat._id
                    ? 'bg-gold-500 text-obsidian-950'
                    : 'border border-obsidian-700 bg-obsidian-900 text-taupe-300 hover:border-gold-500/40'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <Spinner />
      ) : products.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="لا توجد أطباق مطابقة"
          description="جرّب تعديل كلمات البحث أو إزالة الفلاتر لعرض جميع الأطباق المتاحة."
          action={
            <button
              type="button"
              onClick={() => {
                setSearch('');
                handleCategoryChange('');
                setDiscountOnly(false);
                setSort('newest');
              }}
              className="rounded-xl bg-gold-500 px-5 py-2.5 text-sm font-bold text-obsidian-950"
            >
              إعادة ضبط الفلاتر
            </button>
          }
        />
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onOpen={setActiveProduct}
                onQuickAdd={handleQuickAdd}
              />
            ))}
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}

      <ProductModal
        product={activeProduct}
        open={Boolean(activeProduct)}
        onClose={() => setActiveProduct(null)}
      />
    </div>
  );
};
