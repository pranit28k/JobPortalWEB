import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import ProtectedRoute from '../components/ProtectedRoute';

const HomePage = lazy(() => import('../pages/HomePage'));
const BrowseJobsPage = lazy(() => import('../pages/BrowseJobsPage'));
const JobDetailsPage = lazy(() => import('../pages/JobDetailsPage'));
const CompaniesPage = lazy(() => import('../pages/CompaniesPage'));
const CareerResourcesPage = lazy(() => import('../pages/CareerResourcesPage'));
const AboutPage = lazy(() => import('../pages/AboutPage'));
const ContactPage = lazy(() => import('../pages/ContactPage'));
const LoginPage = lazy(() => import('../pages/LoginPage'));
const RegisterPage = lazy(() => import('../pages/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('../pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('../pages/ResetPasswordPage'));
const SeekerDashboard = lazy(() => import('../dashboards/seeker/SeekerDashboard'));
const RecruiterDashboard = lazy(() => import('../dashboards/recruiter/RecruiterDashboard'));
const AdminDashboard = lazy(() => import('../dashboards/admin/AdminDashboard'));

function PageLoader() {
  return (
    <div className="loading-center" style={{ minHeight: '50vh' }}>
      <div className="spinner" />
      <p className="text-sm text-secondary">Loading...</p>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/jobs" element={<BrowseJobsPage />} />
          <Route path="/jobs/:id" element={<JobDetailsPage />} />
          <Route path="/companies" element={<CompaniesPage />} />
          <Route path="/resources" element={<CareerResourcesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>

        <Route
          path="/dashboard/seeker/*"
          element={
            <ProtectedRoute allowedRoles={['job_seeker']}>
              <SeekerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/recruiter/*"
          element={
            <ProtectedRoute allowedRoles={['recruiter']}>
              <RecruiterDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/*"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
