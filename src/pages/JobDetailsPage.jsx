import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Briefcase,
  Calendar,
  CheckCircle2,
  DollarSign,
  Flag,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  applyToJob,
  fetchJobById,
  fetchMyApplications,
  fetchSavedJobs,
  fetchSeekerFullProfile,
  submitReport,
  toggleSavedJob,
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatRelativeDate, formatSalaryRange, getInitials, isJobExpired } from '../utils/formatters';
import { analyzeJobMatch } from '../utils/matching';
import ConfirmModal from '../components/ConfirmModal';

export default function JobDetailsPage() {
  const { id } = useParams();
  const { user, profile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [seekerSkills, setSeekerSkills] = useState([]);
  const [isSaved, setIsSaved] = useState(false);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [loading, setLoading] = useState(true);

  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Misleading job description');
  const [reportDetails, setReportDetails] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchJobById(id)
      .then((data) => {
        if (active) setJob(data);
      })
      .catch(() => {
        if (active) setJob(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!user?.id || !id) return;
    Promise.all([
      fetchSavedJobs(user.id),
      fetchMyApplications(user.id),
      profile?.role === 'job_seeker' ? fetchSeekerFullProfile(user.id) : Promise.resolve(null),
    ])
      .then(([saved, apps, full]) => {
        setIsSaved(saved.some((s) => s.job?.id === id));
        setAlreadyApplied(apps.some((a) => a.job_id === id));
        if (full) {
          setResumes(full.resumes || []);
          const primary = (full.resumes || []).find((r) => r.is_primary) || full.resumes?.[0];
          if (primary) setSelectedResumeId(primary.id);
          setSeekerSkills((full.skills || []).map((s) => s.skill?.name).filter(Boolean));
        }
      })
      .catch(() => {});
  }, [user?.id, id, profile?.role]);

  if (loading) {
    return (
      <div className="loading-center" style={{ minHeight: '55vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="container section">
        <div className="empty-state">
          <h2 className="heading-card">Job not found</h2>
          <p className="text-sm text-secondary mt-sm mb-md">This listing may have been closed or removed.</p>
          <Link to="/jobs" className="btn btn-primary btn-sm">Back to Jobs</Link>
        </div>
      </div>
    );
  }

  const requiredSkills = (job.job_skills || []).map((js) => js.skill?.name).filter(Boolean);
  const expired = isJobExpired(job) || job.status !== 'active';
  const matchInfo = profile?.role === 'job_seeker' ? analyzeJobMatch(seekerSkills, requiredSkills) : null;

  const handleToggleSave = async () => {
    if (!user) return navigate('/login');
    try {
      const next = await toggleSavedJob(user.id, job.id, isSaved);
      setIsSaved(next);
      showToast(next ? 'Job saved.' : 'Removed from saved jobs.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleApplySubmit = async () => {
    if (!user) return navigate('/login');
    setSubmitting(true);
    try {
      await applyToJob({
        jobId: job.id,
        applicantId: user.id,
        resumeId: selectedResumeId || null,
        coverLetter,
      });
      setAlreadyApplied(true);
      setApplyModalOpen(false);
      showToast('Application submitted successfully!', 'success');
    } catch (err) {
      showToast(err.message || 'Unable to submit application.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReportSubmit = async () => {
    if (!user) return navigate('/login');
    setSubmitting(true);
    try {
      await submitReport({
        job_id: job.id,
        reporter_id: user.id,
        reason: reportReason,
        details: reportDetails,
        report_type: 'job_report',
      });
      setReportModalOpen(false);
      setReportDetails('');
      showToast('Report submitted for admin review.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to submit report.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="section" style={{ paddingTop: '2.5rem' }}>
      <div className="container">
        <Link to="/jobs" className="btn btn-ghost btn-sm mb-md">
          <ArrowLeft size={16} /> Back to Browse Jobs
        </Link>

        <div className="job-details-grid">
          <div className="card">
            <div className="flex flex-wrap items-center justify-between gap-md mb-lg">
              <div className="flex items-center gap-md">
                <div className="company-logo" style={{ width: 60, height: 60 }}>
                  {job.company?.logo_url ? (
                    <img src={job.company.logo_url} alt={job.company.name} />
                  ) : (
                    getInitials(job.company?.name)
                  )}
                </div>
                <div>
                  <h1 className="heading-page" style={{ fontSize: '1.75rem' }}>{job.title}</h1>
                  <div className="flex items-center gap-xs text-secondary mt-sm">
                    <span style={{ fontWeight: 600 }}>{job.company?.name}</span>
                    {job.company?.is_verified && <ShieldCheck size={16} color="var(--color-teal)" />}
                    <span>• {job.location}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-sm">
                <button type="button" className="btn btn-outline btn-sm" onClick={handleToggleSave}>
                  <Bookmark size={15} fill={isSaved ? 'currentColor' : 'none'} />
                  {isSaved ? 'Saved' : 'Save'}
                </button>
                {user && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setReportModalOpen(true)}>
                    <Flag size={15} /> Report
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-sm mb-lg">
              <span className="badge badge-blue">{job.job_type}</span>
              <span className="badge badge-teal">{job.work_mode}</span>
              <span className="badge badge-slate">{job.experience_level}</span>
              {job.category?.name && <span className="badge badge-slate">{job.category.name}</span>}
              {expired && <span className="badge badge-danger">Closed / Expired</span>}
            </div>

            <div className="mb-lg">
              <h2 className="heading-card mb-sm">Job Description</h2>
              <p className="text-secondary" style={{ whiteSpace: 'pre-line' }}>{job.description}</p>
            </div>

            {job.responsibilities && (
              <div className="mb-lg">
                <h2 className="heading-card mb-sm">Responsibilities</h2>
                <p className="text-secondary" style={{ whiteSpace: 'pre-line' }}>{job.responsibilities}</p>
              </div>
            )}

            {job.qualifications && (
              <div className="mb-lg">
                <h2 className="heading-card mb-sm">Qualifications</h2>
                <p className="text-secondary" style={{ whiteSpace: 'pre-line' }}>{job.qualifications}</p>
              </div>
            )}

            {requiredSkills.length > 0 && (
              <div className="mb-lg">
                <h2 className="heading-card mb-sm">Required Skills</h2>
                <div className="flex flex-wrap gap-xs">
                  {requiredSkills.map((s) => (
                    <span key={s} className="badge badge-blue">{s}</span>
                  ))}
                </div>
              </div>
            )}

            {job.preferred_skills?.length > 0 && (
              <div>
                <h2 className="heading-card mb-sm">Preferred Skills</h2>
                <div className="flex flex-wrap gap-xs">
                  {job.preferred_skills.map((s) => (
                    <span key={s} className="badge badge-slate">{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="card">
              <h2 className="heading-card mb-md">Job Overview</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }} className="text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-secondary flex items-center gap-xs"><DollarSign size={15} /> Salary</span>
                  <strong>{formatSalaryRange(job.salary_min, job.salary_max, job.salary_currency)}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-secondary flex items-center gap-xs"><MapPin size={15} /> Location</span>
                  <strong>{job.location}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-secondary flex items-center gap-xs"><Briefcase size={15} /> Experience</span>
                  <strong>{job.experience_min}–{job.experience_max} yrs</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-secondary flex items-center gap-xs"><Users size={15} /> Openings</span>
                  <strong>{job.openings}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-secondary flex items-center gap-xs"><Calendar size={15} /> Posted</span>
                  <strong>{formatRelativeDate(job.created_at)}</strong>
                </div>
                {job.application_deadline && (
                  <div className="flex items-center justify-between">
                    <span className="text-secondary">Deadline</span>
                    <strong>{new Date(job.application_deadline).toLocaleDateString()}</strong>
                  </div>
                )}
              </div>

              <div className="mt-lg">
                {alreadyApplied ? (
                  <div className="alert alert-success" style={{ marginBottom: 0 }}>
                    <CheckCircle2 size={18} />
                    <span>You have already applied for this role.</span>
                  </div>
                ) : profile && profile.role !== 'job_seeker' ? (
                  <div className="alert alert-info" style={{ marginBottom: 0 }}>
                    <span>Sign in as a Job Seeker to submit applications.</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary btn-lg"
                    style={{ width: '100%' }}
                    disabled={expired}
                    onClick={() => {
                      if (!user) navigate('/login');
                      else setApplyModalOpen(true);
                    }}
                  >
                    {expired ? 'Applications Closed' : 'Apply for this Job'}
                  </button>
                )}
              </div>
            </div>

            {matchInfo && (
              <div className="card">
                <div className="flex items-center justify-between mb-sm">
                  <h3 className="heading-card">Skill Match Analysis</h3>
                  <span className={`badge ${matchInfo.matchPercentage >= 70 ? 'badge-success' : 'badge-warning'}`}>
                    {matchInfo.matchPercentage}%
                  </span>
                </div>
                <p className="text-xs text-secondary mb-md">{matchInfo.explanation}</p>
                {matchInfo.matchingSkills.length > 0 && (
                  <div className="mb-sm">
                    <div className="text-xs" style={{ fontWeight: 600, marginBottom: 4 }}>Matching Skills</div>
                    <div className="flex flex-wrap gap-xs">
                      {matchInfo.matchingSkills.map((s) => (
                        <span key={s} className="badge badge-success">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
                {matchInfo.missingSkills.length > 0 && (
                  <div>
                    <div className="text-xs" style={{ fontWeight: 600, marginBottom: 4 }}>Missing Skills</div>
                    <div className="flex flex-wrap gap-xs">
                      {matchInfo.missingSkills.map((s) => (
                        <span key={s} className="badge badge-warning">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </aside>
        </div>
      </div>

      <ConfirmModal
        open={applyModalOpen}
        title={`Apply to ${job.title}`}
        confirmLabel="Submit Application"
        loading={submitting}
        onConfirm={handleApplySubmit}
        onCancel={() => setApplyModalOpen(false)}
      >
        <div className="form-group">
          <label className="form-label" htmlFor="apply-resume">Select Resume</label>
          <select
            id="apply-resume"
            className="form-select"
            value={selectedResumeId}
            onChange={(e) => setSelectedResumeId(e.target.value)}
          >
            <option value="">Apply with profile only (no resume attached)</option>
            {resumes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title} {r.is_primary ? '(Primary)' : ''}
              </option>
            ))}
          </select>
          {resumes.length === 0 && (
            <span className="form-hint">
              Tip: Upload a PDF resume in <Link to="/dashboard/seeker/resumes" style={{ color: 'var(--color-primary)' }}>My Resume</Link>.
            </span>
          )}
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="apply-cover">Cover Letter / Note to Recruiter</label>
          <textarea
            id="apply-cover"
            className="form-textarea"
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            placeholder="Briefly highlight why you are a strong fit for this role..."
          />
        </div>
      </ConfirmModal>

      <ConfirmModal
        open={reportModalOpen}
        title="Report Job Listing"
        confirmLabel="Submit Report"
        confirmVariant="btn-danger"
        loading={submitting}
        onConfirm={handleReportSubmit}
        onCancel={() => setReportModalOpen(false)}
      >
        <div className="form-group">
          <label className="form-label" htmlFor="report-reason">Reason</label>
          <select
            id="report-reason"
            className="form-select"
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
          >
            <option>Misleading job description</option>
            <option>Suspected spam or scam</option>
            <option>Discriminatory or inappropriate content</option>
            <option>Expired or duplicate listing</option>
          </select>
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="report-details">Additional Details</label>
          <textarea
            id="report-details"
            className="form-textarea"
            value={reportDetails}
            onChange={(e) => setReportDetails(e.target.value)}
            placeholder="Provide context to help administrators review this listing..."
          />
        </div>
      </ConfirmModal>
    </div>
  );
}
