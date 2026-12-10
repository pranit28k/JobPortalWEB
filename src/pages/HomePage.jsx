import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  Cloud,
  Code2,
  Headphones,
  Landmark,
  Layers,
  Lock,
  MapPin,
  Megaphone,
  Quote,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import JobCard from '../components/JobCard';
import { fetchJobs, fetchPublicCompanies } from '../services/api';
import { POPULAR_CATEGORIES } from '../utils/constants';
import { getInitials } from '../utils/formatters';

const CATEGORY_ICONS = {
  'software-engineering': Code2,
  'product-design': Layers,
  'data-analytics': BarChart3,
  'cloud-devops': Cloud,
  'marketing-growth': Megaphone,
  'finance-operations': Landmark,
  'human-resources': Users,
  'customer-success': Headphones,
};

export default function HomePage() {
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    Promise.all([fetchJobs({ limit: 6 }), fetchPublicCompanies()])
      .then(([jobsData, companiesData]) => {
        if (!active) return;
        setFeaturedJobs(jobsData);
        setCompanies(companiesData.slice(0, 6));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (location.trim()) params.set('location', location.trim());
    navigate(`/jobs${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <>
      {/* 2 & 3. Hero Section + Job Search Bar */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <div className="hero-eyebrow">
              <Sparkles size={15} /> Smart Centralized Employment &amp; Recruitment
            </div>
            <h1 className="heading-hero hero-title">
              Find Your Future. Build Your Career.
            </h1>
            <p className="hero-desc">
              Discover opportunities, connect with trusted employers, and take the next step in your professional journey.
            </p>

            <form onSubmit={handleSearch} className="hero-search-bar">
              <div className="hero-search-field">
                <Search size={18} color="var(--color-text-secondary)" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Job title, skills, or company"
                  aria-label="Job title or skills search"
                />
              </div>
              <div className="hero-search-field">
                <MapPin size={18} color="var(--color-text-secondary)" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City, state, or Remote"
                  aria-label="Location"
                />
              </div>
              <button type="submit" className="btn btn-primary btn-lg">
                Search Jobs
              </button>
            </form>

            <div className="hero-trust-row">
              <span className="hero-trust-item">
                <CheckCircle2 size={16} color="var(--color-teal)" /> Verified Employers
              </span>
              <span className="hero-trust-item">
                <CheckCircle2 size={16} color="var(--color-teal)" /> Real-Time Application Tracking
              </span>
              <span className="hero-trust-item">
                <CheckCircle2 size={16} color="var(--color-teal)" /> Private Resume Storage
              </span>
            </div>
          </div>

          <div className="hero-visual" aria-label="CareerConnect Platform Preview">
            <div className="hero-visual-panel">
              <div className="flex items-center justify-between mb-md">
                <div>
                  <div className="text-xs" style={{ color: '#93C5FD', fontWeight: 600 }}>LIVE HIRING PIPELINE</div>
                  <div style={{ fontSize: '1.125rem', fontWeight: 700, marginTop: 2 }}>Candidate &amp; Recruiter Sync</div>
                </div>
                <span className="badge badge-teal">Real-Time</span>
              </div>
              <div className="progress-track" style={{ backgroundColor: 'rgba(255,255,255,0.14)' }}>
                <div className="progress-fill" style={{ width: '82%' }} />
              </div>
              <div className="flex justify-between text-xs mt-sm" style={{ color: '#CBD5E1' }}>
                <span>Applied → Shortlisted → Interview</span>
                <span>82% Match Readiness</span>
              </div>
            </div>

            <div className="hero-visual-metric-row">
              <div className="hero-visual-panel" style={{ marginBottom: 0 }}>
                <div className="text-xs" style={{ color: '#93C5FD' }}>ROLE-BASED ACCESS</div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: 4 }}>3 Dashboards</div>
                <div className="text-xs mt-sm" style={{ color: '#CBD5E1' }}>Seeker, Recruiter &amp; Admin</div>
              </div>
              <div className="hero-visual-panel" style={{ marginBottom: 0 }}>
                <div className="text-xs" style={{ color: '#93C5FD' }}>DATA PROTECTION</div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: 4 }}>RLS Secured</div>
                <div className="text-xs mt-sm" style={{ color: '#CBD5E1' }}>Signed Resume URLs</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Popular Categories */}
      <section className="section section-white">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="heading-section">Popular Categories</h2>
              <p className="section-subtitle">Explore openings across high-demand disciplines and industries.</p>
            </div>
            <Link to="/jobs" className="btn btn-outline btn-sm">
              All Categories <ArrowRight size={15} />
            </Link>
          </div>
          <div className="grid grid-4">
            {POPULAR_CATEGORIES.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.slug] || Briefcase;
              return (
                <Link
                  key={cat.slug}
                  to={`/jobs?category=${encodeURIComponent(cat.slug)}`}
                  className="category-card"
                >
                  <div className="category-icon">
                    <Icon size={20} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9375rem' }}>{cat.name}</div>
                    <div className="text-xs text-secondary">{cat.countLabel}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Featured Jobs */}
      <section className="section section-subtle">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="heading-section">Featured Jobs</h2>
              <p className="section-subtitle">Recent verified openings published directly by hiring teams.</p>
            </div>
            <Link to="/jobs" className="btn btn-primary btn-sm">
              Browse All Jobs <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className="loading-center">
              <div className="spinner" />
              <p className="text-sm text-secondary">Loading active roles...</p>
            </div>
          ) : featuredJobs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <Briefcase size={22} />
              </div>
              <h3 className="heading-card">No active job listings yet</h3>
              <p className="text-sm text-secondary mt-sm mb-md">
                Once recruiters publish roles in your connected Supabase database, they will appear here automatically.
              </p>
              <Link to="/register" className="btn btn-primary btn-sm">
                Post the First Job
              </Link>
            </div>
          ) : (
            <div className="grid grid-3">
              {featuredJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. Top Hiring Companies */}
      <section className="section section-white">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="heading-section">Top Hiring Companies</h2>
              <p className="section-subtitle">Connect with verified employers actively growing their teams.</p>
            </div>
            <Link to="/companies" className="btn btn-outline btn-sm">
              Explore Companies <ArrowRight size={15} />
            </Link>
          </div>

          {companies.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
              <Building2 size={28} color="var(--color-primary)" style={{ margin: '0 auto 0.75rem' }} />
              <p className="text-secondary text-sm">
                Employer profiles created by verified recruiters appear here.{' '}
                <Link to="/register" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                  Register as a Recruiter
                </Link>
              </p>
            </div>
          ) : (
            <div className="grid grid-3">
              {companies.map((c) => {
                const openCount = (c.jobs || []).filter((j) => j.status === 'active').length;
                return (
                  <div key={c.id} className="card card-interactive">
                    <div className="flex items-center gap-md mb-md">
                      <div className="company-logo">
                        {c.logo_url ? <img src={c.logo_url} alt={c.name} /> : getInitials(c.name)}
                      </div>
                      <div>
                        <div className="flex items-center gap-xs">
                          <h3 className="heading-card">{c.name}</h3>
                          {c.is_verified && <ShieldCheck size={16} color="var(--color-teal)" />}
                        </div>
                        <div className="text-xs text-secondary">{c.industry || 'Technology'} • {c.location || 'Global'}</div>
                      </div>
                    </div>
                    <p className="text-sm text-secondary mb-md" style={{ minHeight: 42 }}>
                      {c.description ? c.description.slice(0, 110) : 'Building impactful teams and modern products.'}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="badge badge-blue">{openCount} Open Roles</span>
                      <Link to={`/jobs?company=${encodeURIComponent(c.name)}`} className="text-sm" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                        View Jobs →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 7. How It Works */}
      <section className="section section-subtle">
        <div className="container">
          <div className="section-header-center">
            <h2 className="heading-section">How CareerConnect Works</h2>
            <p className="section-subtitle">
              Streamlined workflows built for both candidates and hiring teams.
            </p>
          </div>
          <div className="grid grid-3">
            <div className="card">
              <div className="step-number">1</div>
              <h3 className="heading-card mb-sm">Create Your Profile &amp; Resume</h3>
              <p className="text-sm text-secondary">
                Build a comprehensive candidate profile with skills, projects, and securely stored PDF or builder resumes.
              </p>
            </div>
            <div className="card">
              <div className="step-number">2</div>
              <h3 className="heading-card mb-sm">Discover &amp; Match Opportunities</h3>
              <p className="text-sm text-secondary">
                Filter openings by salary, work mode, and skill alignment, and apply in seconds with one-click tracking.
              </p>
            </div>
            <div className="card">
              <div className="step-number">3</div>
              <h3 className="heading-card mb-sm">Track Status &amp; Interview</h3>
              <p className="text-sm text-secondary">
                Receive instant status updates, accept interview invitations, and move smoothly from shortlist to offer.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Why CareerConnect */}
      <section className="section section-white">
        <div className="container">
          <div className="section-header-center">
            <h2 className="heading-section">Why CareerConnect</h2>
            <p className="section-subtitle">
              Engineered for trust, clarity, and security across every stage of recruitment.
            </p>
          </div>
          <div className="grid grid-4">
            <div className="card">
              <ShieldCheck size={24} color="var(--color-primary)" className="mb-md" />
              <h3 className="heading-card mb-sm">Verified Employers</h3>
              <p className="text-sm text-secondary">
                Dedicated admin verification workflows validate company legitimacy before badges are issued.
              </p>
            </div>
            <div className="card">
              <Lock size={24} color="var(--color-teal)" className="mb-md" />
              <h3 className="heading-card mb-sm">Private Resume Vault</h3>
              <p className="text-sm text-secondary">
                Resumes live in private storage accessed strictly via time-limited signed URLs for authorized recruiters.
              </p>
            </div>
            <div className="card">
              <Zap size={24} color="var(--color-primary)" className="mb-md" />
              <h3 className="heading-card mb-sm">Real-Time Updates</h3>
              <p className="text-sm text-secondary">
                Instant notifications when applications move to Shortlisted, Interview Scheduled, or Selected.
              </p>
            </div>
            <div className="card">
              <Award size={24} color="var(--color-teal)" className="mb-md" />
              <h3 className="heading-card mb-sm">Skill Gap Insights</h3>
              <p className="text-sm text-secondary">
                Compare your skills against any vacancy to see matching strengths and focused areas to grow.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Platform Statistics */}
      <section className="stats-banner">
        <div className="container">
          <div className="grid grid-4">
            <div className="stat-tile">
              <div className="stat-tile-value">100%</div>
              <div className="stat-tile-label">RLS-Protected Tables</div>
            </div>
            <div className="stat-tile">
              <div className="stat-tile-value">3 Roles</div>
              <div className="stat-tile-label">Seeker, Recruiter &amp; Admin</div>
            </div>
            <div className="stat-tile">
              <div className="stat-tile-value">6 Stages</div>
              <div className="stat-tile-label">Transparent Application Pipeline</div>
            </div>
            <div className="stat-tile">
              <div className="stat-tile-value">Real-Time</div>
              <div className="stat-tile-label">Notifications &amp; Interview Sync</div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Testimonials */}
      <section className="section section-subtle">
        <div className="container">
          <div className="section-header-center">
            <h2 className="heading-section">Trusted by Candidates &amp; Hiring Teams</h2>
            <p className="section-subtitle">Designed around real hiring bottlenecks to keep everyone aligned.</p>
          </div>
          <div className="grid grid-3">
            <div className="card">
              <Quote size={20} color="var(--color-primary)" className="mb-md" />
              <p className="text-sm text-secondary mb-md">
                "Knowing exact application status history and confirming interview invites inside one dashboard removed all the guesswork from my job search."
              </p>
              <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>Ananya Sharma</div>
              <div className="text-xs text-muted">Full-Stack Engineer</div>
            </div>
            <div className="card">
              <Quote size={20} color="var(--color-primary)" className="mb-md" />
              <p className="text-sm text-secondary mb-md">
                "Shortlisting candidates, reviewing private resumes safely, and scheduling interviews directly from the applicant table cut our screening time in half."
              </p>
              <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>David Chen</div>
              <div className="text-xs text-muted">Engineering Talent Lead</div>
            </div>
            <div className="card">
              <Quote size={20} color="var(--color-primary)" className="mb-md" />
              <p className="text-sm text-secondary mb-md">
                "Company verification and job report moderation give candidates confidence that every active listing is authentic and current."
              </p>
              <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>Elena Martinez</div>
              <div className="text-xs text-muted">People Operations Director</div>
            </div>
          </div>
        </div>
      </section>

      {/* 11. Call-To-Action */}
      <section className="section section-white">
        <div className="container">
          <div className="cta-banner">
            <div style={{ maxWidth: 600 }}>
              <h2 className="heading-section" style={{ color: 'var(--color-white)' }}>
                Ready to take the next step in your career or hiring?
              </h2>
              <p className="mt-sm" style={{ color: '#DBEAFE' }}>
                Create your free CareerConnect account as a Job Seeker or Recruiter in under a minute.
              </p>
            </div>
            <div className="flex flex-wrap gap-md">
              <Link to="/register" className="btn btn-lg" style={{ backgroundColor: '#FFFFFF', color: 'var(--color-navy)' }}>
                Get Started Free
              </Link>
              <Link to="/jobs" className="btn btn-lg" style={{ border: '1px solid rgba(255,255,255,0.4)', color: '#FFFFFF' }}>
                Explore Open Jobs
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
