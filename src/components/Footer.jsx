import { Link } from 'react-router-dom';
import { Briefcase } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand-logo" style={{ color: 'var(--color-white)', marginBottom: '0.875rem' }}>
              <span className="brand-logo-mark">
                <Briefcase size={18} />
              </span>
              <span>CareerConnect</span>
            </Link>
            <p className="text-sm" style={{ color: '#94A3B8', maxWidth: 320 }}>
              A smart centralized employment and recruitment platform connecting ambitious candidates, verified employers, and streamlined hiring workflows.
            </p>
          </div>

          <div>
            <div className="footer-heading">For Job Seekers</div>
            <div className="footer-links">
              <Link to="/jobs">Browse Jobs</Link>
              <Link to="/companies">Explore Companies</Link>
              <Link to="/resources">Career Resources</Link>
              <Link to="/register">Create Candidate Profile</Link>
            </div>
          </div>

          <div>
            <div className="footer-heading">For Employers</div>
            <div className="footer-links">
              <Link to="/register">Recruiter Sign Up</Link>
              <Link to="/dashboard/recruiter/post-job">Post a Vacancy</Link>
              <Link to="/dashboard/recruiter/company">Company Verification</Link>
              <Link to="/dashboard/recruiter">Hiring Dashboard</Link>
            </div>
          </div>

          <div>
            <div className="footer-heading">Platform</div>
            <div className="footer-links">
              <Link to="/about">About Us</Link>
              <Link to="/contact">Contact Us</Link>
              <Link to="/login">Sign In</Link>
              <Link to="/forgot-password">Password Recovery</Link>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} CareerConnect. All rights reserved.</span>
          <span>Built with React, Normal CSS &amp; Supabase PostgreSQL</span>
        </div>
      </div>
    </footer>
  );
}
