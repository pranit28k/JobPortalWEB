export function formatSalaryRange(min, max, currency = 'INR') {
  if (!min && !max) return 'Competitive';
  if (currency === 'INR') {
    const toLpa = (val) => {
      const num = Number(val);
      if (num >= 100000) {
        const lpa = num / 100000;
        const formatted = Number.isInteger(lpa) ? lpa : Number(lpa.toFixed(1));
        return `₹${formatted} LPA`;
      }
      return `₹${num.toLocaleString('en-IN')}`;
    };
    if (min && max) return `${toLpa(min)} – ${toLpa(max)}`;
    if (min) return `From ${toLpa(min)}`;
    return `Up to ${toLpa(max)}`;
  }

  const fmt = (val) => {
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
      }).format(val);
    } catch {
      return `${currency} ${Number(val).toLocaleString()}`;
    }
  };
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `From ${fmt(min)}`;
  return `Up to ${fmt(max)}`;
}

export function formatRelativeDate(dateInput) {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  const diffMs = Date.now() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return '1 day ago';
  if (diffDays < 30) return `${diffDays} days ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDateTime(dateInput) {
  if (!dateInput) return '—';
  return new Date(dateInput).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function slugify(text = '') {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function validateFileUpload(file, { allowedTypes, maxSizeBytes, label }) {
  if (!file) return `Please select a ${label}.`;
  if (allowedTypes && !allowedTypes.includes(file.type)) {
    return `Invalid file type for ${label}. Allowed: ${allowedTypes.join(', ')}`;
  }
  if (maxSizeBytes && file.size > maxSizeBytes) {
    const maxMb = (maxSizeBytes / (1024 * 1024)).toFixed(1);
    return `${label} exceeds maximum size of ${maxMb} MB.`;
  }
  return null;
}

export function isJobExpired(job) {
  if (!job?.application_deadline) return false;
  return new Date(job.application_deadline).getTime() < Date.now();
}

export function calculateProfileCompletion(profile, { education = [], experience = [], skills = [], resumes = [] } = {}) {
  if (!profile) return 0;
  const checks = [
    Boolean(profile.full_name?.trim()),
    Boolean(profile.phone?.trim()),
    Boolean(profile.location?.trim()),
    Boolean(profile.headline?.trim()),
    Boolean(profile.summary?.trim()),
    education.length > 0,
    experience.length > 0,
    skills.length >= 3,
    resumes.length > 0,
    Boolean(profile.linkedin_url?.trim() || profile.github_url?.trim() || profile.portfolio_url?.trim()),
  ];
  const passed = checks.filter(Boolean).length;
  return Math.round((passed / checks.length) * 100);
}
