import { Link } from 'react-router-dom';
import { UtensilsCrossed, MapPin, Phone, Clock } from 'lucide-react';

export const Footer = () => (
  <footer className="mt-20 border-t border-obsidian-700/80 bg-obsidian-950">
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
      <div>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold-500/40 bg-gold-500/10 text-gold-400">
            <UtensilsCrossed className="h-5 w-5" />
          </div>
          <div>
            <span
              className="block text-base font-bold tracking-wider text-cream-50"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              GOLDEN PLATE
            </span>
            <span className="block text-xs text-gold-400">الطبق الذهبي</span>
          </div>
        </div>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-taupe-400">
          نقدّم لك مزيجًا متقنًا من النكهات الأصيلة والضيافة الراقية مع خدمة توصيل سريعة وإمكانية حجز طاولتك بسهولة.
        </p>
      </div>

      <div>
        <h3 className="text-sm font-bold text-gold-300">روابط سريعة</h3>
        <ul className="mt-4 space-y-2.5 text-sm text-taupe-300">
          <li>
            <Link to="/" className="transition hover:text-gold-300">
              الرئيسية
            </Link>
          </li>
          <li>
            <Link to="/menu" className="transition hover:text-gold-300">
              قائمة الطعام
            </Link>
          </li>
          <li>
            <Link to="/reserve" className="transition hover:text-gold-300">
              حجز طاولة أو مناسبة
            </Link>
          </li>
          <li>
            <Link to="/checkout" className="transition hover:text-gold-300">
              إتمام الطلب
            </Link>
          </li>
        </ul>
      </div>

      <div>
        <h3 className="text-sm font-bold text-gold-300">تواصل معنا</h3>
        <ul className="mt-4 space-y-3 text-sm text-taupe-300">
          <li className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 text-gold-400" />
            القاهرة، جمهورية مصر العربية
          </li>
          <li className="flex items-center gap-2.5">
            <Clock className="h-4 w-4 text-gold-400" />
            يومياً من 12:00 ظهراً حتى 12:00 منتصف الليل
          </li>
          <li className="flex items-center gap-2.5">
            <Phone className="h-4 w-4 text-gold-400" />
            <span dir="ltr">+20 100 000 0000</span>
          </li>
        </ul>
      </div>
    </div>
    <div className="border-t border-obsidian-800 py-5 text-center text-xs text-taupe-500">
      © {new Date().getFullYear()} Golden Plate — جميع الحقوق محفوظة.
    </div>
  </footer>
);
