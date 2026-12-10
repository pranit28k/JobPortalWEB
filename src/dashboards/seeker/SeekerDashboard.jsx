import { useCallback, useEffect, useState } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  Briefcase,
  Calendar,
  FileCheck,
  FileText,
  LayoutDashboard,
  Search,
  Settings,
  Sparkles,
  User,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import SettingsPanel from '../../components/SettingsPanel';
import SeekerProfileTab from './SeekerProfileTab';
import SeekerResumeTab from './SeekerResumeTab';
import SeekerJobsAndMatchesTab from './SeekerJobsAndMatchesTab';
import {
  SeekerApplicationsTab,
  SeekerInterviewsTab,
  SeekerNotificationsTab,
} from './SeekerApplicationsAndInterviewsTab';
import { useAuth } from '../../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import {
  fetchJobs,
  fetchMyApplications,
  fetchMyInterviews,
  fetchNotifications,
  fetchSavedJobs,
  fetchSeekerFullProfile,
} from '../../services/api';
import { calculateProfileCompletion, formatDateTime } from '../../utils/formatters';
import { analyzeJobMatch } from '../../utils/matching';
import { STATUS_BADGE_MAP } from '../../utils/constants';

const SEEKER_NAV = [
  { to: '/dashboard/seeker', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/seeker/profile', label: 'My Profile', icon: User },
  { to: '/dashboard/seeker/resumes', label: 'My Resume', icon: FileText },
  { to: '/dashboard/seeker/jobs', label: 'Find Jobs', icon: Search },
  { to: '/dashboard/seeker/recommended', label: 'Recommended Jobs', icon: Sparkles },
  { to: '/dashboard/seeker/saved', label: 'Saved Jobs', icon: Bookmark },
  { to: '/dashboard/seeker/applications', label: 'My Applications', icon: FileCheck },
  { to: '/dashboard/seeker/interviews', label: 'Interviews', icon: Calendar },
  { to: '/dashboard/seeker/notifications', label: 'Notifications', icon: Bell },
  { to: '/dashboard/seeker/settings', label: 'Settings', icon: Settings },
];

export default function SeekerDashboard() {
  const { user, profile } = useAuth();
  const location = useLocation();
  const [fullProfile, setFullProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    if (!user?.id || !isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    try {
      const [fp, jobsData, appsData, savedData, ivData, notifData] = await Promise.all([
        fetchSeekerFullProfile(user.id),
        fetchJobs({}),
        fetchMyApplications(user.id),
        fetchSavedJobs(user.id),
        fetchMyInterviews(user.id),
        fetchNotifications(user.id),
      ]);
      setFullProfile(fp);
      setJobs(jobsData);
      setApplications(appsData);
      setSavedJobs(savedData);
      setInterviews(ivData);
      setNotifications(notifData);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Realtime sync for applications & interviews
  useEffect(() => {
    if (!user?.id || !isSupabaseConfigured || !supabase) return undefined;
    const channel = supabase
      .channel(`seeker-live-${user.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'applications', filter: `applicant_id=eq.${user.id}` }, loadAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'interviews' }, loadAll)
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, loadAll]);

  const currentTitle = SEEKER_NAV.find((n) => n.to === location.pathname)?.label || 'Job Seeker Dashboard';
  const seekerSkills = (fullProfile?.skills || []).map((s) => s.skill?.name).filter(Boolean);
  const completion = calculateProfileCompletion(fullProfile?.profile || profile, fullProfile || {});
  const shortlistedCount = applications.filter((a) => ['Shortlisted', 'Interview Scheduled', 'Selected'].includes(a.status)).length;
  const upcomingInterviews = interviews.filter((i) => i.status === 'scheduled' && new Date(i.scheduled_at) >= new Date());

  const topRecommended = jobs
    .map((j) => ({
      job: j,
      match: analyzeJobMatch(seekerSkills, (j.job_skills || []).map((js) => js.skill?.name).filter(Boolean)),
    }))
    .sort((a, b) => b.match.matchPercentage - a.match.matchPercentage)
    .slice(0, 3);

  return (
    <DashboardLayout title={currentTitle} roleLabel="Job Seeker" navItems={SEEKER_NAV}>
      {loading ? (
        <div className="loading-center"><div className="spinner" /></div>
      ) : (
        <Routes>
          <Route
            index
            element={
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div className="card">
                  <div className="flex flex-wrap items-center justify-between gap-md">
                    <div>
                      <h2 className="heading-section">Welcome back, {(profile?.full_name || 'Candidate').split(' ')[0]}!</h2>
                      <p className="text-sm text-secondary mt-sm">
                        Track your applications, keep your resume sharp, and discover tailored roles.
                      </p>
                    </div>
                    <Link to="/dashboard/seeker/profile" className="btn btn-primary btn-sm">
                      Complete Profile ({completion}%)
                    </Link>
                  </div>
                  <div className="progress-track mt-md">
                    <div className="progress-fill" style={{ width: `${completion}%` }} />
                  </div>
                </div>

                <div className="grid grid-4">
                  <StatCard label="Total Applications" value={applications.length} icon={FileCheck} accent="blue" />
                  <StatCard label="Shortlisted &amp; Active" value={shortlistedCount} icon={Sparkles} accent="teal" />
                  <StatCard label="Upcoming Interviews" value={upcomingInterviews.length} icon={Calendar} accent="green" />
                  <StatCard label="Saved Jobs" value={savedJobs.length} icon={Bookmark} accent="amber" />
                </div>

                <div className="grid grid-2">
                  <div className="card">
                    <div className="card-header">
                      <h3 className="heading-card">Recommended Jobs</h3>
                      <Link to="/dashboard/seeker/recommended" className="text-sm" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                        View all →
                      </Link>
                    </div>
                    {topRecommended.length === 0 ? (
                      <p className="text-sm text-secondary">No active jobs available yet.</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {topRecommended.map(({ job, match }) => (
                          <Link
                            key={job.id}
                            to={`/jobs/${job.id}`}
                            className="flex items-center justify-between gap-sm"
                            style={{ padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}
                          >
                            <div>
                              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{job.title}</div>
                              <div className="text-xs text-secondary">{job.company?.name} • {job.location}</div>
                            </div>
                            <span className="badge badge-teal">{match.matchPercentage}% Match</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="card">
                    <div className="card-header">
                      <h3 className="heading-card">Recent Notifications</h3>
                      <Link to="/dashboard/seeker/notifications" className="text-sm" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                        View all →
                      </Link>
                    </div>
                    {notifications.length === 0 ? (
                      <p className="text-sm text-secondary">You are all caught up.</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                        {notifications.slice(0, 4).map((n) => (
                          <div key={n.id} className="text-sm" style={{ paddingBottom: '0.65rem', borderBottom: '1px solid var(--color-border)' }}>
                            <div style={{ fontWeight: 600 }}>{n.title}</div>
                            <div className="text-xs text-secondary">{n.message}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {applications.length > 0 && (
                  <div className="card">
                    <div className="card-header">
                      <h3 className="heading-card">Recent Applications</h3>
                      <Link to="/dashboard/seeker/applications" className="text-sm" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                        Track all →
                      </Link>
                    </div>
                    <div className="table-wrapper">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Job Title</th>
                            <th>Company</th>
                            <th>Status</th>
                            <th>Applied</th>
                          </tr>
                        </thead>
                        <tbody>
                          {applications.slice(0, 5).map((a) => (
                            <tr key={a.id}>
                              <td><strong>{a.job?.title}</strong></td>
                              <td>{a.job?.company?.name}</td>
                              <td><span className={`badge ${STATUS_BADGE_MAP[a.status] || 'badge-slate'}`}>{a.status}</span></td>
                              <td className="text-secondary">{formatDateTime(a.created_at)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            }
          />
          <Route path="profile" element={<SeekerProfileTab fullProfile={fullProfile} onReload={loadAll} />} />
          <Route path="resumes" element={<SeekerResumeTab fullProfile={fullProfile} onReload={loadAll} />} />
          <Route
            path="jobs"
            element={
              <SeekerJobsAndMatchesTab
                mode="find"
                jobs={jobs}
                savedJobs={savedJobs}
                applications={applications}
                seekerSkills={seekerSkills}
                onReload={loadAll}
              />
            }
          />
          <Route
            path="recommended"
            element={
              <SeekerJobsAndMatchesTab
                mode="recommended"
                jobs={jobs}
                savedJobs={savedJobs}
                applications={applications}
                seekerSkills={seekerSkills}
                onReload={loadAll}
              />
            }
          />
          <Route
            path="saved"
            element={
              <SeekerJobsAndMatchesTab
                mode="saved"
                jobs={jobs}
                savedJobs={savedJobs}
                applications={applications}
                seekerSkills={seekerSkills}
                onReload={loadAll}
              />
            }
          />
          <Route path="applications" element={<SeekerApplicationsTab applications={applications} />} />
          <Route path="interviews" element={<SeekerInterviewsTab interviews={interviews} onReload={loadAll} />} />
          <Route path="notifications" element={<SeekerNotificationsTab notifications={notifications} onReload={loadAll} />} />
          <Route path="settings" element={<SettingsPanel />} />
        </Routes>
      )}
    </DashboardLayout>
  );
}
