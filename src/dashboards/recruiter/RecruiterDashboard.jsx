import { useCallback, useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import {
  BarChart3,
  Briefcase,
  Building2,
  Calendar,
  FilePlus2,
  LayoutDashboard,
  Settings,
  UserCheck,
  Users,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import SettingsPanel from '../../components/SettingsPanel';
import {
  RecruiterCompanyTab,
  RecruiterManageJobsTab,
  RecruiterPostJobTab,
} from './RecruiterCompanyAndJobsTab';
import {
  RecruiterApplicantsTab,
  RecruiterInterviewsTab,
} from './RecruiterApplicantsAndInterviewsTab';
import { useAuth } from '../../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import {
  fetchMyCompanies,
  fetchRecruiterApplications,
  fetchRecruiterInterviews,
  fetchRecruiterJobs,
} from '../../services/api';
import { APPLICATION_STATUSES } from '../../utils/constants';

const RECRUITER_NAV = [
  { to: '/dashboard/recruiter', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/recruiter/company', label: 'Company Profile', icon: Building2 },
  { to: '/dashboard/recruiter/post-job', label: 'Post a Job', icon: FilePlus2 },
  { to: '/dashboard/recruiter/jobs', label: 'Manage Jobs', icon: Briefcase },
  { to: '/dashboard/recruiter/applicants', label: 'Applicants', icon: Users },
  { to: '/dashboard/recruiter/shortlisted', label: 'Shortlisted Candidates', icon: UserCheck },
  { to: '/dashboard/recruiter/interviews', label: 'Interviews', icon: Calendar },
  { to: '/dashboard/recruiter/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/dashboard/recruiter/settings', label: 'Settings', icon: Settings },
];

export default function RecruiterDashboard() {
  const { user, profile } = useAuth();
  const location = useLocation();
  const [companies, setCompanies] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    if (!user?.id || !isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    try {
      const myCompanies = await fetchMyCompanies(user.id);
      setCompanies(myCompanies);
      const companyIds = myCompanies.map((c) => c.id);
      if (companyIds.length > 0) {
        const [jobsData, appsData, ivData] = await Promise.all([
          fetchRecruiterJobs(companyIds),
          fetchRecruiterApplications(companyIds),
          fetchRecruiterInterviews(companyIds),
        ]);
        setJobs(jobsData);
        setApplications(appsData);
        setInterviews(ivData);
      } else {
        setJobs([]);
        setApplications([]);
        setInterviews([]);
      }
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!user?.id || !isSupabaseConfigured || !supabase) return undefined;
    const channel = supabase
      .channel(`recruiter-live-${user.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'applications' }, loadAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'interviews' }, loadAll)
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, loadAll]);

  const currentCompany = companies[0] || null;
  const activeJobsCount = jobs.filter((j) => j.status === 'active').length;
  const shortlistedCount = applications.filter((a) => ['Shortlisted', 'Interview Scheduled', 'Selected'].includes(a.status)).length;
  const pendingCount = applications.filter((a) => ['Applied', 'Under Review'].includes(a.status)).length;
  const currentTitle = RECRUITER_NAV.find((n) => n.to === location.pathname)?.label || 'Recruiter Dashboard';

  return (
    <DashboardLayout title={currentTitle} roleLabel="Recruiter" navItems={RECRUITER_NAV}>
      {loading ? (
        <div className="loading-center"><div className="spinner" /></div>
      ) : (
        <Routes>
          <Route
            index
            element={
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div className="card">
                  <h2 className="heading-section">Welcome, {profile?.full_name || 'Recruiter'}</h2>
                  <p className="text-sm text-secondary mt-sm">
                    {currentCompany
                      ? `Managing hiring for ${currentCompany.name}${currentCompany.is_verified ? ' (Verified)' : ''}.`
                      : 'Get started by creating your Company Profile so you can publish job vacancies.'}
                  </p>
                </div>

                <div className="grid grid-4">
                  <StatCard label="Total Jobs Posted" value={jobs.length} icon={Briefcase} accent="blue" />
                  <StatCard label="Active Jobs" value={activeJobsCount} icon={FilePlus2} accent="green" />
                  <StatCard label="Total Applicants" value={applications.length} icon={Users} accent="teal" />
                  <StatCard label="Shortlisted" value={shortlistedCount} icon={UserCheck} accent="amber" hint={`${pendingCount} pending review`} />
                </div>

                <div className="card">
                  <h3 className="heading-card mb-md">Recruitment Pipeline Breakdown</h3>
                  <div className="bar-chart">
                    {APPLICATION_STATUSES.map((st) => {
                      const count = applications.filter((a) => a.status === st).length;
                      const pct = applications.length > 0 ? Math.round((count / applications.length) * 100) : 0;
                      return (
                        <div key={st} className="bar-row">
                          <span className="text-secondary">{st}</span>
                          <div className="bar-track">
                            <div className="bar-fill" style={{ width: `${pct}%` }} />
                          </div>
                          <strong>{count}</strong>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            }
          />
          <Route path="company" element={<RecruiterCompanyTab company={currentCompany} onReload={loadAll} />} />
          <Route path="post-job" element={<RecruiterPostJobTab company={currentCompany} onSaved={loadAll} />} />
          <Route path="jobs" element={<RecruiterManageJobsTab jobs={jobs} company={currentCompany} onReload={loadAll} />} />
          <Route path="applicants" element={<RecruiterApplicantsTab applications={applications} onReload={loadAll} />} />
          <Route path="shortlisted" element={<RecruiterApplicantsTab applications={applications} shortlistOnly onReload={loadAll} />} />
          <Route path="interviews" element={<RecruiterInterviewsTab interviews={interviews} onReload={loadAll} />} />
          <Route
            path="analytics"
            element={
              <div className="grid grid-2">
                <div className="card">
                  <h2 className="heading-card mb-md">Applications by Stage</h2>
                  <div className="bar-chart">
                    {APPLICATION_STATUSES.map((st) => {
                      const count = applications.filter((a) => a.status === st).length;
                      const pct = applications.length > 0 ? Math.round((count / applications.length) * 100) : 0;
                      return (
                        <div key={st} className="bar-row">
                          <span className="text-secondary">{st}</span>
                          <div className="bar-track"><div className="bar-fill" style={{ width: `${pct}%` }} /></div>
                          <strong>{count}</strong>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="card">
                  <h2 className="heading-card mb-md">Top Performing Job Listings</h2>
                  <div className="bar-chart">
                    {jobs.slice(0, 6).map((j) => {
                      const count = j.applications?.length || 0;
                      const maxApps = Math.max(1, ...jobs.map((x) => x.applications?.length || 0));
                      return (
                        <div key={j.id} className="bar-row">
                          <span className="text-secondary" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{j.title}</span>
                          <div className="bar-track"><div className="bar-fill" style={{ width: `${Math.round((count / maxApps) * 100)}%`, backgroundColor: 'var(--color-teal)' }} /></div>
                          <strong>{count}</strong>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            }
          />
          <Route path="settings" element={<SettingsPanel />} />
        </Routes>
      )}
    </DashboardLayout>
  );
}
