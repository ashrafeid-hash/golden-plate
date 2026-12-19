import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShieldCheck, Loader2, UtensilsCrossed, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../api/client';
import { InputField } from '../../components/UI';

export const AdminLoginPage = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from?.pathname || '/admin';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(username.trim(), password);
      showToast('مرحباً بك في لوحة الإدارة');
      navigate(from, { replace: true });
    } catch (err) {
      showToast(getErrorMessage(err, 'اسم المستخدم أو كلمة المرور غير صحيحة'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[radial-gradient(ellipse_at_top,_rgba(201,154,69,0.18),_transparent_55%)] bg-obsidian-900 px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-obsidian-700 bg-obsidian-850 p-8 shadow-2xl">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-gold-500/40 bg-gold-500/15 text-gold-400">
            <UtensilsCrossed className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-cream-50">تسجيل دخول الإدارة</h1>
          <p className="mt-1 text-sm text-taupe-400">لوحة تحكم مطعم الطبق الذهبي</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <InputField
            label="اسم المستخدم"
            required
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="admin"
            dir="ltr"
          />
          <InputField
            label="كلمة المرور"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            dir="ltr"
          />

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-gold-500 to-gold-600 px-5 py-3 text-sm font-bold text-obsidian-950 shadow-lg shadow-gold-600/20 transition hover:from-gold-400 hover:to-gold-500 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                جاري التحقق...
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4" />
                دخول
              </>
            )}
          </button>
        </form>

        <Link
          to="/"
          className="mt-6 flex items-center justify-center gap-1.5 text-xs font-semibold text-taupe-400 transition hover:text-gold-300"
        >
          <ArrowRight className="h-3.5 w-3.5" />
          العودة إلى الموقع الرئيسي
        </Link>
      </div>
    </div>
  );
};
