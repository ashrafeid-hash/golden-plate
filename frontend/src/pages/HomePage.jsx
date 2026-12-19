import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CalendarCheck, Sparkles, Clock, Award, Truck, Utensils } from 'lucide-react';
import { categoryApi, productApi } from '../api/client';
import { ProductCard } from '../components/ProductCard';
import { ProductModal } from '../components/ProductModal';
import { Spinner } from '../components/UI';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const features = [
  {
    icon: Award,
    title: 'مكونات فاخرة طازجة',
    desc: 'نختار أجود المكونات يومياً لنضمن لك مذاقاً استثنائياً في كل طبق.',
  },
  {
    icon: Truck,
    title: 'توصيل سريع وآمن',
    desc: 'يصلك طلبك ساخناً وطازجاً لباب منزلك مع تتبّع واضح ودفع مرن.',
  },
  {
    icon: Clock,
    title: 'حجز فوري للطاولات',
    desc: 'اختر التاريخ والوقت وعدد الضيوف لحجز طاولتك أو مناسبتك الخاصة.',
  },
];

export const HomePage = () => {
  const { addItem, setIsOpen } = useCart();
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeProduct, setActiveProduct] = useState(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          categoryApi.getAll(),
          productApi.getAll({ page: 1, limit: 8, sort: 'newest' }),
        ]);
        if (!mounted) return;
        setCategories(Array.isArray(catRes.data?.data) ? catRes.data.data : []);
        setFeatured(Array.isArray(prodRes.data?.data) ? prodRes.data.data : []);
      } catch {
        // Show graceful fallback UI without noisy error popups on landing
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const handleQuickAdd = (product, sizeOption) => {
    if (!sizeOption) return;
    addItem(product, sizeOption, 1);
    showToast(`تمت إضافة "${product.name}" إلى السلة`);
    setIsOpen(true);
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-obsidian-800 bg-[radial-gradient(ellipse_at_top_right,_rgba(201,154,69,0.2),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(133,94,30,0.16),_transparent_60%)]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-4 py-1.5 text-xs font-semibold text-gold-300">
              <Sparkles className="h-3.5 w-3.5" />
              تجربة الضيافة الراقية في قلب القاهرة
            </span>
            <h1 className="mt-6 text-4xl leading-[1.2] font-extrabold tracking-tight text-cream-50 sm:text-5xl lg:text-6xl">
              مذاقٌ يُحكى عنه في{' '}
              <span className="bg-gradient-to-l from-gold-300 via-gold-400 to-gold-500 bg-clip-text text-transparent">
                الطبق الذهبي
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-taupe-300 sm:text-lg">
              أطباق محضّرة بشغف من أجود المكونات الطازجة — اطلب وجبتك الآن مع خيار الدفع الإلكتروني الآمن عبر Paymob أو الدفع عند الاستلام، أو احجز طاولتك بلمسة واحدة.
            </p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link
                to="/menu"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-gold-500 to-gold-600 px-6 py-3.5 text-sm font-bold text-obsidian-950 shadow-xl shadow-gold-600/20 transition hover:from-gold-400 hover:to-gold-500"
              >
                استعرض قائمة الطعام
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link
                to="/reserve"
                className="inline-flex items-center gap-2 rounded-xl border border-obsidian-600 bg-obsidian-850/80 px-6 py-3.5 text-sm font-bold text-cream-100 transition hover:border-gold-500/50 hover:text-gold-300"
              >
                <CalendarCheck className="h-4 w-4 text-gold-400" />
                احجز طاولتك الآن
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative rounded-3xl border border-gold-500/25 bg-gradient-to-br from-obsidian-800 via-obsidian-850 to-obsidian-950 p-8 shadow-2xl">
              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-gold-500/40 bg-gold-500/15 text-gold-300">
                <Utensils className="h-8 w-8" />
              </div>
              <p
                className="text-xs font-semibold tracking-[0.25em] text-gold-400 uppercase"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Golden Plate Signature
              </p>
              <h2 className="mt-2 text-2xl font-bold text-cream-50">
                أصالة المطبخ الشرقي بلمسة عصرية
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-taupe-300">
                استمتع بقائمة غنية ومتجددة تضم أشهى الأطباق الرئيسية، المقبلات، المشروبات، والحلويات المعدّة طازجاً لكل طلب.
              </p>
              <div className="mt-6 grid grid-cols-3 gap-3 border-t border-obsidian-700 pt-5 text-center">
                <div>
                  <span className="block text-xl font-extrabold text-gold-300">+{featured.length || 0}</span>
                  <span className="text-xs text-taupe-400">طبق مميز</span>
                </div>
                <div>
                  <span className="block text-xl font-extrabold text-gold-300">{categories.length || 0}</span>
                  <span className="text-xs text-taupe-400">أقسام</span>
                </div>
                <div>
                  <span className="block text-xl font-extrabold text-gold-300">12/12</span>
                  <span className="text-xs text-taupe-400">خدمة يومية</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-3">
          {features.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-obsidian-700/80 bg-obsidian-850/80 p-6 transition hover:border-gold-500/35"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-gold-500/30 bg-gold-500/10 text-gold-400">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-cream-100">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-taupe-400">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories strip */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-extrabold text-cream-50">تصفّح حسب القسم</h2>
            <Link to="/menu" className="text-sm font-semibold text-gold-400 hover:text-gold-300">
              عرض الكل ←
            </Link>
          </div>
          <div className="flex flex-wrap gap-3">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/menu?categoryId=${cat._id}`}
                className="rounded-2xl border border-obsidian-700 bg-obsidian-850 px-5 py-3 text-sm font-bold text-cream-100 transition hover:border-gold-500/50 hover:bg-gold-500/10 hover:text-gold-300"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured dishes */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-gold-400">اختيارات الشيف</span>
            <h2 className="mt-1 text-2xl font-extrabold text-cream-50 sm:text-3xl">أحدث الأطباق</h2>
          </div>
          <Link
            to="/menu"
            className="inline-flex items-center gap-1.5 rounded-xl border border-obsidian-700 bg-obsidian-850 px-4 py-2 text-xs font-bold text-cream-100 transition hover:border-gold-500/40 hover:text-gold-300"
          >
            القائمة الكاملة
            <ArrowLeft className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <Spinner />
        ) : featured.length === 0 ? (
          <div className="rounded-2xl border border-obsidian-700 bg-obsidian-850/60 p-10 text-center text-sm text-taupe-400">
            لا توجد أطباق مضافة بعد — يمكنك إضافتها من لوحة الإدارة.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onOpen={setActiveProduct}
                onQuickAdd={handleQuickAdd}
              />
            ))}
          </div>
        )}
      </section>

      <ProductModal
        product={activeProduct}
        open={Boolean(activeProduct)}
        onClose={() => setActiveProduct(null)}
      />
    </div>
  );
};
