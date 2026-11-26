import { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { apiClient as api } from '../../../api/client';
import { useAuth } from '../../../store/authStore';
import Button from '../../../components/ui/Button';
import { useTranslation } from '../../../i18n';
import { logoBase64 as logoImage } from '../../../assets/logo';

export default function RegisterPage() {
  const [showPass, setShowPass] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();
  const { t } = useTranslation();

  const registerSchema = useMemo(
    () =>
      z.object({
        email: z.string().email(t('auth.valEmailInvalid')),
        fullName: z.string().min(3, t('auth.valFullNameMin')),
        password: z.string().min(8, t('auth.valPasswordMin')),
      }),
    [t]
  );

  type RegisterFormData = z.infer<typeof registerSchema>;

  const {
    register: registerForm,
    handleSubmit: handleRegisterSubmit,
    formState: { errors: registerErrors, isSubmitting: isRegistering },
  } = useForm<RegisterFormData>({ resolver: zodResolver(registerSchema) });

  const onRegister = async (data: RegisterFormData) => {
    try {
      const res = await api.post('/accounts/register/', {
        email: data.email,
        full_name: data.fullName,
        password: data.password,
      });

      const user = res.data.user || { email: data.email, role: 'user' };
      login(user, res.data.access, res.data.refresh);

      toast.success(t('auth.registerSuccess'));
      navigate('/cabinet');
    } catch (err: any) {
      toast.error(err.response?.data?.email?.[0] || err.response?.data?.detail || t('auth.registerError'));
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center py-12 px-4 bg-gradient-to-b from-slate-50 to-blue-50/40">
      <div className="w-full max-w-md bg-white p-8 sm:p-10 shadow-xl shadow-slate-200/60 rounded-3xl border border-slate-100">
        <div className="text-center mb-7">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-blue-50/80 border border-blue-100 p-2.5 flex items-center justify-center shadow-xs">
            <img src={logoImage} alt="Logo" className="w-full h-full object-contain" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">{t('auth.registerTitle')}</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1.5">{t('auth.registerSubtitle')}</p>
        </div>

        <form onSubmit={handleRegisterSubmit(onRegister)} className="space-y-5" noValidate>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('auth.fullNameLabel')}</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                {...registerForm('fullName')}
                type="text"
                autoComplete="name"
                placeholder={t('auth.fullNamePlaceholder')}
                className="w-full border border-slate-200 bg-slate-50/50 focus:bg-white rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] transition-all"
              />
            </div>
            {registerErrors.fullName && (
              <p className="text-red-500 text-xs mt-1.5">{registerErrors.fullName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('auth.emailLabel')}</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                {...registerForm('email')}
                type="email"
                autoComplete="email"
                placeholder={t('auth.emailPlaceholder')}
                className="w-full border border-slate-200 bg-slate-50/50 focus:bg-white rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] transition-all"
              />
            </div>
            {registerErrors.email && <p className="text-red-500 text-xs mt-1.5">{registerErrors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('auth.passwordLabel')}</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                {...registerForm('password')}
                type={showPass ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder={t('auth.passwordMinPlaceholder')}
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
            {registerErrors.password && (
              <p className="text-red-500 text-xs mt-1.5">{registerErrors.password.message}</p>
            )}
          </div>

          <Button
            type="submit"
            loading={isRegistering}
            className="w-full justify-center bg-[#1a56db] hover:bg-blue-700 text-white py-3 rounded-xl font-semibold shadow-md shadow-blue-600/15 mt-2"
          >
            {t('auth.registerBtn')}
            <ArrowRight className="w-4 h-4" />
          </Button>

          <p className="pt-4 border-t border-slate-100 text-sm text-center text-slate-600">
            {t('auth.haveAccount')}{' '}
            <Link to="/login" className="text-[#1a56db] font-semibold hover:underline">
              {t('auth.loginBtn')}
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
