import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Users, Clock, ArrowRight, Sparkles } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { EventStatusBadge, EventTypeBadge } from '../../components/ui/Badge';
import { formatDate, isEventRegistrationOpen } from '../../lib/utils';
import type { EventStatus } from '../../types';
import { useTranslation } from '../../i18n';
import { useData } from '../../store/dataStore';
import { getTranslatedContent } from '../../lib/translationService';

export default function EventsPage() {
  const [activeTab, setActiveTab] = useState<EventStatus | 'all'>('all');
  const { t, language } = useTranslation();
  const { events } = useData();

  const TABS: { key: EventStatus | 'all'; labelKey: string }[] = [
    { key: 'all', labelKey: 'events.all' },
    { key: 'ongoing', labelKey: 'events.ongoing' },
    { key: 'planned', labelKey: 'events.planned' },
    { key: 'completed', labelKey: 'events.completed' },
  ];

  const filtered = (activeTab === 'all' ? events : events.filter((e) => e.status === activeTab)).map((e) =>
    getTranslatedContent(e, language)
  );

  return (
    <div className="min-h-screen bg-slate-50/70">
      {/* Header Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#071330] via-[#0e245c] to-[#1a56db] text-white py-14 sm:py-16">
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-sky-400/20 blur-3xl pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-sky-300 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>CENTRE FORM</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mb-2">{t('events.title')}</h1>
          <p className="text-blue-100/75 text-sm sm:text-base max-w-2xl">{t('events.subtitle')}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {/* Filter Tabs */}
        <div className="flex gap-1.5 mb-8 bg-white rounded-2xl p-1.5 border border-slate-200/80 shadow-xs w-fit flex-wrap">
          {TABS.map(({ key, labelKey }) => {
            const count = key === 'all' ? events.length : events.filter((e) => e.status === key).length;
            const active = activeTab === key;
            return (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  active ? 'bg-[#1a56db] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {t(labelKey)}
                <span
                  className={`ml-2 text-xs px-2 py-0.5 rounded-full ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Events Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((event, i) => {
            const isOpen = isEventRegistrationOpen(event);
            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                className="group"
              >
                <Card
                  hover
                  className="overflow-hidden p-0 h-full flex flex-col rounded-3xl border-slate-200/80 shadow-sm hover:shadow-xl transition-all duration-300"
                >
                  <div className="relative h-52 bg-slate-200 overflow-hidden shrink-0">
                    <img
                      src={event.bannerUrl}
                      alt={event.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/20 to-transparent" />
                    <div className="absolute top-3.5 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-1.5">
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
                        {event.applicationsCount} {t('events.applications')}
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

                    <div className="space-y-2 mb-5 p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-[#1a56db] shrink-0" />
                        <span className="font-medium">
                          {formatDate(event.startDate, language)} — {formatDate(event.endDate, language)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className={`w-3.5 h-3.5 shrink-0 ${isOpen ? 'text-emerald-600' : 'text-amber-500'}`} />
                        <span className={`font-semibold ${isOpen ? 'text-emerald-700' : 'text-amber-700'}`}>
                          {t('events.deadline')}: {formatDate(event.registrationDeadline, language)}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2.5">
                      <Link to={`/events/${event.id}`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full justify-center rounded-xl py-2.5">
                          {t('events.details')}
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
    </div>
  );
}
