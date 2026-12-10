import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Search, Sparkles } from 'lucide-react';
import JobCard from '../../components/JobCard';
import { analyzeJobMatch } from '../../utils/matching';
import { toggleSavedJob } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function SeekerJobsAndMatchesTab({
  mode = 'find', // 'find' | 'recommended' | 'saved'
  jobs = [],
  savedJobs = [],
  applications = [],
  seekerSkills = [],
  onReload,
}) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [selectedGapJobId, setSelectedGapJobId] = useState('');

  const savedSet = useMemo(() => new Set(savedJobs.map((s) => s.job?.id).filter(Boolean)), [savedJobs]);
  const appliedSet = useMemo(() => new Set(applications.map((a) => a.job_id)), [applications]);

  const handleToggleSave = async (job) => {
    try {
      const nowSaved = await toggleSavedJob(user.id, job.id, savedSet.has(job.id));
      await onReload();
      showToast(nowSaved ? 'Job bookmarked.' : 'Removed from saved jobs.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleApply = (job) => {
    navigate(`/jobs/${job.id}`);
  };

  const recommendedList = useMemo(() => {
    return jobs
      .map((job) => {
        const reqSkills = (job.job_skills || []).map((js) => js.skill?.name).filter(Boolean);
        return { job, matchInfo: analyzeJobMatch(seekerSkills, reqSkills) };
      })
      .sort((a, b) => b.matchInfo.matchPercentage - a.matchInfo.matchPercentage);
  }, [jobs, seekerSkills]);

  if (mode === 'saved') {
    const list = savedJobs.map((s) => s.job).filter(Boolean);
    return list.length === 0 ? (
      <div className="empty-state">
        <div className="empty-state-icon"><Briefcase size={22} /></div>
        <h2 className="heading-card">No saved jobs yet</h2>
        <p className="text-sm text-secondary mt-sm">Bookmark jobs while browsing to review and apply later.</p>
      </div>
    ) : (
      <div className="grid grid-2">
        {list.map((job) => (
          <JobCard
            key={job.id}
            job={job}
            isSaved
            isApplied={appliedSet.has(job.id)}
            onToggleSave={handleToggleSave}
            onApply={handleApply}
          />
        ))}
      </div>
    );
  }

  if (mode === 'recommended') {
    const gapTarget =
      recommendedList.find((r) => r.job.id === selectedGapJobId) || recommendedList[0] || null;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="heading-card flex items-center gap-sm">
                <Sparkles size={18} color="var(--color-primary)" /> Skill Gap Analyzer
              </h2>
              <p className="text-xs text-secondary">
                Compare your profile skills ({seekerSkills.length}) against any active role.
              </p>
            </div>
            {recommendedList.length > 0 && (
              <select
                className="form-select"
                style={{ width: 280 }}
                value={gapTarget?.job.id || ''}
                onChange={(e) => setSelectedGapJobId(e.target.value)}
              >
                {recommendedList.map(({ job, matchInfo }) => (
                  <option key={job.id} value={job.id}>
                    {job.title} ({matchInfo.matchPercentage}% match)
                  </option>
                ))}
              </select>
            )}
          </div>

          {gapTarget ? (
            <div>
              <p className="text-sm text-secondary mb-md">{gapTarget.matchInfo.explanation}</p>
              <div className="grid grid-2">
                <div>
                  <div className="text-xs mb-sm" style={{ fontWeight: 700, color: 'var(--color-success)' }}>
                    Matching Skills ({gapTarget.matchInfo.matchingSkills.length})
                  </div>
                  <div className="flex flex-wrap gap-xs">
                    {gapTarget.matchInfo.matchingSkills.length > 0 ? (
                      gapTarget.matchInfo.matchingSkills.map((s) => (
                        <span key={s} className="badge badge-success">{s}</span>
                      ))
                    ) : (
                      <span className="text-xs text-muted">No overlapping skills detected yet.</span>
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-xs mb-sm" style={{ fontWeight: 700, color: '#B45309' }}>
                    Missing Skills / Suggested Learning ({gapTarget.matchInfo.missingSkills.length})
                  </div>
                  <div className="flex flex-wrap gap-xs">
                    {gapTarget.matchInfo.missingSkills.length > 0 ? (
                      gapTarget.matchInfo.missingSkills.map((s) => (
                        <span key={s} className="badge badge-warning">{s}</span>
                      ))
                    ) : (
                      <span className="text-xs text-muted">You cover all listed required skills!</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-secondary">No active jobs available to analyze right now.</p>
          )}
        </div>

        <div className="grid grid-2">
          {recommendedList.map(({ job, matchInfo }) => (
            <JobCard
              key={job.id}
              job={job}
              matchInfo={matchInfo}
              isSaved={savedSet.has(job.id)}
              isApplied={appliedSet.has(job.id)}
              onToggleSave={handleToggleSave}
              onApply={handleApply}
            />
          ))}
        </div>
      </div>
    );
  }

  const filtered = jobs.filter((j) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      j.title.toLowerCase().includes(q) ||
      (j.company?.name || '').toLowerCase().includes(q) ||
      (j.location || '').toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <div className="card mb-lg">
        <div className="flex items-center gap-sm">
          <Search size={18} color="var(--color-text-secondary)" />
          <input
            className="form-input"
            placeholder="Quick search jobs by title, company, or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      <div className="grid grid-2">
        {filtered.map((job) => (
          <JobCard
            key={job.id}
            job={job}
            isSaved={savedSet.has(job.id)}
            isApplied={appliedSet.has(job.id)}
            onToggleSave={handleToggleSave}
            onApply={handleApply}
          />
        ))}
      </div>
    </div>
  );
}
