import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Briefcase, Filter, RotateCcw, Search } from 'lucide-react';
import JobCard from '../components/JobCard';
import {
  fetchActiveJobsCount,
  fetchCategories,
  fetchJobs,
  fetchMyApplications,
  fetchSavedJobs,
  toggleSavedJob,
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  EXPERIENCE_LEVELS,
  JOB_TYPES,
  SALARY_FILTER_OPTIONS,
  WORK_MODES,
} from '../utils/constants';

const EMPTY_FILTERS = {
  q: '',
  location: '',
  company: '',
  skill: '',
  categoryId: '',
  jobType: '',
  workMode: '',
  experienceLevel: '',
  minSalary: '',
  datePostedDays: '',
};

const POPULAR_LOCATIONS = [
  'Bengaluru',
  'Mumbai',
  'Pune',
  'Hyderabad',
  'Chennai',
  'Delhi',
  'Noida',
  'Gurugram',
  'Remote',
];

export default function BrowseJobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, profile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [filters, setFilters] = useState({
    ...EMPTY_FILTERS,
    q: searchParams.get('q') || '',
    location: searchParams.get('location') || '',
    company: searchParams.get('company') || '',
    skill: searchParams.get('skill') || '',
  });

  const [jobs, setJobs] = useState([]);
  const [totalActiveJobs, setTotalActiveJobs] = useState(0);
  const [categories, setCategories] = useState([]);
  const [savedIds, setSavedIds] = useState(new Set());
  const [appliedIds, setAppliedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const reqSeqRef = useRef(0);

  // Sync URL query parameters (e.g. from Homepage search or category links)
  useEffect(() => {
    const urlCategory = searchParams.get('category');
    const urlQ = searchParams.get('q') || '';
    const urlLocation = searchParams.get('location') || '';
    const urlCompany = searchParams.get('company') || '';
    const urlSkill = searchParams.get('skill') || '';

    setFilters((prev) => {
      const matchedCat = urlCategory
        ? categories.find((c) => c.slug === urlCategory)?.id || prev.categoryId
        : prev.categoryId;
      return {
        ...prev,
        q: urlQ,
        location: urlLocation,
        company: urlCompany,
        skill: urlSkill,
        categoryId: urlCategory ? matchedCat : prev.categoryId,
      };
    });
  }, [searchParams, categories]);

  const loadMeta = useCallback(async () => {
    try {
      const [catsData, totalCount] = await Promise.all([
        fetchCategories(),
        fetchActiveJobsCount(),
      ]);
      setCategories(catsData);
      setTotalActiveJobs(totalCount);
    } catch {
      // Handled by main fetch
    }
  }, []);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  const loadJobs = useCallback(async (activeFilters) => {
    const seq = ++reqSeqRef.current;
    setLoading(true);
    try {
      const jobsData = await fetchJobs(activeFilters);
      if (seq !== reqSeqRef.current) return;
      setJobs(jobsData);
    } catch (err) {
      if (seq !== reqSeqRef.current) return;
      showToast(err.message || 'Failed to load jobs.', 'error');
    } finally {
      if (seq === reqSeqRef.current) setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadJobs(filters);
    }, 200);
    return () => clearTimeout(timer);
  }, [filters, loadJobs]);

  useEffect(() => {
    if (!user?.id) {
      setSavedIds(new Set());
      setAppliedIds(new Set());
      return;
    }
    Promise.all([fetchSavedJobs(user.id), fetchMyApplications(user.id)])
      .then(([saved, apps]) => {
        setSavedIds(new Set(saved.map((s) => s.job?.id).filter(Boolean)));
        setAppliedIds(new Set(apps.map((a) => a.job_id)));
      })
      .catch(() => {});
  }, [user?.id]);

  const handleToggleSave = async (job) => {
    if (!user) {
      navigate('/login');
      return;
    }
    const currentlySaved = savedIds.has(job.id);
    try {
      const nowSaved = await toggleSavedJob(user.id, job.id, currentlySaved);
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (nowSaved) next.add(job.id);
        else next.delete(job.id);
        return next;
      });
      showToast(nowSaved ? 'Job saved to your bookmarks.' : 'Removed from saved jobs.', 'success');
    } catch (err) {
      showToast(err.message || 'Unable to update saved job.', 'error');
    }
  };

  const handleQuickApply = (job) => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (profile?.role !== 'job_seeker') {
      showToast('Only Job Seeker accounts can apply to jobs.', 'error');
      return;
    }
    navigate(`/jobs/${job.id}`);
  };

  const resetFilters = () => {
    setFilters(EMPTY_FILTERS);
    setSearchParams({});
  };

  const hasActiveFilters = Object.values(filters).some((v) => Boolean(v));

  return (
    <div className="section" style={{ paddingTop: '2.5rem' }}>
      <div className="container">
        <div className="flex flex-wrap items-center justify-between gap-md mb-lg">
          <div>
            <h1 className="heading-page">Browse Jobs</h1>
            <p className="section-subtitle">
              Explore {totalActiveJobs} active opportunities across top hiring companies.
            </p>
          </div>
          {hasActiveFilters && (
            <button type="button" className="btn btn-outline btn-sm" onClick={resetFilters}>
              <RotateCcw size={14} /> Clear Filters
            </button>
          )}
        </div>

        <div className="card mb-lg">
          <div className="grid grid-4" style={{ gap: '0.875rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="filter-q">Job Title / Keyword</label>
              <input
                id="filter-q"
                className="form-input"
                placeholder="e.g. React Developer"
                value={filters.q}
                onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="filter-skill">Required Skill</label>
              <input
                id="filter-skill"
                className="form-input"
                placeholder="e.g. Python, SQL, React"
                value={filters.skill}
                onChange={(e) => setFilters((f) => ({ ...f, skill: e.target.value }))}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="filter-company">Company</label>
              <input
                id="filter-company"
                className="form-input"
                placeholder="Company name"
                value={filters.company}
                onChange={(e) => setFilters((f) => ({ ...f, company: e.target.value }))}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="filter-location">Location</label>
              <input
                id="filter-location"
                list="popular-locations"
                className="form-input"
                placeholder="Bengaluru, Mumbai, Remote..."
                value={filters.location}
                onChange={(e) => setFilters((f) => ({ ...f, location: e.target.value }))}
              />
              <datalist id="popular-locations">
                {POPULAR_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
            </div>
          </div>
        </div>

        <div className="browse-layout">
          <aside className="card filters-sidebar">
            <div className="card-header">
              <span className="flex items-center gap-sm" style={{ fontWeight: 700 }}>
                <Filter size={17} /> Filters
              </span>
              <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
                <RotateCcw size={14} /> Clear Filters
              </button>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="filter-category">Category</label>
              <select
                id="filter-category"
                className="form-select"
                value={filters.categoryId}
                onChange={(e) => setFilters((f) => ({ ...f, categoryId: e.target.value }))}
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="filter-type">Job Type</label>
              <select
                id="filter-type"
                className="form-select"
                value={filters.jobType}
                onChange={(e) => setFilters((f) => ({ ...f, jobType: e.target.value }))}
              >
                <option value="">All Job Types</option>
                {JOB_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="filter-mode">Work Mode</label>
              <select
                id="filter-mode"
                className="form-select"
                value={filters.workMode}
                onChange={(e) => setFilters((f) => ({ ...f, workMode: e.target.value }))}
              >
                <option value="">Any Work Mode</option>
                {WORK_MODES.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="filter-exp">Experience Level</label>
              <select
                id="filter-exp"
                className="form-select"
                value={filters.experienceLevel}
                onChange={(e) => setFilters((f) => ({ ...f, experienceLevel: e.target.value }))}
              >
                <option value="">All Levels</option>
                {EXPERIENCE_LEVELS.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="filter-salary">Minimum Salary</label>
              <select
                id="filter-salary"
                className="form-select"
                value={filters.minSalary}
                onChange={(e) => setFilters((f) => ({ ...f, minSalary: e.target.value }))}
              >
                {SALARY_FILTER_OPTIONS.map((opt) => (
                  <option key={opt.label} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="filter-date">Date Posted</label>
              <select
                id="filter-date"
                className="form-select"
                value={filters.datePostedDays}
                onChange={(e) => setFilters((f) => ({ ...f, datePostedDays: e.target.value }))}
              >
                <option value="">Any Time</option>
                <option value="1">Last 24 hours</option>
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
              </select>
            </div>
          </aside>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-sm mb-md">
              <div className="text-sm text-secondary">
                Showing <strong>{jobs.length}</strong> of <strong>{totalActiveJobs}</strong> available {totalActiveJobs === 1 ? 'job' : 'jobs'}
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  loadMeta();
                  loadJobs(filters);
                }}
              >
                <Search size={14} /> Refresh Results
              </button>
            </div>

            {loading ? (
              <div className="loading-center">
                <div className="spinner" />
                <p className="text-sm text-secondary">Searching opportunities...</p>
              </div>
            ) : jobs.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <Briefcase size={22} />
                </div>
                <h3 className="heading-card">No matching jobs found</h3>
                <p className="text-sm text-secondary mt-sm mb-md">
                  Try adjusting your search keywords or resetting the sidebar filters.
                </p>
                <button type="button" className="btn btn-primary btn-sm" onClick={resetFilters}>
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-2">
                {jobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    isSaved={savedIds.has(job.id)}
                    isApplied={appliedIds.has(job.id)}
                    onToggleSave={handleToggleSave}
                    onApply={handleQuickApply}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
