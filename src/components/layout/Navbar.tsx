import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, Globe, LogIn, UserCheck, LogOut, ShieldCheck } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useTranslation, LANGUAGE_LABELS, type Language } from '../../i18n';
import { useAuth } from '../../store/authStore';
import { logoBase64 as logoImage } from '../../assets/logo';

const NAV_LINKS = [
  { to: '/', key: 'nav.home' },
  { to: '/events', key: 'nav.events' },
  { to: '/apply', key: 'nav.apply' },
  { to: '/track', key: 'nav.track' },
  { to: '/certificate-check', key: 'certCheck.title' },
  { to: '/faq', key: 'nav.faq' },
] as const;

const LANGUAGES: Language[] = ['uz', 'ru', 'en'];

export default function Navbar() {
  const { isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const location = useLocation();
  const { t, language, setLanguage } = useTranslation();

  return (
    <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-200/70 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between min-h-[76px] sm:min-h-[82px] gap-3">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 min-w-0 py-2 group">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-slate-50 border border-slate-200/70 p-1.5 flex items-center justify-center shrink-0 group-hover:border-blue-300 group-hover:bg-blue-50/40 transition-all shadow-2xs">
              <img src={logoImage} alt="Logo" className="w-full h-full object-contain" />
            </div>
            <div className="hidden sm:block min-w-0">
              <div className="text-[11px] sm:text-[12.5px] font-bold text-[#152c63] leading-[1.35] max-w-[240px] xl:max-w-[290px] tracking-tight">
                {t('brand.subtitle')}
              </div>
            </div>
          </Link>

          {/* Desktop Navigation Pills */}
          <div className="hidden lg:flex items-center gap-1 bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/60 shrink-0">
            {NAV_LINKS.map((link) => {
              const active = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={cn(
                    'px-3.5 py-2 text-[13px] font-semibold rounded-xl transition-all whitespace-nowrap',
                    active
                      ? 'bg-white text-[#1a56db] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  )}
                >
                  {t(link.key)}
                </Link>
              );
            })}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Language Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangOpen(!langOpen)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-100 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                <Globe className="w-4 h-4 text-[#1a56db]" />
                <span>{LANGUAGE_LABELS[language]}</span>
                <ChevronDown className={cn('w-3.5 h-3.5 text-slate-400 transition-transform', langOpen && 'rotate-180')} />
              </button>

              {langOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setLangOpen(false)} />
                  <div className="absolute right-0 mt-2 w-36 rounded-2xl bg-white border border-slate-200/90 shadow-xl py-1.5 z-50">
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => {
                          setLanguage(lang);
                          setLangOpen(false);
                        }}
                        className={cn(
                          'w-full text-left px-4 py-2 text-sm transition-colors flex items-center justify-between cursor-pointer',
                          language === lang
                            ? 'bg-blue-50/80 text-[#1a56db] font-semibold'
                            : 'text-slate-600 hover:bg-slate-50'
                        )}
                      >
                        <span>{LANGUAGE_LABELS[lang]}</span>
                        {language === lang && <span className="w-1.5 h-1.5 rounded-full bg-[#1a56db]" />}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Auth Buttons */}
            <div className="hidden sm:flex items-center gap-2">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/cabinet"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-50 text-[#1a56db] border border-blue-200/70 rounded-xl text-sm font-semibold hover:bg-blue-100/80 transition-all"
                  >
                    <UserCheck className="w-4 h-4" />
                    {t('nav.cabinet')}
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      window.location.href = '/';
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 text-slate-600 rounded-xl text-sm font-medium hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                    title={t('nav.logout')}
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="hidden xl:inline">{t('nav.logout')}</span>
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-[#1a56db] to-[#2563eb] text-white rounded-xl text-sm font-semibold hover:from-[#1648c0] hover:to-[#1d4ed8] transition-all shadow-md shadow-blue-600/20"
                >
                  <LogIn className="w-4 h-4" />
                  {t('nav.login')}
                </Link>
              )}
            </div>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-1.5 shadow-lg">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'block px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors',
                location.pathname === link.to ? 'bg-blue-50 text-[#1a56db]' : 'text-slate-600 hover:bg-slate-50'
              )}
            >
              {t(link.key)}
            </Link>
          ))}

          <div className="pt-3 mt-2 border-t border-slate-100 flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to="/cabinet"
                  onClick={() => setMobileOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-blue-50 text-[#1a56db] rounded-xl text-sm font-semibold"
                >
                  <UserCheck className="w-4 h-4" />
                  {t('nav.cabinet')}
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                    window.location.href = '/';
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-sm font-semibold"
                >
                  <LogOut className="w-4 h-4" />
                  {t('nav.logout')}
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#1a56db] text-white rounded-xl text-sm font-semibold shadow-sm"
              >
                <LogIn className="w-4 h-4" />
                {t('nav.login')}
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
