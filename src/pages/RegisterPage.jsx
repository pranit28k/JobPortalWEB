import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, UserCheck, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function RegisterPage() {
  const { signUp, isConfigured } = useAuth();
  const { showToast } = useToast();

  const [role, setRole] = useState('job_seeker');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await signUp({ email, password, fullName, role });
      setSuccessMsg('Registration successful! Please check your email inbox to verify your account before signing in.');
      showToast('Account created! Check your email for verification.', 'success');
    } catch (err) {
      setError(err.message || 'Unable to register.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="card auth-card" style={{ maxWidth: 500 }}>
        <div className="mb-lg" style={{ textAlign: 'center' }}>
          <h1 className="heading-page" style={{ fontSize: '1.75rem' }}>Create Your Account</h1>
          <p className="text-sm text-secondary mt-sm">Choose your account type to get started on CareerConnect.</p>
        </div>

        {!isConfigured && (
          <div className="alert alert-warning">
            <span>Supabase env keys are missing. Configure <code>.env</code> to enable registration.</span>
          </div>
        )}

        {error && <div className="alert alert-danger"><span>{error}</span></div>}
        {successMsg && <div className="alert alert-success"><span>{successMsg}</span></div>}

        <div className="role-toggle-grid" role="radiogroup" aria-label="Account role">
          <button
            type="button"
            className={`role-toggle-btn ${role === 'job_seeker' ? 'active' : ''}`}
            onClick={() => setRole('job_seeker')}
          >
            <UserCheck size={18} color="var(--color-primary)" />
            <div style={{ fontWeight: 700, fontSize: '0.9375rem', marginTop: 6 }}>Job Seeker</div>
            <div className="text-xs text-secondary">Discover jobs &amp; apply</div>
          </button>

          <button
            type="button"
            className={`role-toggle-btn ${role === 'recruiter' ? 'active' : ''}`}
            onClick={() => setRole('recruiter')}
          >
            <Briefcase size={18} color="var(--color-teal)" />
            <div style={{ fontWeight: 700, fontSize: '0.9375rem', marginTop: 6 }}>Recruiter</div>
            <div className="text-xs text-secondary">Post jobs &amp; hire talent</div>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label form-label-required" htmlFor="reg-name">Full Name</label>
            <input
              id="reg-name"
              className="form-input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Jane Doe"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label form-label-required" htmlFor="reg-email">Email Address</label>
            <input
              id="reg-email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label form-label-required" htmlFor="reg-pass">Password</label>
              <input
                id="reg-pass"
                type="password"
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="8+ characters"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label form-label-required" htmlFor="reg-confirm">Confirm Password</label>
              <input
                id="reg-confirm"
                type="password"
                className="form-input"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
            <UserPlus size={18} /> {loading ? 'Creating Account...' : 'Register Account'}
          </button>
        </form>

        <p className="text-sm text-secondary mt-lg" style={{ textAlign: 'center' }}>
          Already registered?{' '}
          <Link to="/login" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
