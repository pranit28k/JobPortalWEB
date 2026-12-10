import { Link } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  CheckCircle2,
  Clock,
  DollarSign,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { formatRelativeDate, formatSalaryRange, getInitials, isJobExpired } from '../utils/formatters';

export default function JobCard({
  job,
  isSaved = false,
  isApplied = false,
  onToggleSave,
  onApply,
  matchInfo = null,
}) {
  const companyName = job.company?.name || 'Employer';
  const skills = (job.job_skills || []).map((js) => js.skill?.name).filter(Boolean);
  const expired = isJobExpired(job) || job.status !== 'active';

  return (
    <article className="card card-interactive job-card">
      <div className="job-card-top">
        <div className="job-card-company">
          <div className="company-logo" aria-hidden="true">
            {job.company?.logo_url ? (
              <img src={job.company.logo_url} alt={companyName} />
            ) : (
              getInitials(companyName)
            )}
          </div>
          <div style={{ minWidth: 0 }}>
            <Link to={`/jobs/${job.id}`} className="job-card-title">
              {job.title}
            </Link>
            <div className="flex items-center gap-xs text-sm text-secondary" style={{ marginTop: 2 }}>
              <span>{companyName}</span>
              {job.company?.is_verified && (
                <ShieldCheck size={15} color="var(--color-teal)" title="Verified Company" />
              )}
            </div>
          </div>
        </div>
        {onToggleSave && (
          <button
            type="button"
            className={`bookmark-btn ${isSaved ? 'saved' : ''}`}
            onClick={() => onToggleSave(job)}
            aria-label={isSaved ? 'Remove saved job' : 'Save job'}
            title={isSaved ? 'Saved' : 'Save job'}
          >
            <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>

      <div className="job-card-meta">
        <span className="job-card-meta-item">
          <MapPin size={14} /> {job.location}
        </span>
        <span className="job-card-meta-item">
          <DollarSign size={14} /> {formatSalaryRange(job.salary_min, job.salary_max, job.salary_currency)}
        </span>
        <span className="job-card-meta-item">
          <Briefcase size={14} /> {job.experience_level}
        </span>
        <span className="job-card-meta-item">
          <Clock size={14} /> {formatRelativeDate(job.created_at)}
        </span>
      </div>

      <div className="flex flex-wrap gap-xs">
        <span className="badge badge-blue">{job.job_type}</span>
        <span className="badge badge-teal">{job.work_mode}</span>
        {matchInfo && (
          <span className={`badge ${matchInfo.matchPercentage >= 70 ? 'badge-success' : 'badge-warning'}`}>
            {matchInfo.matchPercentage}% Match
          </span>
        )}
      </div>

      {skills.length > 0 && (
        <div className="job-card-skills">
          {skills.slice(0, 5).map((skill) => (
            <span key={skill} className="badge badge-slate">
              {skill}
            </span>
          ))}
          {skills.length > 5 && <span className="badge badge-slate">+{skills.length - 5}</span>}
        </div>
      )}

      {matchInfo?.explanation && (
        <p className="text-xs text-secondary">{matchInfo.explanation}</p>
      )}

      <div className="job-card-footer">
        <Link to={`/jobs/${job.id}`} className="btn btn-outline btn-sm">
          View Details
        </Link>
        {isApplied ? (
          <span className="badge badge-success">
            <CheckCircle2 size={13} /> Applied
          </span>
        ) : onApply ? (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onApply(job)}
            disabled={expired}
          >
            {expired ? 'Closed' : 'Apply Now'}
          </button>
        ) : (
          <Link to={`/jobs/${job.id}`} className="btn btn-primary btn-sm">
            Apply
          </Link>
        )}
      </div>
    </article>
  );
}
