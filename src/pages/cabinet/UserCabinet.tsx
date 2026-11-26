import { useEffect, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { apiClient as api } from '../../api/client';
import toast from 'react-hot-toast';
import { useTranslation } from '../../i18n';
import {
  MessageCircle,
  Calendar,
  FileText,
  Send,
  User,
  Edit2,
  Award,
  ExternalLink,
  ArrowRight,
  Building2,
} from 'lucide-react';
import { useAuth } from '../../store/authStore';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import { getApplicationStatusLabel, APPLICATION_STATUS_COLORS } from '../../lib/utils';
import { getCertificateUrl } from '../../lib/certificateUrl';

function formatTashkentDateTime(dateStr?: string, lang: string = 'uz'): string {
  if (!dateStr) return '';
  const localeMap: Record<string, string> = {
    uz: 'uz-UZ',
    ru: 'ru-RU',
    en: 'en-US',
  };
  try {
    return new Date(dateStr).toLocaleString(localeMap[lang] || 'uz-UZ', {
      timeZone: 'Asia/Tashkent',
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
}

export default function UserCabinet() {
  const { t, language } = useTranslation();
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyText, setReplyText] = useState<{ [key: number]: string }>({});
  const [editingApp, setEditingApp] = useState<any | null>(null);
  const [missingCertModal, setMissingCertModal] = useState(false);
  const [editData, setEditData] = useState<any>({});
  const { isAuthenticated, token } = useAuth();

  const fetchApps = () => {
    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    api
      .get('/applications/me/', {
        headers: { Authorization: 'Bearer ' + token },
      })
      .then((res) => {
        setApps(res.data.results || res.data);
      })
      .catch((err) => {
        console.error(err);
        toast.error(t('common.error'));
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    if (isAuthenticated && token) {
      fetchApps();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated, token]);

  const handleReplySubmit = async (appId: number) => {
    try {
      await api.patch(
        `/applications/me/${appId}/reply/`,
        {
          user_reply: replyText[appId],
        },
        {
          headers: { Authorization: 'Bearer ' + token },
        }
      );
      toast.success(t('cabinet.replySent'));
      setReplyText((prev) => ({ ...prev, [appId]: '' }));
      fetchApps();
    } catch {
      toast.error(t('common.error'));
    }
  };

  const handleEditSubmit = async () => {
    if (!editingApp) return;
    const formData = new FormData();
    Object.keys(editData).forEach((key) => {
      if (editData[key] !== undefined && editData[key] !== null) {
        formData.append(key, editData[key]);
      }
    });

    try {
      await api.patch(`/applications/me/${editingApp.id}/`, formData, {
        headers: {
          Authorization: 'Bearer ' + token,
          'Content-Type': 'multipart/form-data',
        },
      });
      toast.success(t('cabinet.editSuccess'));
      setEditingApp(null);
      fetchApps();
    } catch {
      toast.error(t('cabinet.editError'));
    }
  };

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50/70">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-[#0f2560] to-[#1a56db] text-white py-10 sm:py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mb-1.5">{t('cabinet.title')}</h1>
            <p className="text-white/75 text-sm">{t('cabinet.subtitle')}</p>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-2 self-start sm:self-auto bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white border border-white/20 px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
          >
            {t('cabinet.viewEvents')}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6">
        {loading ? (
          <div className="bg-white shadow-sm rounded-2xl p-14 text-center border border-slate-100 flex flex-col items-center justify-center">
            <div className="w-11 h-11 border-4 border-[#1a56db]/20 border-t-[#1a56db] rounded-full animate-spin mb-4" />
            <p className="text-slate-500 text-sm font-medium">{t('cabinet.loading')}</p>
          </div>
        ) : apps.length === 0 ? (
          <div className="bg-white shadow-sm rounded-3xl p-12 text-center border border-slate-100 flex flex-col items-center justify-center">
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-4 text-[#1a56db]">
              <FileText className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">{t('cabinet.emptyTitle')}</h3>
            <p className="text-slate-500 text-sm mb-6 max-w-sm leading-relaxed">{t('cabinet.emptyDesc')}</p>
            <Link
              to="/events"
              className="inline-flex items-center gap-2 bg-[#1a56db] text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-all shadow-md shadow-blue-600/20"
            >
              {t('cabinet.viewEvents')}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {apps.map((app: any) => {
              const certUrl = getCertificateUrl(app.certificate_pdf);
              return (
                <div
                  key={app.id}
                  className="bg-white shadow-sm hover:shadow-md transition-shadow rounded-2xl p-6 border border-slate-200/80"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-100">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-blue-50 text-[#1a56db] border border-blue-200/60">
                          {app.application_id}
                        </span>
                        {app.submitted_at && (
                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            {t('cabinet.submittedAt')}: {formatTashkentDateTime(app.submitted_at, language)}
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg sm:text-xl font-bold text-slate-800 leading-snug">
                        {app.event_title}
                      </h3>
                      {app.presentation_title && (
                        <p className="text-sm text-slate-600 font-medium flex items-center gap-1.5">
                          <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                          <span>{app.presentation_title}</span>
                        </p>
                      )}
                      {app.organization && (
                        <p className="text-xs text-slate-400 flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 shrink-0" />
                          <span>{app.organization}</span>
                        </p>
                      )}
                    </div>

                    <div className="flex sm:flex-col items-start sm:items-end justify-between gap-2 shrink-0">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold ${
                          APPLICATION_STATUS_COLORS[app.status] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {getApplicationStatusLabel(app.status, language)}
                      </span>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex flex-wrap items-center gap-3 pt-4">
                    <button
                      onClick={() => {
                        setEditingApp(app);
                        setEditData({});
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-200/80 transition-colors cursor-pointer"
                    >
                      <Edit2 className="w-4 h-4 text-slate-500" />
                      {t('cabinet.edit')}
                    </button>

                    {app.document && (
                      <a
                        href={app.document}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-50 text-[#1a56db] rounded-xl text-sm font-medium hover:bg-blue-100/80 transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                        {t('cabinet.viewDoc')}
                      </a>
                    )}

                    {app.status === 'approved' &&
                      (certUrl ? (
                        <a
                          href={certUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-sm shadow-emerald-600/20"
                        >
                          <Award className="w-4 h-4" />
                          {t('cabinet.downloadCert')}
                        </a>
                      ) : (
                        <button
                          onClick={() => setMissingCertModal(true)}
                          className="inline-flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-sm shadow-emerald-600/20 cursor-pointer"
                        >
                          <Award className="w-4 h-4" />
                          {t('cabinet.downloadCert')}
                        </button>
                      ))}
                  </div>

                  {/* Admin Discussion Section */}
                  {(app.admin_comment || (app.translations && app.translations[language]?.adminComment)) && (
                    <div className="mt-5 bg-slate-50/90 rounded-2xl border border-slate-200/80 p-5 overflow-hidden">
                      <div className="flex items-center gap-2 mb-4 text-slate-800 text-sm font-semibold border-b border-slate-200/70 pb-3">
                        <MessageCircle className="w-4 h-4 text-[#1a56db]" />
                        {t('cabinet.adminChat')}
                      </div>

                      <div className="space-y-3.5">
                        <div className="flex gap-3 items-start">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                            <User className="w-4 h-4 text-[#1a56db]" />
                          </div>
                          <div className="bg-white border border-slate-200/80 rounded-2xl rounded-tl-none px-4 py-3 shadow-xs flex-1">
                            <div className="text-xs font-bold text-[#1a56db] mb-1">Admin</div>
                            <p className="text-slate-700 text-sm whitespace-pre-wrap leading-relaxed">
                              {app.translations?.[language]?.adminComment || app.admin_comment}
                            </p>
                          </div>
                        </div>

                        {app.user_reply && (
                          <div className="flex gap-3 items-start flex-row-reverse">
                            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                              <User className="w-4 h-4 text-emerald-700" />
                            </div>
                            <div className="bg-emerald-50 border border-emerald-200/60 rounded-2xl rounded-tr-none px-4 py-3 shadow-xs flex-1">
                              <div className="text-xs font-bold text-emerald-700 mb-1 text-right">
                                {t('cabinet.yourReply')}
                              </div>
                              <p className="text-emerald-950 text-sm whitespace-pre-wrap text-right leading-relaxed">
                                {app.user_reply}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="mt-4 pt-3.5 border-t border-slate-200/70 flex gap-2.5">
                        <textarea
                          className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none resize-none transition-all"
                          rows={1}
                          style={{ minHeight: '44px' }}
                          placeholder={t('cabinet.replyPlaceholder')}
                          value={replyText[app.id] || ''}
                          onChange={(e) => setReplyText({ ...replyText, [app.id]: e.target.value })}
                        />
                        <button
                          onClick={() => handleReplySubmit(app.id)}
                          disabled={!replyText[app.id]}
                          className="bg-[#1a56db] text-white px-4 rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center shrink-0 shadow-xs cursor-pointer"
                          title={t('cabinet.send')}
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <Modal open={!!editingApp} onClose={() => setEditingApp(null)} title={t('cabinet.editTitle')}>
        {editingApp && (
          <div className="space-y-4 pt-2">
            {editingApp.status === 'approved' && (
              <div className="text-sm text-amber-800 bg-amber-50 p-3.5 rounded-xl border border-amber-200">
                <strong>{t('cabinet.warning')}:</strong> {t('cabinet.warningApproved')}
              </div>
            )}
            <div className="text-xs text-blue-800 bg-blue-50/80 p-3.5 rounded-xl border border-blue-100">
              {t('cabinet.editNote')}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label={t('apply.fullName')}
                defaultValue={editingApp.full_name || editingApp.fullName}
                onChange={(e) => setEditData({ ...editData, full_name: e.target.value })}
              />
              <Input
                label={t('apply.dob')}
                type="date"
                defaultValue={editingApp.date_of_birth || editingApp.dateOfBirth}
                onChange={(e) => setEditData({ ...editData, date_of_birth: e.target.value })}
              />
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-slate-700">{t('apply.gender')}</label>
                <select
                  defaultValue={editingApp.gender}
                  onChange={(e) => setEditData({ ...editData, gender: e.target.value })}
                  className="w-full rounded-[10px] border bg-white px-3.5 py-2.5 text-sm border-slate-200 outline-none focus:border-[#1a56db]"
                >
                  <option value="male">{t('apply.male')}</option>
                  <option value="female">{t('apply.female')}</option>
                </select>
              </div>
              <Input
                label={t('apply.phone')}
                defaultValue={editingApp.phone}
                onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
              />
              <Input
                label={t('apply.email')}
                type="email"
                defaultValue={editingApp.email}
                onChange={(e) => setEditData({ ...editData, email: e.target.value })}
              />
              <Input
                label={t('apply.organization')}
                defaultValue={editingApp.organization}
                onChange={(e) => setEditData({ ...editData, organization: e.target.value })}
              />
              <Input
                label={t('apply.position')}
                defaultValue={editingApp.position}
                onChange={(e) => setEditData({ ...editData, position: e.target.value })}
              />
              <Input
                label={t('apply.country')}
                defaultValue={editingApp.country}
                onChange={(e) => setEditData({ ...editData, country: e.target.value })}
              />
              <Input
                label={t('apply.region')}
                defaultValue={editingApp.region || editingApp.regionName}
                onChange={(e) => setEditData({ ...editData, region: e.target.value })}
              />
              <Input
                label={t('apply.district')}
                defaultValue={editingApp.district || editingApp.districtName}
                onChange={(e) => setEditData({ ...editData, district: e.target.value })}
              />
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-slate-700">{t('cabinet.attendanceType')}</label>
                <select
                  defaultValue={editingApp.attendance_type || editingApp.attendanceType}
                  onChange={(e) => setEditData({ ...editData, attendance_type: e.target.value })}
                  className="w-full rounded-[10px] border bg-white px-3.5 py-2.5 text-sm border-slate-200 outline-none focus:border-[#1a56db]"
                >
                  <option value="offline">Offline</option>
                  <option value="online">Online</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <Input
                  label={t('apply.presentationTitle')}
                  defaultValue={editingApp.presentation_title || editingApp.presentationTitle}
                  onChange={(e) => setEditData({ ...editData, presentation_title: e.target.value })}
                />
              </div>
              <div className="md:col-span-2">
                <Textarea
                  label={t('apply.abstract')}
                  defaultValue={editingApp.abstract}
                  onChange={(e) => setEditData({ ...editData, abstract: e.target.value })}
                  rows={4}
                />
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <label className="block text-sm font-medium text-slate-700">{t('cabinet.docLabel')}</label>
              <input
                type="file"
                accept=".pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setEditData({ ...editData, document: e.target.files[0] });
                  }
                }}
                className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-[#1a56db] hover:file:bg-blue-100"
              />
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
              <button
                onClick={() => setEditingApp(null)}
                className="px-4 py-2.5 text-slate-600 text-sm font-medium hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                {t('cabinet.cancel')}
              </button>
              <button
                onClick={handleEditSubmit}
                className="px-5 py-2.5 bg-[#1a56db] text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-sm cursor-pointer"
              >
                {t('cabinet.saveAndSubmit')}
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={missingCertModal} onClose={() => setMissingCertModal(false)} title={t('cabinet.warning')}>
        <div className="py-6 text-center">
          <p className="text-slate-700 font-medium text-base">{t('cabinet.noCertMsg')}</p>
          <button
            onClick={() => setMissingCertModal(false)}
            className="mt-6 px-6 py-2.5 bg-[#1a56db] text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors cursor-pointer"
          >
            {t('cabinet.understood')}
          </button>
        </div>
      </Modal>
    </div>
  );
}
