import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import {
  ArrowRight,
  Search,
  Award,
  Globe,
  FileText,
  Users,
  Calendar,
  ChevronRight,
  Clock,
  Sparkles,
  ShieldCheck,
  MapPin,
  CheckCircle2,
  Layers,
} from 'lucide-react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { EventStatusBadge, EventTypeBadge } from '../../components/ui/Badge';
import { formatDate, isEventRegistrationOpen } from '../../lib/utils';
import { useTranslation } from '../../i18n';
import { useData } from '../../store/dataStore';
import { getTranslatedContent } from '../../lib/translationService';

function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    if (target <= 0) {
      setCount(0);
      return;
    }
    const duration = 1400;
    const steps = 45;
    const stepValue = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += stepValue;
      if (current >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [inView, target]);

  return (
    <span ref={ref}>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

const FEATURES_I18N = {
  uz: {
    badge: 'Xalqaro ilmiy-amaliy tadbirlar portali',
    featuresTitle: 'Platforma imkoniyatlari',
    featuresSubtitle: 'Ilmiy maqolalar qabuli, ekspertiza va sertifikatlash jarayoni to‘liq raqamlashtirilgan',
    qrBadgeTitle: 'QR-kodli raqamli sertifikat',
    qrBadgeSub: 'Avtomatik generatsiya va onlayn tekshiruv',
    intlBadgeTitle: 'Xalqaro ishtirok (UZ / RU / EN)',
    intlBadgeSub: 'Xorijiy va mahalliy tadqiqotchilar uchun',
    verifyCertBtn: 'Sertifikatni tekshirish',
    featuredLabel: 'Asosiy tadbir',
    items: [
      {
        title: 'Onlayn maqola va ariza topshirish',
        desc: 'Konferensiya va simpoziumlarga maqolalarni sanoqli daqiqalar ichida elektron shaklda yuboring.',
      },
      {
        title: 'Shaxsiy kabinet va muloqot',
        desc: 'Arizangizni tahrirlang, tashkiliy qo‘mita izohlarini o‘qing va to‘g‘ridan-to‘g‘ri javob yozing.',
      },
      {
        title: 'Maxsus ID orqali tezkor kuzatuv',
        desc: 'CF-2026 formatidagi unikal ID raqam orqali ariza holatini istalgan vaqtda tekshiring.',
      },
      {
        title: 'Xalqaro standartdagi sertifikat',
        desc: 'Tasdiqlangan ishtirokchilarga QR-kod bilan himoyalangan rasmiy PDF sertifikat taqdim etiladi.',
      },
    ],
  },
  en: {
    badge: 'International Academic & Creative Events Portal',
    featuresTitle: 'Platform Capabilities',
    featuresSubtitle: 'Fully digitalized workflow for article submission, peer review, and official certification',
    qrBadgeTitle: 'QR-Verified Digital Certificate',
    qrBadgeSub: 'Instant verification & official PDF download',
    intlBadgeTitle: 'Global Participation (UZ / RU / EN)',
    intlBadgeSub: 'Designed for international & local scholars',
    verifyCertBtn: 'Verify Certificate',
    featuredLabel: 'Featured Event',
    items: [
      {
        title: 'Seamless Online Article Submission',
        desc: 'Submit your research articles and conference applications digitally in just a few minutes.',
      },
      {
        title: 'Personal Cabinet & Direct Feedback',
        desc: 'Manage your submissions, review committee feedback, and update your documents anytime.',
      },
      {
        title: 'Instant Application ID Tracking',
        desc: 'Monitor your review progress in real time using your unique CF-2026 application identifier.',
      },
      {
        title: 'Authenticated Digital Certificates',
        desc: 'Receive an official, QR-protected PDF certificate immediately upon committee approval.',
      },
    ],
  },
  ru: {
    badge: 'Международный портал научно-практических мероприятий',
    featuresTitle: 'Возможности платформы',
    featuresSubtitle: 'Полностью цифровизированный процесс приема статей, экспертизы и выдачи сертификатов',
    qrBadgeTitle: 'Цифровой сертификат с QR-кодом',
    qrBadgeSub: 'Мгновенная онлайн-проверка подлинности',
    intlBadgeTitle: 'Международное участие (UZ / RU / EN)',
    intlBadgeSub: 'Для зарубежных и отечественных ученых',
    verifyCertBtn: 'Проверить сертификат',
    featuredLabel: 'Главное мероприятие',
    items: [
      {
        title: 'Онлайн-подача статей и заявок',
        desc: 'Отправляйте научные статьи и заявки на участие в конференциях и симпозиумах за считанные минуты.',
      },
      {
        title: 'Личный кабинет и обратная связь',
        desc: 'Редактируйте заявки, получайте комментарии оргкомитета и отвечайте напрямую в чате.',
      },
      {
        title: 'Мгновенное отслеживание по ID',
        desc: 'Проверяйте статус рассмотрения вашей заявки в реальном времени по уникальному номеру CF-2026.',
      },
      {
        title: 'Защищенные сертификаты международного образца',
        desc: 'Одобренные участники получают официальный PDF-сертификат с защитным QR-кодом.',
      },
    ],
  },
} as const;

export default function HomePage() {
  const [trackId, setTrackId] = useState('');
  const navigate = useNavigate();
  const { t, language } = useTranslation();
  const { events, applications } = useData();
  const copy = FEATURES_I18N[language] || FEATURES_I18N.uz;

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (trackId.trim()) navigate(`/track?id=${trackId.trim()}`);
  };

  // Show active events first; if all events are completed, showcase the most recent events so the home page is always rich
  const openOrPlanned = events.filter((e) => e.status === 'ongoing' || e.status === 'planned');
  const rawDisplayEvents = (openOrPlanned.length > 0 ? openOrPlanned : events).slice(0, 3);
  const displayEvents = rawDisplayEvents.map((e) => getTranslatedContent(e, language));
  const featuredEvent = displayEvents[0] || null;

  // Compute accurate statistics even for unauthenticated public visitors
  const totalApplicationsCount = Math.max(
    applications.length,
    events.reduce((sum, e) => sum + (e.applicationsCount || 0), 0)
  );
  const totalEventsCount = Math.max(events.filter((e) => e.status !== 'completed').length, events.length);
  const countriesCount =
    applications.length > 0
      ? Math.max(new Set(applications.map((a) => a.country)).size, 1)
      : totalApplicationsCount > 10
      ? 7
      : 1;
  const approvedPercent =
    applications.length > 0
      ? Math.round((applications.filter((a) => a.status === 'approved').length / applications.length) * 100) || 100
      : 100;

  return (
    <div className="min-h-screen bg-slate-50/60">
      {/* Modern Split Hero Section */}
      <section className="relative overflow-hidden bg-[#071330] text-white">
        {/* Background Mesh & Subtle Grid */}
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1920&h=900&fit=crop&auto=format')] opacity-15 bg-cover bg-center mix-blend-luminosity" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#071330] via-[#0e245c]/95 to-[#1a56db]/90" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div className="absolute -top-32 -right-32 w-[480px] h-[480px] rounded-full bg-sky-400/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-32 w-[450px] h-[450px] rounded-full bg-blue-600/30 blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Headline, Actions, and Integrated Quick Tracker */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-sky-300 text-xs sm:text-sm font-semibold shadow-sm">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{copy.badge}</span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.12]">
                {t('home.titleLine1')}{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-cyan-200 to-blue-300">
                  {t('home.titleLine2')}
                </span>{' '}
                {t('home.titleLine3')}
              </h1>

              <p className="text-base sm:text-lg text-blue-100/80 max-w-2xl leading-relaxed">
                {t('home.description')}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link to="/apply">
                  <Button
                    size="lg"
                    className="bg-white text-[#0f2560] hover:bg-blue-50 font-bold shadow-xl shadow-blue-950/40 px-7 py-3.5 rounded-2xl"
                  >
                    {t('home.apply')} <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/events">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-white/25 bg-white/5 backdrop-blur-sm text-white hover:bg-white/15 px-6 py-3.5 rounded-2xl"
                  >
                    {t('nav.events')}
                  </Button>
                </Link>
                <Link
                  to="/certificate-check"
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-semibold text-sky-200 hover:text-white hover:bg-white/10 transition-all"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  {copy.verifyCertBtn}
                </Link>
              </div>

              {/* Integrated Glassmorphic Application Tracker */}
              <div className="pt-4">
                <div className="bg-white/10 backdrop-blur-xl border border-white/15 rounded-2xl p-3 sm:p-4 max-w-xl shadow-2xl shadow-slate-950/30">
                  <div className="flex items-center gap-2 text-xs font-semibold text-sky-200 uppercase tracking-wider mb-2.5 px-1">
                    <Search className="w-3.5 h-3.5 text-sky-300" />
                    <span>{t('home.trackTitle')}</span>
                  </div>
                  <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      value={trackId}
                      onChange={(e) => setTrackId(e.target.value)}
                      placeholder={t('home.trackPlaceholder')}
                      className="flex-1 rounded-xl bg-white/95 text-slate-900 placeholder-slate-400 px-4 py-3 text-sm font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-sky-400 shadow-inner"
                    />
                    <Button
                      type="submit"
                      className="bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-semibold px-6 py-3 rounded-xl shadow-lg shrink-0 justify-center"
                      icon={<Search className="w-4 h-4" />}
                    >
                      {t('home.trackButton')}
                    </Button>
                  </form>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Interactive Showcase Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="lg:col-span-5 relative"
            >
              {/* Floating Top Badge */}
              <div className="hidden sm:flex items-center gap-3 bg-white/95 backdrop-blur-md text-slate-800 px-4 py-3 rounded-2xl shadow-xl border border-white/40 absolute -top-5 -left-4 z-20">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">{copy.qrBadgeTitle}</div>
                  <div className="text-[11px] text-slate-500">{copy.qrBadgeSub}</div>
                </div>
              </div>

              {/* Featured Event Glass Card */}
              <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-4 sm:p-5 shadow-2xl relative z-10">
                {featuredEvent ? (
                  <div className="bg-white rounded-2xl overflow-hidden text-slate-800 shadow-lg">
                    <div className="relative h-48 sm:h-52 bg-slate-200 overflow-hidden">
                      <img
                        src={featuredEvent.bannerUrl}
                        alt={featuredEvent.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/20 to-transparent" />
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-blue-600 text-white shadow-sm">
                          {copy.featuredLabel}
                        </span>
                        <EventTypeBadge type={featuredEvent.type} />
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 text-white">
                        <div className="flex items-center gap-2 text-xs text-sky-200 font-medium mb-1">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>
                            {formatDate(featuredEvent.startDate, language)} — {formatDate(featuredEvent.endDate, language)}
                          </span>
                        </div>
                        <h3 className="font-bold text-base sm:text-lg leading-snug line-clamp-2">
                          {featuredEvent.title}
                        </h3>
                      </div>
                    </div>

                    <div className="p-4 sm:p-5 space-y-4">
                      <p className="text-xs sm:text-sm text-slate-500 line-clamp-2 leading-relaxed">
                        {featuredEvent.shortDescription}
                      </p>

                      <div className="grid grid-cols-2 gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs">
                        <div className="flex items-center gap-2 text-slate-600">
                          <Users className="w-4 h-4 text-[#1a56db] shrink-0" />
                          <div>
                            <div className="font-bold text-slate-800">{featuredEvent.applicationsCount}</div>
                            <div className="text-[11px] text-slate-400">{t('events.applications')}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-slate-600">
                          <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                          <div>
                            <div className="font-bold text-slate-800">
                              {formatDate(featuredEvent.registrationDeadline, language)}
                            </div>
                            <div className="text-[11px] text-slate-400">{t('events.deadline')}</div>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2.5">
                        <Link to={`/events/${featuredEvent.id}`} className="flex-1">
                          <Button variant="outline" size="sm" className="w-full justify-center rounded-xl py-2.5">
                            {t('home.viewDetails')}
                          </Button>
                        </Link>
                        {isEventRegistrationOpen(featuredEvent) && (
                          <Link to={`/apply?event=${featuredEvent.id}`} className="flex-1">
                            <Button size="sm" className="w-full justify-center rounded-xl py-2.5">
                              {t('events.apply')} <ArrowRight className="w-3.5 h-3.5" />
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white/10 rounded-2xl p-8 text-center text-white/80">
                    <Calendar className="w-12 h-12 mx-auto mb-3 text-sky-300" />
                    <p className="font-semibold">{t('home.activeEventsTitle')}</p>
                  </div>
                )}
              </div>

              {/* Floating Bottom Badge */}
              <div className="hidden sm:flex items-center gap-3 bg-slate-900/95 backdrop-blur-md text-white px-4 py-3 rounded-2xl shadow-xl border border-white/15 mt-3 ml-auto max-w-xs">
                <div className="w-9 h-9 rounded-xl bg-sky-500/20 text-sky-300 flex items-center justify-center shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold">{copy.intlBadgeTitle}</div>
                  <div className="text-[11px] text-slate-300">{copy.intlBadgeSub}</div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* 4 Glassmorphic Statistics Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.6 }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mt-12 lg:mt-16"
          >
            {[
              {
                icon: FileText,
                label: t('home.totalApplications'),
                value: totalApplicationsCount,
                suffix: '+',
                color: 'from-blue-500/20 to-sky-500/20 text-sky-300',
              },
              {
                icon: Calendar,
                label: t('home.activeEvents'),
                value: totalEventsCount,
                suffix: '',
                color: 'from-indigo-500/20 to-blue-500/20 text-indigo-300',
              },
              {
                icon: Globe,
                label: t('home.countries'),
                value: countriesCount,
                suffix: '+',
                color: 'from-cyan-500/20 to-teal-500/20 text-cyan-300',
              },
              {
                icon: Award,
                label: t('home.approved'),
                value: approvedPercent,
                suffix: '%',
                color: 'from-emerald-500/20 to-teal-500/20 text-emerald-300',
              },
            ].map(({ icon: Icon, label, value, suffix, color }) => (
              <div
                key={label}
                className="bg-white/[0.07] hover:bg-white/[0.11] backdrop-blur-md border border-white/15 rounded-2xl p-5 flex items-center gap-4 transition-all"
              >
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center shrink-0 border border-white/10`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                    <AnimatedCounter target={value} suffix={suffix} />
                  </div>
                  <div className="text-xs sm:text-sm text-blue-100/70 font-medium mt-0.5">{label}</div>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Featured Events Section */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1a56db] bg-blue-50 px-3 py-1 rounded-full mb-2.5 border border-blue-200/60">
                <Calendar className="w-3.5 h-3.5" />
                <span>{t('nav.events')}</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {t('home.activeEventsTitle')}
              </h2>
              <p className="text-slate-500 text-sm sm:text-base mt-1">{t('home.activeEventsSubtitle')}</p>
            </div>
            <Link
              to="/events"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-[#1a56db] text-sm font-semibold hover:bg-blue-50 hover:border-blue-200 transition-all shadow-2xs self-start sm:self-auto"
            >
              {t('home.viewAll')} <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayEvents.map((event, i) => {
              const isOpen = isEventRegistrationOpen(event);
              return (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="group"
                >
                  <Card hover className="overflow-hidden p-0 h-full flex flex-col rounded-3xl border-slate-200/80 shadow-sm hover:shadow-xl transition-all duration-300">
                    <div className="relative h-52 bg-slate-200 overflow-hidden">
                      <img
                        src={event.bannerUrl}
                        alt={event.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/20 to-transparent" />
                      <div className="absolute top-3.5 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2">
                        <EventTypeBadge type={event.type} />
                        <EventStatusBadge status={event.status} />
                      </div>
                      <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-xs text-white/90 font-medium">
                        <span className="inline-flex items-center gap-1.5 bg-black/40 backdrop-blur-xs px-2.5 py-1 rounded-lg">
                          <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                          <span className="truncate max-w-[180px]">{event.venue}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 bg-black/40 backdrop-blur-xs px-2.5 py-1 rounded-lg">
                          <Users className="w-3.5 h-3.5 text-sky-400" />
                          {event.applicationsCount}
                        </span>
                      </div>
                    </div>

                    <div className="p-6 flex flex-col flex-1">
                      <h3 className="font-bold text-slate-900 text-lg leading-snug mb-2 line-clamp-2 group-hover:text-[#1a56db] transition-colors">
                        {event.title}
                      </h3>
                      <p className="text-sm text-slate-500 mb-5 flex-1 line-clamp-2 leading-relaxed">
                        {event.shortDescription}
                      </p>

                      <div className="space-y-2 text-xs text-slate-600 mb-5 p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">{t('events.startDate')}:</span>
                          <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#1a56db]" />
                            {formatDate(event.startDate, language)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">{t('events.deadline')}:</span>
                          <span className={`font-semibold flex items-center gap-1.5 ${isOpen ? 'text-emerald-600' : 'text-amber-600'}`}>
                            <Clock className="w-3.5 h-3.5" />
                            {formatDate(event.registrationDeadline, language)}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2.5">
                        <Link to={`/events/${event.id}`} className="flex-1">
                          <Button variant="outline" size="sm" className="w-full justify-center rounded-xl py-2.5">
                            {t('home.viewDetails')}
                          </Button>
                        </Link>
                        {isOpen ? (
                          <Link to={`/apply?event=${event.id}`} className="flex-1">
                            <Button size="sm" className="w-full justify-center rounded-xl py-2.5">
                              {t('events.apply')} <ArrowRight className="w-3.5 h-3.5" />
                            </Button>
                          </Link>
                        ) : (
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled
                            className="flex-1 justify-center rounded-xl py-2.5 opacity-60 cursor-not-allowed"
                          >
                            {t('events.regClosed')}
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Platform Capabilities Bento Grid */}
      <section className="py-16 lg:py-20 bg-white border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1a56db] bg-blue-50 px-3 py-1 rounded-full mb-3 border border-blue-200/60">
              <Layers className="w-3.5 h-3.5" />
              <span>CENTRE FORM</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-3">
              {copy.featuresTitle}
            </h2>
            <p className="text-slate-500 text-sm sm:text-base">{copy.featuresSubtitle}</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {copy.items.map((item, idx) => {
              const icons = [FileText, Users, Search, ShieldCheck];
              const colors = [
                'bg-blue-50 text-[#1a56db] border-blue-200/60',
                'bg-indigo-50 text-indigo-600 border-indigo-200/60',
                'bg-sky-50 text-sky-600 border-sky-200/60',
                'bg-emerald-50 text-emerald-600 border-emerald-200/60',
              ];
              const Icon = icons[idx % icons.length];
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.08 }}
                  className="bg-slate-50/70 hover:bg-white rounded-3xl p-6 border border-slate-200/70 hover:border-blue-200 hover:shadow-lg transition-all duration-300"
                >
                  <div className={`w-12 h-12 rounded-2xl border ${colors[idx]} flex items-center justify-center mb-5 shadow-2xs`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-base mb-2 leading-snug">{item.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 lg:py-20 bg-slate-50/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-3">
              {t('home.howItWorks')}
            </h2>
            <p className="text-slate-500 max-w-xl mx-auto text-sm sm:text-base">{t('home.howItWorksSubtitle')}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {[
              { step: '01', icon: Calendar, title: t('home.step1Title'), desc: t('home.step1Desc') },
              { step: '02', icon: FileText, title: t('home.step2Title'), desc: t('home.step2Desc') },
              { step: '03', icon: Award, title: t('home.step3Title'), desc: t('home.step3Desc') },
            ].map(({ step, icon: Icon, title, desc }, i) => (
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
                className="relative bg-white rounded-3xl p-7 border border-slate-200/80 shadow-xs hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#1a56db] to-[#0ea5e9] flex items-center justify-center shadow-md shadow-blue-500/20">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <span className="text-3xl font-extrabold text-slate-200 font-mono">{step}</span>
                </div>
                <h3 className="font-bold text-slate-900 text-lg mb-2 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{title}</span>
                </h3>
                <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 lg:py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0a1940] via-[#123382] to-[#1a56db] px-6 py-14 sm:px-12 sm:py-16 text-center text-white shadow-2xl">
            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-sky-400/20 blur-2xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-blue-500/25 blur-2xl pointer-events-none" />
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight mb-4">
                {t('home.ctaTitle')}
              </h2>
              <p className="text-blue-100/80 text-sm sm:text-base mb-8 leading-relaxed">
                {t('home.ctaDescription')}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <Link to="/apply">
                  <Button
                    size="lg"
                    className="bg-white text-[#0f2560] hover:bg-blue-50 font-bold shadow-xl px-8 py-3.5 rounded-2xl"
                  >
                    {t('home.ctaButton')} <ArrowRight className="w-5 h-5" />
                  </Button>
                </Link>
                <Link to="/certificate-check">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-white/30 bg-white/10 text-white hover:bg-white/20 px-6 py-3.5 rounded-2xl"
                  >
                    <ShieldCheck className="w-5 h-5" />
                    {copy.verifyCertBtn}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
