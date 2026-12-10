import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const { signIn, getDashboardHome, isConfigured } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await signIn({ email, password });
      showToast('Signed in successfully.', 'success');
      const role = data?.user?.user_metadata?.role;
      const from = location.state?.from?.pathname;
      navigate(from || getDashboardHome(role), { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <div className="mb-lg" style={{ textAlign: 'center' }}>
          <h1 className="heading-page" style={{ fontSize: '1.75rem' }}>Welcome Back</h1>
          <p className="text-sm text-secondary mt-sm">Sign in to access your CareerConnect dashboard.</p>
        </div>

        {!isConfigured && (
          <div className="alert alert-warning">
            <span>Supabase env keys are missing. Configure <code>.env</code> to enable live sign-in.</span>
          </div>
        )}

        {error && (
          <div className="alert alert-danger">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label form-label-required" htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-group">
            <div className="flex items-center justify-between">
              <label className="form-label form-label-required" htmlFor="login-password">Password</label>
              <Link to="/forgot-password" className="text-xs" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                Forgot password?
              </Link>
            </div>
            <input
              id="login-password"
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
            <LogIn size={18} /> {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="text-sm text-secondary mt-lg" style={{ textAlign: 'center' }}>
          Don&apos;t have an account?{' '}
          <Link to="/register" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
