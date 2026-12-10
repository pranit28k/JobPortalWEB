import { useCallback, useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  Flag,
  LayoutDashboard,
  MessageSquareWarning,
  Search,
  Settings,
  ShieldCheck,
  UserCog,
  Users,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import SettingsPanel from '../../components/SettingsPanel';
import ConfirmModal from '../../components/ConfirmModal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { isSupabaseConfigured } from '../../lib/supabaseClient';
import {
  adminModerateJob,
  adminReviewVerification,
  adminToggleUserActive,
  adminUpdateReport,
  fetchAdminDashboardData,
} from '../../services/api';
import { STATUS_BADGE_MAP } from '../../utils/constants';
import { formatDateTime } from '../../utils/formatters';

const ADMIN_NAV = [
  { to: '/dashboard/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/admin/users', label: 'User Management', icon: Users },
  { to: '/dashboard/admin/recruiters', label: 'Recruiter Management', icon: UserCog },
  { to: '/dashboard/admin/verifications', label: 'Company Verification', icon: ShieldCheck },
  { to: '/dashboard/admin/jobs', label: 'Job Management', icon: Briefcase },
  { to: '/dashboard/admin/reports', label: 'Reported Jobs', icon: Flag },
  { to: '/dashboard/admin/complaints', label: 'Complaints', icon: MessageSquareWarning },
  { to: '/dashboard/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/dashboard/admin/settings', label: 'Settings', icon: Settings },
];

const PAGE_SIZE = 10;

function PaginatedControls({ page, total, onPage }) {
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between mt-md text-sm">
      <span className="text-secondary">Page {page} of {totalPages} ({total} total)</span>
      <div className="flex gap-xs">
        <button type="button" className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Previous
        </button>
        <button type="button" className="btn btn-outline btn-sm" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
          Next
        </button>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();

  const [data, setData] = useState({
    users: [],
    companies: [],
    jobs: [],
    verifications: [],
    reports: [],
    applications: [],
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);

  const [confirmState, setConfirmState] = useState(null);
  const [notesInput, setNotesInput] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadAll = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    try {
      const res = await fetchAdminDashboardData();
      setData(res);
    } catch (err) {
      showToast(err.message || 'Unable to load admin metrics.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    setPage(1);
    setSearch('');
  }, [location.pathname]);

  const handleConfirmAction = async () => {
    if (!confirmState) return;
    setSubmitting(true);
    try {
      if (confirmState.type === 'toggle_user') {
        await adminToggleUserActive(confirmState.item.id, !confirmState.item.is_active);
        showToast('User account status updated.', 'success');
      } else if (confirmState.type === 'review_verif') {
        await adminReviewVerification(confirmState.item.id, confirmState.status, notesInput, user.id);
        showToast(`Verification marked ${confirmState.status}.`, 'success');
      } else if (confirmState.type === 'moderate_job') {
        await adminModerateJob(confirmState.item.id, confirmState.status);
        showToast(`Job status set to ${confirmState.status}.`, 'success');
      } else if (confirmState.type === 'update_report') {
        await adminUpdateReport(confirmState.item.id, confirmState.status, notesInput, user.id);
        showToast(`Report updated to ${confirmState.status}.`, 'success');
      }
      setConfirmState(null);
      setNotesInput('');
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Admin operation failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const seekers = data.users.filter((u) => u.role === 'job_seeker');
  const recruiters = data.users.filter((u) => u.role === 'recruiter');
  const activeJobs = data.jobs.filter((j) => j.status === 'active');
  const pendingVerifs = data.verifications.filter((v) => v.status === 'pending');
  const jobReports = data.reports.filter((r) => r.report_type === 'job_report');
  const complaints = data.reports.filter((r) => r.report_type === 'complaint');
  const currentTitle = ADMIN_NAV.find((n) => n.to === location.pathname)?.label || 'Admin Dashboard';

  const renderUserTable = (list, showRoleFilter = true) => {
    const filtered = list.filter((u) => {
      if (showRoleFilter && roleFilter && u.role !== roleFilter) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (u.full_name || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q);
    });
    const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    return (
      <div className="card">
        <div className="flex flex-wrap gap-sm mb-lg">
          <div className="flex items-center gap-sm" style={{ flex: '1 1 240px' }}>
            <Search size={17} color="var(--color-text-secondary)" />
            <input className="form-input" placeholder="Search by name or email..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
          {showRoleFilter && (
            <select className="form-select" style={{ width: 180 }} value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}>
              <option value="">All Roles</option>
              <option value="job_seeker">Job Seeker</option>
              <option value="recruiter">Recruiter</option>
              <option value="admin">Admin</option>
            </select>
          )}
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.full_name || '—'}</strong></td>
                  <td>{u.email}</td>
                  <td><span className="badge badge-blue">{u.role}</span></td>
                  <td><span className={`badge ${u.is_active ? 'badge-success' : 'badge-danger'}`}>{u.is_active ? 'Active' : 'Suspended'}</span></td>
                  <td className="text-secondary">{formatDateTime(u.created_at)}</td>
                  <td>
                    {u.id !== user?.id && (
                      <button
                        type="button"
                        className={`btn btn-sm ${u.is_active ? 'btn-danger' : 'btn-teal'}`}
                        onClick={() => setConfirmState({
                          type: 'toggle_user',
                          item: u,
                          title: u.is_active ? 'Suspend User' : 'Reactivate User',
                          message: `${u.is_active ? 'Suspend' : 'Reactivate'} ${u.email}?`,
                          confirmLabel: u.is_active ? 'Suspend' : 'Activate',
                          variant: u.is_active ? 'btn-danger' : 'btn-teal',
                        })}
                      >
                        {u.is_active ? 'Suspend' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PaginatedControls page={page} total={filtered.length} onPage={setPage} />
      </div>
    );
  };

  const renderReportsTable = (list, heading) => {
    const filtered = list.filter((r) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return r.reason.toLowerCase().includes(q) || (r.details || '').toLowerCase().includes(q);
    });
    const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    return (
      <div className="card">
        <div className="card-header">
          <h2 className="heading-card">{heading} ({filtered.length})</h2>
        </div>
        <div className="flex items-center gap-sm mb-lg">
          <Search size={17} color="var(--color-text-secondary)" />
          <input className="form-input" placeholder="Search reason or details..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        {paged.length === 0 ? (
          <p className="text-sm text-secondary">No records in this queue.</p>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Target / Reason</th>
                  <th>Reporter</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <strong>{r.reason}</strong>
                      {r.job?.title && <div className="text-xs text-secondary">Job: {r.job.title}</div>}
                      {r.details && <div className="text-xs text-muted">{r.details.slice(0, 120)}</div>}
                    </td>
                    <td>{r.reporter?.email || 'User'}</td>
                    <td><span className={`badge ${STATUS_BADGE_MAP[r.status]}`}>{r.status}</span></td>
                    <td className="text-secondary">{formatDateTime(r.created_at)}</td>
                    <td>
                      <div className="flex gap-xs">
                        <button
                          type="button"
                          className="btn btn-teal btn-sm"
                          onClick={() => {
                            setNotesInput(r.admin_notes || '');
                            setConfirmState({
                              type: 'update_report',
                              item: r,
                              status: 'resolved',
                              title: 'Resolve Report',
                              message: `Mark "${r.reason}" as resolved?`,
                              confirmLabel: 'Mark Resolved',
                              variant: 'btn-teal',
                              withNotes: true,
                            });
                          }}
                        >
                          Resolve
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => {
                            setNotesInput(r.admin_notes || '');
                            setConfirmState({
                              type: 'update_report',
                              item: r,
                              status: 'dismissed',
                              title: 'Dismiss Report',
                              message: `Dismiss "${r.reason}"?`,
                              confirmLabel: 'Dismiss',
                              variant: 'btn-outline',
                              withNotes: true,
                            });
                          }}
                        >
                          Dismiss
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <PaginatedControls page={page} total={filtered.length} onPage={setPage} />
      </div>
    );
  };

  return (
    <DashboardLayout title={currentTitle} roleLabel="Administrator" navItems={ADMIN_NAV}>
      {loading ? (
        <div className="loading-center"><div className="spinner" /></div>
      ) : (
        <Routes>
          <Route
            index
            element={
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div className="grid grid-4">
                  <StatCard label="Total Users" value={data.users.length} icon={Users} accent="blue" />
                  <StatCard label="Job Seekers" value={seekers.length} icon={Users} accent="teal" />
                  <StatCard label="Recruiters" value={recruiters.length} icon={UserCog} accent="blue" />
                  <StatCard label="Companies" value={data.companies.length} icon={Building2} accent="green" />
                  <StatCard label="Total Jobs" value={data.jobs.length} icon={Briefcase} accent="blue" />
                  <StatCard label="Active Jobs" value={activeJobs.length} icon={CheckCircle2} accent="green" />
                  <StatCard label="Pending Verifications" value={pendingVerifs.length} icon={ShieldCheck} accent="amber" />
                  <StatCard label="Reported Jobs" value={jobReports.filter((r) => r.status === 'open').length} icon={AlertTriangle} accent="red" />
                </div>
              </div>
            }
          />
          <Route path="users" element={renderUserTable(data.users, true)} />
          <Route path="recruiters" element={renderUserTable(recruiters, false)} />
          <Route
            path="verifications"
            element={
              <div className="card">
                <h2 className="heading-card mb-md">Company Verification Requests ({data.verifications.length})</h2>
                {data.verifications.length === 0 ? (
                  <p className="text-sm text-secondary">No verification requests submitted yet.</p>
                ) : (
                  <div className="table-wrapper">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Company</th>
                          <th>Reg. Number</th>
                          <th>Domain</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.verifications.map((v) => (
                          <tr key={v.id}>
                            <td><strong>{v.company?.name}</strong></td>
                            <td>{v.registration_number}</td>
                            <td>{v.official_domain}</td>
                            <td><span className={`badge ${STATUS_BADGE_MAP[v.status]}`}>{v.status}</span></td>
                            <td>
                              <div className="flex gap-xs">
                                <button
                                  type="button"
                                  className="btn btn-teal btn-sm"
                                  onClick={() => {
                                    setNotesInput('');
                                    setConfirmState({
                                      type: 'review_verif',
                                      item: v,
                                      status: 'approved',
                                      title: `Approve ${v.company?.name}`,
                                      message: 'Approving grants a verified badge to this employer.',
                                      confirmLabel: 'Approve Verification',
                                      variant: 'btn-teal',
                                      withNotes: true,
                                    });
                                  }}
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-danger btn-sm"
                                  onClick={() => {
                                    setNotesInput('');
                                    setConfirmState({
                                      type: 'review_verif',
                                      item: v,
                                      status: 'rejected',
                                      title: `Reject ${v.company?.name}`,
                                      message: 'Provide a reason for rejecting this verification request.',
                                      confirmLabel: 'Reject Verification',
                                      variant: 'btn-danger',
                                      withNotes: true,
                                    });
                                  }}
                                >
                                  Reject
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            }
          />
          <Route
            path="jobs"
            element={
              <div className="card">
                <div className="flex items-center gap-sm mb-lg">
                  <Search size={17} color="var(--color-text-secondary)" />
                  <input className="form-input" placeholder="Search job title or company..." value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Job Title</th>
                        <th>Company</th>
                        <th>Status</th>
                        <th>Created</th>
                        <th>Moderation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.jobs
                        .filter((j) => !search.trim() || j.title.toLowerCase().includes(search.toLowerCase()) || (j.company?.name || '').toLowerCase().includes(search.toLowerCase()))
                        .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
                        .map((j) => (
                          <tr key={j.id}>
                            <td><strong>{j.title}</strong></td>
                            <td>{j.company?.name}</td>
                            <td><span className={`badge ${STATUS_BADGE_MAP[j.status]}`}>{j.status}</span></td>
                            <td className="text-secondary">{formatDateTime(j.created_at)}</td>
                            <td>
                              <button
                                type="button"
                                className={`btn btn-sm ${j.status === 'active' ? 'btn-danger' : 'btn-teal'}`}
                                onClick={() => setConfirmState({
                                  type: 'moderate_job',
                                  item: j,
                                  status: j.status === 'active' ? 'closed' : 'active',
                                  title: j.status === 'active' ? 'Close Job Listing' : 'Reactivate Job Listing',
                                  message: `Set "${j.title}" to ${j.status === 'active' ? 'closed' : 'active'}?`,
                                  confirmLabel: j.status === 'active' ? 'Close Job' : 'Activate Job',
                                  variant: j.status === 'active' ? 'btn-danger' : 'btn-teal',
                                })}
                              >
                                {j.status === 'active' ? 'Close Listing' : 'Activate'}
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            }
          />
          <Route path="reports" element={renderReportsTable(jobReports, 'Reported Jobs')} />
          <Route path="complaints" element={renderReportsTable(complaints, 'Platform Complaints')} />
          <Route
            path="analytics"
            element={
              <div className="card">
                <h2 className="heading-card mb-md">Platform Distribution</h2>
                <div className="bar-chart">
                  {[
                    { label: 'Job Seekers', count: seekers.length },
                    { label: 'Recruiters', count: recruiters.length },
                    { label: 'Companies', count: data.companies.length },
                    { label: 'Active Jobs', count: activeJobs.length },
                    { label: 'Applications', count: data.applications.length },
                  ].map((row) => {
                    const maxVal = Math.max(1, data.users.length, data.applications.length, data.jobs.length);
                    return (
                      <div key={row.label} className="bar-row">
                        <span className="text-secondary">{row.label}</span>
                        <div className="bar-track"><div className="bar-fill" style={{ width: `${Math.round((row.count / maxVal) * 100)}%` }} /></div>
                        <strong>{row.count}</strong>
                      </div>
                    );
                  })}
                </div>
              </div>
            }
          />
          <Route path="settings" element={<SettingsPanel />} />
        </Routes>
      )}

      <ConfirmModal
        open={Boolean(confirmState)}
        title={confirmState?.title || 'Confirm Action'}
        message={confirmState?.message}
        confirmLabel={confirmState?.confirmLabel || 'Confirm'}
        confirmVariant={confirmState?.variant || 'btn-primary'}
        loading={submitting}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmState(null)}
      >
        {confirmState?.withNotes && (
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Admin Review Notes</label>
            <textarea className="form-textarea" value={notesInput} onChange={(e) => setNotesInput(e.target.value)} placeholder="Optional notes..." />
          </div>
        )}
      </ConfirmModal>
    </DashboardLayout>
  );
}
