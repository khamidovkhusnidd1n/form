import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiClient as api } from '../../api/client';
import { CheckCircle, XCircle, ShieldCheck, Search } from 'lucide-react';
import { useTranslation } from '../../i18n';

export default function CertificateCheckPage() {
  const { token: urlToken } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [token, setToken] = useState(urlToken || '');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const checkToken = async (verifyToken: string) => {
    setLoading(true);
    setResult(null);
    try {
      const res = await api.get('/certificates/verify/' + encodeURIComponent(verifyToken) + '/');
      setResult(res.data);
    } catch (err: any) {
      if (err.response && [400, 404].includes(err.response.status)) {
        setResult({ valid: false, message: err.response.data?.message || t('certCheck.notFound') });
      } else {
        setResult({ valid: false, message: t('certCheck.serviceError') });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (urlToken) {
      setToken(urlToken);
      checkToken(urlToken);
    }
  }, [urlToken]);

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (token.trim()) {
      if (urlToken === token.trim()) checkToken(token.trim());
      else navigate('/certificate/verify/' + encodeURIComponent(token.trim()));
    }
  };

  return (
    <div className="min-h-[calc(100vh-180px)] py-14 px-4 bg-gradient-to-b from-slate-50 to-white">
      <div className="max-w-xl mx-auto text-center">
        <div className="w-16 h-16 rounded-2xl bg-blue-50 text-[#1a56db] flex items-center justify-center mx-auto mb-4 shadow-xs">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <h2 className="text-3xl font-bold mb-2 text-slate-800">{t('certCheck.title')}</h2>
        <p className="text-slate-500 text-sm mb-8">{t('certCheck.subtitle')}</p>

        <form onSubmit={handleCheck} className="flex gap-2 mb-8">
          <input
            className="flex-1 bg-white border border-slate-200 px-4 py-3 rounded-xl focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none transition-all text-sm font-mono"
            type="text"
            placeholder={t('certCheck.placeholder')}
            value={token}
            onChange={(e) => setToken(e.target.value)}
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 bg-[#1a56db] text-white py-3 px-6 rounded-xl hover:bg-blue-700 text-sm font-semibold transition-colors disabled:opacity-70 shadow-sm cursor-pointer"
          >
            <Search className="w-4 h-4" />
            {loading ? t('certCheck.checking') : t('certCheck.checkBtn')}
          </button>
        </form>

        {result && (
          <div
            className={
              result.valid
                ? 'p-8 border rounded-3xl shadow-sm bg-emerald-50/70 border-emerald-200'
                : 'p-8 border rounded-3xl shadow-sm bg-red-50/70 border-red-200'
            }
          >
            {result.valid ? (
              <div className="flex flex-col items-center">
                <CheckCircle className="w-16 h-16 text-emerald-500 mb-3" />
                <h3 className="text-2xl font-bold text-emerald-800 mb-5">{t('certCheck.validTitle')}</h3>
                <div className="bg-white p-6 rounded-2xl w-full text-left space-y-3 shadow-xs border border-emerald-100">
                  <p className="text-sm sm:text-base text-slate-700">
                    <strong className="text-slate-900">{t('certCheck.holderName')}:</strong> {result.name}
                  </p>
                  <p className="text-sm sm:text-base text-slate-700">
                    <strong className="text-slate-900">{t('certCheck.eventName')}:</strong> {result.event}
                  </p>
                  <p className="text-sm sm:text-base text-slate-700">
                    <strong className="text-slate-900">{t('certCheck.certId')}:</strong> {result.id}
                  </p>
                  <p className="text-sm sm:text-base text-slate-700">
                    <strong className="text-slate-900">{t('certCheck.issueDate')}:</strong> {result.date}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <XCircle className="w-14 h-14 text-red-500 mb-3" />
                <h3 className="text-lg font-bold text-red-700">{result.message}</h3>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
