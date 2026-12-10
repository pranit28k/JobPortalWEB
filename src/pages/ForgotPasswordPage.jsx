import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', text: '' });
    try {
      await resetPassword(email);
      setStatus({ type: 'success', text: 'Password reset link sent. Please check your email inbox.' });
    } catch (err) {
      setStatus({ type: 'danger', text: err.message || 'Unable to send reset email.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <div className="mb-lg" style={{ textAlign: 'center' }}>
          <h1 className="heading-page" style={{ fontSize: '1.65rem' }}>Reset Password</h1>
          <p className="text-sm text-secondary mt-sm">Enter your email address and we will send a recovery link.</p>
        </div>

        {status.text && (
          <div className={`alert alert-${status.type}`}>
            <span>{status.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label form-label-required" htmlFor="forgot-email">Email Address</label>
            <input
              id="forgot-email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
            <Mail size={17} /> {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>

        <p className="text-sm text-secondary mt-lg" style={{ textAlign: 'center' }}>
          Remembered your password? <Link to="/login" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Back to Login</Link>
        </p>
      </div>
    </div>
  );
}
