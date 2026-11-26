import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import PublicLayout from '../components/layout/PublicLayout';
import AdminLayout from '../components/layout/AdminLayout';
import ErrorElement from '../components/ui/ErrorElement';
import HomePage from '../pages/public/HomePage';

const EventsPage = lazy(() => import('../pages/public/EventsPage'));
const EventDetailPage = lazy(() => import('../pages/public/EventDetailPage'));
const ApplicationFormPage = lazy(() => import('../pages/public/ApplicationFormPage'));
const TrackApplicationPage = lazy(() => import('../pages/public/TrackApplicationPage'));
const ParticipantLoginPage = lazy(() => import('../pages/public/auth/LoginPage'));
const ParticipantRegisterPage = lazy(() => import('../pages/public/auth/RegisterPage'));
const CertificateCheckPage = lazy(() => import('../pages/public/CertificateCheckPage'));
const UserCabinet = lazy(() => import('../pages/cabinet/UserCabinet'));
const FAQPage = lazy(() => import('../pages/public/FAQPage'));

const LoginPage = lazy(() => import('../pages/admin/LoginPage'));
const DashboardPage = lazy(() => import('../pages/admin/DashboardPage'));
const ApplicationsPage = lazy(() => import('../pages/admin/ApplicationsPage'));
const EventsAdminPage = lazy(() => import('../pages/admin/EventsAdminPage'));
const FAQAdminPage = lazy(() => import('../pages/admin/FAQAdminPage'));
const AdministratorsPage = lazy(() => import('../pages/admin/AdministratorsPage'));
const SettingsAdminPage = lazy(() => import('../pages/admin/SettingsAdminPage'));
const UpdatesPage = lazy(() => import('../pages/admin/UpdatesPage'));
const CheckInPage = lazy(() => import('../pages/admin/CheckInPage'));

function PageLoader({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex flex-col items-center justify-center p-8">
          <div className="w-10 h-10 border-4 border-[#1a56db]/20 border-t-[#1a56db] rounded-full animate-spin mb-3" />
          <p className="text-xs font-medium text-slate-400 tracking-wide uppercase">Yuklanmoqda...</p>
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    errorElement: <ErrorElement />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'events', element: <PageLoader><EventsPage /></PageLoader> },
      { path: 'events/:id', element: <PageLoader><EventDetailPage /></PageLoader> },
      { path: 'apply', element: <PageLoader><ApplicationFormPage /></PageLoader> },
      { path: 'track', element: <PageLoader><TrackApplicationPage /></PageLoader> },
      { path: 'login', element: <PageLoader><ParticipantLoginPage /></PageLoader> },
      { path: 'register', element: <PageLoader><ParticipantRegisterPage /></PageLoader> },
      { path: 'certificate-check', element: <PageLoader><CertificateCheckPage /></PageLoader> },
      { path: 'certificate/verify/:token', element: <PageLoader><CertificateCheckPage /></PageLoader> },
      { path: 'cabinet', element: <PageLoader><UserCabinet /></PageLoader> },
      { path: 'faq', element: <PageLoader><FAQPage /></PageLoader> },
    ],
  },
  { path: '/admin/login', element: <PageLoader><LoginPage /></PageLoader> },
  {
    path: '/admin',
    element: <AdminLayout />,
    errorElement: <ErrorElement />,
    children: [
      { index: true, element: <PageLoader><DashboardPage /></PageLoader> },
      { path: 'dashboard', element: <Navigate to="/admin" replace /> },
      { path: 'applications', element: <PageLoader><ApplicationsPage /></PageLoader> },
      { path: 'events', element: <PageLoader><EventsAdminPage /></PageLoader> },
      { path: 'faq', element: <PageLoader><FAQAdminPage /></PageLoader> },
      { path: 'administrators', element: <PageLoader><AdministratorsPage /></PageLoader> },
      { path: 'settings', element: <PageLoader><SettingsAdminPage /></PageLoader> },
      { path: 'updates', element: <PageLoader><UpdatesPage /></PageLoader> },
      { path: 'check-in/:id', element: <PageLoader><CheckInPage /></PageLoader> },
      { path: '*', element: <Navigate to="/admin" replace /> },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
