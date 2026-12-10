import { Calendar, Check, ExternalLink, X } from 'lucide-react';
import { STATUS_BADGE_MAP } from '../../utils/constants';
import { formatDateTime, formatRelativeDate } from '../../utils/formatters';
import { markAllNotificationsRead, markNotificationRead, updateInterview } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export function SeekerApplicationsTab({ applications = [] }) {
  if (applications.length === 0) {
    return (
      <div className="empty-state">
        <h2 className="heading-card">No applications yet</h2>
        <p className="text-sm text-secondary mt-sm">Browse open roles and submit your first application.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {applications.map((app) => (
        <div key={app.id} className="card">
          <div className="flex flex-wrap items-center justify-between gap-md mb-md">
            <div>
              <h3 className="heading-card">{app.job?.title || 'Job Application'}</h3>
              <div className="text-sm text-secondary">
                {app.job?.company?.name} • {app.job?.location} • Applied {formatRelativeDate(app.created_at)}
              </div>
            </div>
            <span className={`badge ${STATUS_BADGE_MAP[app.status] || 'badge-slate'}`}>{app.status}</span>
          </div>

          {app.history && app.history.length > 0 && (
            <div className="timeline">
              {app.history
                .slice()
                .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
                .map((h) => (
                  <div key={h.id} className="timeline-item">
                    <div className="text-sm" style={{ fontWeight: 600 }}>{h.status}</div>
                    <div className="text-xs text-secondary">
                      {h.note || 'Status recorded'} • {formatDateTime(h.created_at)}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function SeekerInterviewsTab({ interviews = [], onReload }) {
  const { showToast } = useToast();

  const handleRespond = async (id, response) => {
    try {
      await updateInterview(id, { candidate_response: response });
      await onReload();
      showToast(`Interview invitation ${response}.`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (interviews.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon"><Calendar size={22} /></div>
        <h2 className="heading-card">No scheduled interviews</h2>
        <p className="text-sm text-secondary mt-sm">Interview invitations from recruiters will appear here.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-2">
      {interviews.map((iv) => (
        <div key={iv.id} className="card">
          <div className="flex items-center justify-between gap-sm mb-sm">
            <span className="badge badge-blue">{iv.interview_type}</span>
            <span className={`badge ${iv.candidate_response === 'accepted' ? 'badge-success' : iv.candidate_response === 'declined' ? 'badge-danger' : 'badge-warning'}`}>
              {iv.candidate_response}
            </span>
          </div>
          <h3 className="heading-card">{iv.application?.job?.title}</h3>
          <div className="text-sm text-secondary mb-md">{iv.application?.job?.company?.name}</div>

          <div className="text-sm mb-md" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div><strong>Date &amp; Time:</strong> {formatDateTime(iv.scheduled_at)}</div>
            <div><strong>Duration:</strong> {iv.duration_minutes} mins</div>
            {iv.location && <div><strong>Location:</strong> {iv.location}</div>}
            {iv.notes && <div><strong>Notes:</strong> {iv.notes}</div>}
          </div>

          <div className="flex flex-wrap gap-sm">
            {iv.meeting_link && (
              <a href={iv.meeting_link} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                Join Meeting <ExternalLink size={14} />
              </a>
            )}
            {iv.candidate_response === 'pending' && iv.status === 'scheduled' && (
              <>
                <button type="button" className="btn btn-teal btn-sm" onClick={() => handleRespond(iv.id, 'accepted')}>
                  <Check size={14} /> Accept
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => handleRespond(iv.id, 'declined')}>
                  <X size={14} /> Decline
                </button>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export function SeekerNotificationsTab({ notifications = [], onReload }) {
  const { user } = useAuth();

  const handleMarkAll = async () => {
    await markAllNotificationsRead(user.id);
    await onReload();
  };

  const handleMarkOne = async (id) => {
    await markNotificationRead(id);
    await onReload();
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="heading-card">Notifications</h2>
        {notifications.some((n) => !n.is_read) && (
          <button type="button" className="btn btn-outline btn-sm" onClick={handleMarkAll}>
            Mark all as read
          </button>
        )}
      </div>
      {notifications.length === 0 ? (
        <p className="text-sm text-secondary">No notifications yet.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {notifications.map((n) => (
            <div
              key={n.id}
              className="flex items-center justify-between gap-md"
              style={{
                padding: '0.875rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                backgroundColor: n.is_read ? 'var(--color-white)' : 'var(--color-light-blue)',
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{n.title}</div>
                <div className="text-sm text-secondary">{n.message}</div>
                <div className="text-xs text-muted mt-sm">{formatDateTime(n.created_at)}</div>
              </div>
              {!n.is_read && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleMarkOne(n.id)}>
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
