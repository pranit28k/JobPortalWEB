import { Link } from 'react-router-dom';
import { Award, Lock, ShieldCheck, Users } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="section" style={{ paddingTop: '2.5rem' }}>
      <div className="container">
        <div className="card mb-lg" style={{ padding: '2.5rem' }}>
          <span className="badge badge-blue mb-md">About CareerConnect</span>
          <h1 className="heading-page mb-md">Connecting Talent and Verified Employers With Clarity</h1>
          <p className="text-secondary" style={{ maxWidth: 780, fontSize: '1.0625rem' }}>
            CareerConnect is a centralized employment and recruitment platform designed to eliminate fragmented job boards, opaque application black holes, and unverified postings. Every workflow is built around role-based security, real-time transparency, and structured candidate-recruiter collaboration.
          </p>
          <div className="flex flex-wrap gap-md mt-lg">
            <Link to="/jobs" className="btn btn-primary">Explore Open Roles</Link>
            <Link to="/register" className="btn btn-outline">Create Free Account</Link>
          </div>
        </div>

        <div className="grid grid-3">
          <div className="card">
            <Users size={24} color="var(--color-primary)" className="mb-md" />
            <h2 className="heading-card mb-sm">Built for Candidates</h2>
            <p className="text-sm text-secondary">
              Maintain rich profiles, upload private PDFs or create builder resumes, match skills to roles, and track every status change.
            </p>
          </div>
          <div className="card">
            <Award size={24} color="var(--color-teal)" className="mb-md" />
            <h2 className="heading-card mb-sm">Built for Hiring Teams</h2>
            <p className="text-sm text-secondary">
              Publish structured job openings, shortlist top applicants, review resumes securely, and schedule interviews in one pipeline.
            </p>
          </div>
          <div className="card">
            <Lock size={24} color="var(--color-navy)" className="mb-md" />
            <h2 className="heading-card mb-sm">Security &amp; Governance</h2>
            <p className="text-sm text-secondary">
              PostgreSQL Row Level Security, company verification reviews, and report moderation keep platform data safe and trustworthy.
            </p>
          </div>
        </div>

        <div className="card mt-lg flex flex-wrap items-center justify-between gap-md">
          <div className="flex items-center gap-md">
            <ShieldCheck size={28} color="var(--color-teal)" />
            <div>
              <h3 className="heading-card">Have questions about partnering or verification?</h3>
              <p className="text-sm text-secondary">Reach out directly to the CareerConnect support team.</p>
            </div>
          </div>
          <Link to="/contact" className="btn btn-navy">Contact Us</Link>
        </div>
      </div>
    </div>
  );
}
