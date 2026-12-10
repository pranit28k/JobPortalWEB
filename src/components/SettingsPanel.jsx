import { useState } from 'react';
import { Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function SettingsPanel() {
  const { user, profile, updatePassword } = useAuth();
  const { showToast } = useToast();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      showToast('Password must be at least 8 characters.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Passwords do not match.', 'error');
      return;
    }
    setSaving(true);
    try {
      await updatePassword(newPassword);
      setNewPassword('');
      setConfirmPassword('');
      showToast('Password updated successfully.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update password.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-2">
      <div className="card">
        <div className="card-header">
          <h2 className="heading-card">Account Information</h2>
          <ShieldCheck size={20} color="var(--color-teal)" />
        </div>
        <div className="form-group">
          <span className="form-label">Signed-in Email</span>
          <div className="flex items-center gap-sm text-sm text-secondary">
            <Mail size={16} /> {user?.email || profile?.email || '—'}
          </div>
        </div>
        <div className="form-group">
          <span className="form-label">Assigned Role</span>
          <div>
            <span className="badge badge-navy" style={{ textTransform: 'capitalize' }}>
              {(profile?.role || 'job_seeker').replace('_', ' ')}
            </span>
          </div>
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <span className="form-label">Email Verification Status</span>
          <div>
            {user?.email_confirmed_at ? (
              <span className="badge badge-success">Verified</span>
            ) : (
              <span className="badge badge-warning">Pending Verification</span>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="heading-card">Security &amp; Password</h2>
          <Lock size={20} color="var(--color-primary)" />
        </div>
        <form onSubmit={handlePasswordChange}>
          <div className="form-group">
            <label className="form-label" htmlFor="new-password">New Password</label>
            <input
              id="new-password"
              type="password"
              className="form-input"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="confirm-password">Confirm New Password</label>
            <input
              id="confirm-password"
              type="password"
              className="form-input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
