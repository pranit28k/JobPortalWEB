export default function StatCard({ label, value, hint, icon: Icon, accent = 'blue' }) {
  const iconColors = {
    blue: { bg: 'var(--color-light-blue)', color: 'var(--color-primary)' },
    teal: { bg: 'var(--color-teal-light)', color: 'var(--color-teal)' },
    green: { bg: 'var(--color-success-bg)', color: 'var(--color-success)' },
    amber: { bg: 'var(--color-warning-bg)', color: 'var(--color-warning)' },
    red: { bg: 'var(--color-danger-bg)', color: 'var(--color-danger)' },
  };
  const palette = iconColors[accent] || iconColors.blue;

  return (
    <div className="card stat-card">
      <div>
        <div className="text-sm text-secondary" style={{ fontWeight: 500 }}>{label}</div>
        <div className="stat-card-value">{value}</div>
        {hint && <div className="text-xs text-muted mt-sm">{hint}</div>}
      </div>
      {Icon && (
        <div className="stat-card-icon" style={{ backgroundColor: palette.bg, color: palette.color }}>
          <Icon size={20} />
        </div>
      )}
    </div>
  );
}
