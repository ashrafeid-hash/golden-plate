import { Plus, UtensilsCrossed, Tag } from 'lucide-react';
import { discountedPrice, formatPrice, safeImageUrl } from '../utils/format';

export const ProductCard = ({ product, onOpen, onQuickAdd }) => {
  const img = safeImageUrl(product.itemImage);
  const firstPrice = product.priceList?.[0];
  const minPrice = product.priceList?.reduce(
    (min, item) => (item.price < min ? item.price : min),
    firstPrice?.price ?? 0
  );
  const hasDiscount = Number(product.discount) > 0;
  const finalMinPrice = discountedPrice(minPrice, product.discount);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-obsidian-700/90 bg-obsidian-850 transition duration-300 hover:-translate-y-1 hover:border-gold-500/40 hover:shadow-xl hover:shadow-black/40">
      <div
        className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-obsidian-800"
        onClick={() => onOpen(product)}
      >
        {img ? (
          <img
            src={img}
            alt={product.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-obsidian-800 to-obsidian-900 text-gold-500/40">
            <UtensilsCrossed className="h-10 w-10" />
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian-950/70 via-transparent to-transparent" />

        {hasDiscount && (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-rose-600/95 px-2.5 py-1 text-xs font-bold text-white shadow">
            <Tag className="h-3 w-3" />
            خصم {product.discount}%
          </span>
        )}

        {product.categoryId?.name && (
          <span className="absolute bottom-3 right-3 rounded-full border border-white/15 bg-black/60 px-2.5 py-0.5 text-xs font-medium text-cream-100 backdrop-blur">
            {product.categoryId.name}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3
          onClick={() => onOpen(product)}
          className="cursor-pointer text-base font-bold text-cream-100 transition group-hover:text-gold-300"
        >
          {product.name}
        </h3>
        {product.description && (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-taupe-400">
            {product.description}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            {product.priceList?.length > 1 && (
              <span className="block text-[11px] text-taupe-500">يبدأ من</span>
            )}
            <div className="flex items-baseline gap-2">
              <span className="text-base font-extrabold text-gold-300">
                {formatPrice(finalMinPrice)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-taupe-500 line-through">
                  {formatPrice(minPrice)}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => (product.priceList?.length > 1 ? onOpen(product) : onQuickAdd(product, firstPrice))}
            className="inline-flex items-center gap-1 rounded-xl border border-gold-500/40 bg-gold-500/15 px-3 py-2 text-xs font-bold text-gold-300 transition hover:bg-gold-500 hover:text-obsidian-950"
          >
            <Plus className="h-4 w-4" />
            {product.priceList?.length > 1 ? 'اختيار' : 'أضف'}
          </button>
        </div>
      </div>
    </article>
  );
};
