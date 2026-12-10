import { useState } from 'react';
import { Calendar, Download, Eye, Search } from 'lucide-react';
import {
  getResumeSignedUrl,
  scheduleInterview,
  updateApplicationStatus,
  updateInterview,
} from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { APPLICATION_STATUSES, STATUS_BADGE_MAP } from '../../utils/constants';
import { formatDateTime, formatRelativeDate } from '../../utils/formatters';
import ConfirmModal from '../../components/ConfirmModal';

export function RecruiterApplicantsTab({ applications = [], shortlistOnly = false, onReload }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);
  const [scheduleTarget, setScheduleTarget] = useState(null);
  const [ivForm, setIvForm] = useState({
    scheduled_at: '',
    duration_minutes: 45,
    interview_type: 'Video',
    meeting_link: '',
    location: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const baseList = shortlistOnly
    ? applications.filter((a) => ['Shortlisted', 'Interview Scheduled', 'Selected'].includes(a.status))
    : applications;

  const filtered = baseList.filter((a) => {
    if (statusFilter && a.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (a.applicant?.full_name || '').toLowerCase().includes(q) ||
      (a.applicant?.email || '').toLowerCase().includes(q) ||
      (a.job?.title || '').toLowerCase().includes(q)
    );
  });

  const handleStatusChange = async (appId, status) => {
    try {
      await updateApplicationStatus(appId, status);
      await onReload();
      showToast(`Candidate status updated to ${status}.`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleOpenResume = async (resume) => {
    if (!resume?.file_path) return showToast('No PDF uploaded for this resume.', 'info');
    try {
      const url = await getResumeSignedUrl(resume.file_path);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      showToast(err.message || 'Unable to access resume.', 'error');
    }
  };

  const handleScheduleSubmit = async () => {
    if (!ivForm.scheduled_at || !scheduleTarget) {
      return showToast('Please pick a date and time.', 'error');
    }
    setSubmitting(true);
    try {
      await scheduleInterview({
        application_id: scheduleTarget.id,
        scheduled_by: user.id,
        scheduled_at: new Date(ivForm.scheduled_at).toISOString(),
        duration_minutes: Number(ivForm.duration_minutes) || 45,
        interview_type: ivForm.interview_type,
        meeting_link: ivForm.meeting_link,
        location: ivForm.location,
        notes: ivForm.notes,
      });
      setScheduleTarget(null);
      setIvForm({ scheduled_at: '', duration_minutes: 45, interview_type: 'Video', meeting_link: '', location: '', notes: '' });
      await onReload();
      showToast('Interview scheduled and candidate notified!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="heading-card">
          {shortlistOnly ? 'Shortlisted Candidates' : 'All Applicants'} ({filtered.length})
        </h2>
      </div>

      <div className="flex flex-wrap gap-sm mb-lg">
        <div className="flex items-center gap-sm" style={{ flex: '1 1 240px' }}>
          <Search size={17} color="var(--color-text-secondary)" />
          <input
            className="form-input"
            placeholder="Filter by candidate name, email, or job..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {!shortlistOnly && (
          <select className="form-select" style={{ width: 200 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        )}
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-secondary">No candidates match the current filter.</p>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Applied Job</th>
                <th>Applied</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((app) => (
                <tr key={app.id}>
                  <td>
                    <div style={{ fontWeight: 700 }}>{app.applicant?.full_name || 'Candidate'}</div>
                    <div className="text-xs text-secondary">{app.applicant?.email}</div>
                  </td>
                  <td>{app.job?.title}</td>
                  <td className="text-secondary">{formatRelativeDate(app.created_at)}</td>
                  <td>
                    <select
                      className="form-select"
                      style={{ padding: '0.35rem 0.6rem', fontSize: '0.8125rem', width: 170 }}
                      value={app.status}
                      onChange={(e) => handleStatusChange(app.id, e.target.value)}
                    >
                      {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-xs">
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedApp(app)}>
                        <Eye size={14} /> Profile
                      </button>
                      {app.resume?.file_path && (
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => handleOpenResume(app.resume)}>
                          <Download size={14} /> Resume
                        </button>
                      )}
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => setScheduleTarget(app)}>
                        <Calendar size={14} /> Interview
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Candidate Profile & Cover Letter Modal */}
      <ConfirmModal
        open={Boolean(selectedApp)}
        title={selectedApp?.applicant?.full_name || 'Candidate Details'}
        confirmLabel="Shortlist Candidate"
        confirmVariant="btn-teal"
        onConfirm={() => {
          handleStatusChange(selectedApp.id, 'Shortlisted');
          setSelectedApp(null);
        }}
        onCancel={() => setSelectedApp(null)}
      >
        {selectedApp && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }} className="text-sm">
            <div><strong>Email:</strong> {selectedApp.applicant?.email}</div>
            <div><strong>Phone:</strong> {selectedApp.applicant?.phone || '—'}</div>
            <div><strong>Location:</strong> {selectedApp.applicant?.location || '—'}</div>
            <div><strong>Headline:</strong> {selectedApp.applicant?.headline || '—'}</div>
            <div>
              <strong>Cover Letter:</strong>
              <p className="text-secondary mt-sm">{selectedApp.cover_letter || 'No cover letter provided.'}</p>
            </div>
            <div className="flex flex-wrap gap-sm">
              {selectedApp.applicant?.linkedin_url && (
                <a href={selectedApp.applicant.linkedin_url} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">LinkedIn</a>
              )}
              {selectedApp.applicant?.github_url && (
                <a href={selectedApp.applicant.github_url} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">GitHub</a>
              )}
            </div>
          </div>
        )}
      </ConfirmModal>

      {/* Schedule Interview Modal */}
      <ConfirmModal
        open={Boolean(scheduleTarget)}
        title={`Schedule Interview — ${scheduleTarget?.applicant?.full_name || 'Candidate'}`}
        confirmLabel="Send Interview Invite"
        loading={submitting}
        onConfirm={handleScheduleSubmit}
        onCancel={() => setScheduleTarget(null)}
      >
        <div className="form-row">
          <div className="form-group">
            <label className="form-label form-label-required">Date &amp; Time</label>
            <input type="datetime-local" className="form-input" value={ivForm.scheduled_at} onChange={(e) => setIvForm({ ...ivForm, scheduled_at: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Interview Type</label>
            <select className="form-select" value={ivForm.interview_type} onChange={(e) => setIvForm({ ...ivForm, interview_type: e.target.value })}>
              <option value="Video">Video</option>
              <option value="Phone">Phone</option>
              <option value="In-person">In-person</option>
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Duration (minutes)</label>
            <input type="number" className="form-input" value={ivForm.duration_minutes} onChange={(e) => setIvForm({ ...ivForm, duration_minutes: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Meeting Link</label>
            <input className="form-input" value={ivForm.meeting_link} onChange={(e) => setIvForm({ ...ivForm, meeting_link: e.target.value })} placeholder="https://meet.google.com/..." />
          </div>
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Instructions / Notes</label>
          <textarea className="form-textarea" value={ivForm.notes} onChange={(e) => setIvForm({ ...ivForm, notes: e.target.value })} />
        </div>
      </ConfirmModal>
    </div>
  );
}

export function RecruiterInterviewsTab({ interviews = [], onReload }) {
  const { showToast } = useToast();

  const handleStatus = async (id, status) => {
    try {
      await updateInterview(id, { status });
      await onReload();
      showToast(`Interview marked as ${status}.`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="heading-card">Scheduled Interviews ({interviews.length})</h2>
      </div>
      {interviews.length === 0 ? (
        <p className="text-sm text-secondary">No interviews scheduled yet. Schedule interviews from the Applicants tab.</p>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Job</th>
                <th>Scheduled For</th>
                <th>Candidate Response</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {interviews.map((iv) => (
                <tr key={iv.id}>
                  <td><strong>{iv.application?.applicant?.full_name}</strong></td>
                  <td>{iv.application?.job?.title}</td>
                  <td>{formatDateTime(iv.scheduled_at)} ({iv.interview_type})</td>
                  <td>
                    <span className={`badge ${STATUS_BADGE_MAP[iv.candidate_response] || 'badge-warning'}`}>
                      {iv.candidate_response}
                    </span>
                  </td>
                  <td><span className="badge badge-blue">{iv.status}</span></td>
                  <td>
                    <div className="flex gap-xs">
                      {iv.status === 'scheduled' && (
                        <>
                          <button type="button" className="btn btn-teal btn-sm" onClick={() => handleStatus(iv.id, 'completed')}>
                            Complete
                          </button>
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => handleStatus(iv.id, 'cancelled')}>
                            Cancel
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
