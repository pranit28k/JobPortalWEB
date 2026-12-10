import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, ExternalLink, MapPin, Search, ShieldCheck, Users } from 'lucide-react';
import { fetchPublicCompanies } from '../services/api';
import { getInitials } from '../utils/formatters';

export default function CompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPublicCompanies()
      .then(setCompanies)
      .catch(() => setCompanies([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = companies.filter((c) => {
    if (verifiedOnly && !c.is_verified) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      (c.industry || '').toLowerCase().includes(q) ||
      (c.location || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="section" style={{ paddingTop: '2.5rem' }}>
      <div className="container">
        <div className="section-header">
          <div>
            <h1 className="heading-page">Hiring Companies</h1>
            <p className="section-subtitle">Explore verified employers and browse their active openings.</p>
          </div>
          <label className="flex items-center gap-sm text-sm" style={{ cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
            />
            Verified companies only
          </label>
        </div>

        <div className="card mb-lg">
          <div className="flex items-center gap-sm">
            <Search size={18} color="var(--color-text-secondary)" />
            <input
              type="text"
              className="form-input"
              placeholder="Search by company name, industry, or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><Building2 size={22} /></div>
            <h2 className="heading-card">No companies match your search</h2>
            <p className="text-sm text-secondary mt-sm">
              Companies registered by recruiters will be listed here.
            </p>
          </div>
        ) : (
          <div className="grid grid-3">
            {filtered.map((c) => {
              const openCount = (c.jobs || []).filter((j) => j.status === 'active').length;
              return (
                <article key={c.id} className="card card-interactive flex" style={{ flexDirection: 'column', gap: '1rem' }}>
                  <div className="flex items-center gap-md">
                    <div className="company-logo">
                      {c.logo_url ? <img src={c.logo_url} alt={c.name} /> : getInitials(c.name)}
                    </div>
                    <div>
                      <div className="flex items-center gap-xs">
                        <h2 className="heading-card">{c.name}</h2>
                        {c.is_verified && <ShieldCheck size={16} color="var(--color-teal)" title="Verified Employer" />}
                      </div>
                      <div className="text-xs text-secondary">{c.industry || 'General'}</div>
                    </div>
                  </div>

                  <p className="text-sm text-secondary" style={{ flex: 1 }}>
                    {c.description || 'Employer profile on CareerConnect.'}
                  </p>

                  <div className="job-card-meta">
                    {c.location && (
                      <span className="job-card-meta-item"><MapPin size={14} /> {c.location}</span>
                    )}
                    {c.company_size && (
                      <span className="job-card-meta-item"><Users size={14} /> {c.company_size}</span>
                    )}
                  </div>

                  <div className="job-card-footer">
                    <span className="badge badge-blue">{openCount} Open Roles</span>
                    <div className="flex gap-sm">
                      {c.website && (
                        <a href={c.website} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                          Website <ExternalLink size={13} />
                        </a>
                      )}
                      <Link to={`/jobs?company=${encodeURIComponent(c.name)}`} className="btn btn-primary btn-sm">
                        View Jobs
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
