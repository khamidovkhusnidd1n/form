import { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { apiClient as api } from '../../../api/client';
import { useAuth } from '../../../store/authStore';
import Button from '../../../components/ui/Button';
import { useTranslation } from '../../../i18n';
import { logoBase64 as logoImage } from '../../../assets/logo';

export default function LoginPage() {
  const [showPass, setShowPass] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();
  const { t } = useTranslation();

  const schema = useMemo(
    () =>
      z.object({
        email: z.string().trim().min(1, t('auth.valLoginRequired')),
        password: z.string().min(1, t('auth.valPasswordRequired')),
      }),
    [t]
  );

  type FormData = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      const res = await api.post('/accounts/login/', {
        username: data.email.trim(),
        password: data.password,
      });

      const rawUser = res.data.user || { email: data.email, username: data.email, role: 'user' };
      const mappedUser = {
        ...rawUser,
        fullName: rawUser.full_name || rawUser.fullName || '',
        isActive: rawUser.is_active ?? rawUser.isActive ?? true,
        createdAt: rawUser.created_at || rawUser.createdAt || '',
      };

      login(mappedUser as any, res.data.access, res.data.refresh);
      toast.success(t('auth.loginSuccess'));

      if (['superadmin', 'admin', 'moderator'].includes(rawUser.role) || rawUser.is_staff || rawUser.is_superuser) {
        navigate('/admin');
      } else {
        navigate('/cabinet');
      }
    } catch {
      toast.error(t('auth.loginError'));
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center py-12 px-4 bg-gradient-to-b from-slate-50 to-blue-50/40">
      <div className="w-full max-w-md bg-white p-8 sm:p-10 shadow-xl shadow-slate-200/60 rounded-3xl border border-slate-100">
        <div className="text-center mb-7">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-blue-50/80 border border-blue-100 p-2.5 flex items-center justify-center shadow-xs">
            <img src={logoImage} alt="Logo" className="w-full h-full object-contain" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">{t('auth.loginTitle')}</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1.5">{t('auth.loginSubtitle')}</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              {t('auth.emailOrUsername')}
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                {...register('email')}
                type="text"
                autoComplete="username"
                placeholder={t('auth.emailOrUsernamePlaceholder')}
                className="w-full border border-slate-200 bg-slate-50/50 focus:bg-white rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] transition-all"
              />
            </div>
            {errors.email && <p className="text-red-500 text-xs mt-1.5">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              {t('auth.passwordLabel')}
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                {...register('password')}
                type={showPass ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder={t('auth.passwordPlaceholder')}
                className="w-full border border-slate-200 bg-slate-50/50 focus:bg-white rounded-xl pl-10 pr-10 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="text-red-500 text-xs mt-1.5">{errors.password.message}</p>}
          </div>

          <Button
            type="submit"
            loading={isSubmitting}
            className="w-full justify-center bg-[#1a56db] hover:bg-blue-700 text-white py-3 rounded-xl font-semibold shadow-md shadow-blue-600/15 mt-2"
          >
            {t('auth.loginBtn')}
            <ArrowRight className="w-4 h-4" />
          </Button>

          <p className="pt-4 border-t border-slate-100 text-sm text-center text-slate-600">
            {t('auth.noAccount')}{' '}
            <Link to="/register" className="text-[#1a56db] font-semibold hover:underline">
              {t('auth.registerLink')}
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
