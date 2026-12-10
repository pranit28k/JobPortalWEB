import { useEffect, useState } from 'react';
import { Building2, CheckCircle2, Edit3, Plus, ShieldCheck, Trash2, Upload } from 'lucide-react';
import {
  createOrUpdateJob,
  deleteJob,
  fetchCategories,
  fetchCompanyVerifications,
  saveCompanyProfile,
  submitCompanyVerification,
  uploadCompanyLogo,
} from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { EXPERIENCE_LEVELS, JOB_TYPES, STATUS_BADGE_MAP, WORK_MODES } from '../../utils/constants';
import { formatRelativeDate, getInitials, validateFileUpload } from '../../utils/formatters';
import ConfirmModal from '../../components/ConfirmModal';

export function RecruiterCompanyTab({ company, onReload }) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: company?.name || '',
    industry: company?.industry || '',
    company_size: company?.company_size || '11-50',
    location: company?.location || '',
    website: company?.website || '',
    description: company?.description || '',
  });
  const [verifs, setVerifs] = useState([]);
  const [verifForm, setVerifForm] = useState({
    registration_number: '',
    tax_id: '',
    official_domain: '',
    supporting_notes: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({
      name: company?.name || '',
      industry: company?.industry || '',
      company_size: company?.company_size || '11-50',
      location: company?.location || '',
      website: company?.website || '',
      description: company?.description || '',
    });
    if (company?.id) {
      fetchCompanyVerifications(company.id).then(setVerifs).catch(() => {});
    }
  }, [company]);

  const handleSaveCompany = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveCompanyProfile(form, user.id, company?.id || null);
      await onReload();
      showToast('Company profile saved.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to save company.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !company?.id) return;
    const errMsg = validateFileUpload(file, {
      allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'],
      maxSizeBytes: 2 * 1024 * 1024,
      label: 'Company logo',
    });
    if (errMsg) return showToast(errMsg, 'error');
    try {
      await uploadCompanyLogo(company.id, file);
      await onReload();
      showToast('Company logo updated.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    if (!company?.id) return;
    setSaving(true);
    try {
      await submitCompanyVerification({
        ...verifForm,
        company_id: company.id,
        submitted_by: user.id,
      });
      setVerifForm({ registration_number: '', tax_id: '', official_domain: '', supporting_notes: '' });
      await onReload();
      const updated = await fetchCompanyVerifications(company.id);
      setVerifs(updated);
      showToast('Verification request submitted for admin review.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="card">
        <div className="card-header">
          <div className="flex items-center gap-md">
            <div className="company-logo" style={{ width: 56, height: 56 }}>
              {company?.logo_url ? <img src={company.logo_url} alt={company.name} /> : getInitials(company?.name || 'CO')}
            </div>
            <div>
              <h2 className="heading-card flex items-center gap-xs">
                {company?.name || 'Create Your Company Profile'}
                {company?.is_verified && <ShieldCheck size={18} color="var(--color-teal)" />}
              </h2>
              <span className={`badge ${STATUS_BADGE_MAP[company?.verification_status || 'unverified']}`}>
                Verification: {company?.verification_status || 'unverified'}
              </span>
            </div>
          </div>

          {company?.id && (
            <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={15} /> Upload Logo
              <input type="file" accept="image/*" hidden onChange={handleLogoUpload} />
            </label>
          )}
        </div>

        <form onSubmit={handleSaveCompany}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label form-label-required">Company Name</label>
              <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Industry</label>
              <input className="form-input" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} placeholder="e.g. FinTech, SaaS, Healthcare" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Company Size</label>
              <select className="form-select" value={form.company_size} onChange={(e) => setForm({ ...form, company_size: e.target.value })}>
                <option value="1-10">1-10 employees</option>
                <option value="11-50">11-50 employees</option>
                <option value="51-200">51-200 employees</option>
                <option value="201-1000">201-1000 employees</option>
                <option value="1000+">1000+ employees</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Headquarters / Location</label>
              <input className="form-input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="San Francisco, CA" />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Website URL</label>
            <input className="form-input" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="https://company.com" />
          </div>

          <div className="form-group">
            <label className="form-label">About Company</label>
            <textarea className="form-textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Building2 size={16} /> {saving ? 'Saving...' : company?.id ? 'Update Company Profile' : 'Create Company Profile'}
          </button>
        </form>
      </div>

      {company?.id && (
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="heading-card">Company Verification</h2>
              <p className="text-xs text-secondary">Verified companies earn a trusted badge across all job listings.</p>
            </div>
            {company.is_verified && (
              <span className="badge badge-success"><CheckCircle2 size={14} /> Approved &amp; Verified</span>
            )}
          </div>

          {!company.is_verified && (
            <form onSubmit={handleVerifySubmit} className="mb-lg">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label form-label-required">Business Registration Number</label>
                  <input className="form-input" value={verifForm.registration_number} onChange={(e) => setVerifForm({ ...verifForm, registration_number: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label form-label-required">Official Company Domain</label>
                  <input className="form-input" value={verifForm.official_domain} onChange={(e) => setVerifForm({ ...verifForm, official_domain: e.target.value })} placeholder="company.com" required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Tax ID / Supporting Notes</label>
                <textarea className="form-textarea" value={verifForm.supporting_notes} onChange={(e) => setVerifForm({ ...verifForm, supporting_notes: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-teal" disabled={saving || company.verification_status === 'pending'}>
                {company.verification_status === 'pending' ? 'Verification Pending Review' : 'Request Company Verification'}
              </button>
            </form>
          )}

          {verifs.length > 0 && (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Registration #</th>
                    <th>Domain</th>
                    <th>Status</th>
                    <th>Admin Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {verifs.map((v) => (
                    <tr key={v.id}>
                      <td>{v.registration_number}</td>
                      <td>{v.official_domain}</td>
                      <td><span className={`badge ${STATUS_BADGE_MAP[v.status]}`}>{v.status}</span></td>
                      <td className="text-secondary">{v.review_notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function RecruiterPostJobTab({ company, editingJob = null, onSaved }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: editingJob?.title || '',
    category_id: editingJob?.category_id || '',
    description: editingJob?.description || '',
    responsibilities: editingJob?.responsibilities || '',
    qualifications: editingJob?.qualifications || '',
    requiredSkills: (editingJob?.job_skills || []).map((js) => js.skill?.name).filter(Boolean).join(', '),
    preferredSkills: (editingJob?.preferred_skills || []).join(', '),
    experience_level: editingJob?.experience_level || '1-3 Years',
    experience_min: editingJob?.experience_min ?? 1,
    experience_max: editingJob?.experience_max ?? 4,
    salary_min: editingJob?.salary_min ?? '',
    salary_max: editingJob?.salary_max ?? '',
    location: editingJob?.location || company?.location || '',
    work_mode: editingJob?.work_mode || 'Hybrid',
    job_type: editingJob?.job_type || 'Full-time',
    application_deadline: editingJob?.application_deadline ? editingJob.application_deadline.slice(0, 10) : '',
    openings: editingJob?.openings ?? 1,
    status: editingJob?.status || 'active',
  });

  useEffect(() => {
    fetchCategories().then(setCategories).catch(() => {});
  }, []);

  if (!company?.id) {
    return (
      <div className="alert alert-warning">
        <span>Please create your Company Profile first before posting a job vacancy.</span>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const reqSkills = form.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean);
      const prefSkills = form.preferredSkills.split(',').map((s) => s.trim()).filter(Boolean);
      await createOrUpdateJob(
        {
          company_id: company.id,
          posted_by: user.id,
          category_id: form.category_id || null,
          title: form.title,
          description: form.description,
          responsibilities: form.responsibilities,
          qualifications: form.qualifications,
          preferred_skills: prefSkills,
          experience_level: form.experience_level,
          experience_min: Number(form.experience_min) || 0,
          experience_max: Number(form.experience_max) || 0,
          salary_min: form.salary_min ? Number(form.salary_min) : null,
          salary_max: form.salary_max ? Number(form.salary_max) : null,
          salary_currency: editingJob?.salary_currency || 'INR',
          location: form.location,
          work_mode: form.work_mode,
          job_type: form.job_type,
          application_deadline: form.application_deadline ? new Date(form.application_deadline).toISOString() : null,
          openings: Number(form.openings) || 1,
          status: form.status,
        },
        reqSkills,
        editingJob?.id || null
      );
      showToast(editingJob ? 'Job updated successfully.' : 'Job published successfully!', 'success');
      if (!editingJob) {
        setForm({
          title: '',
          category_id: '',
          description: '',
          responsibilities: '',
          qualifications: '',
          requiredSkills: '',
          preferredSkills: '',
          experience_level: '1-3 Years',
          experience_min: 1,
          experience_max: 4,
          salary_min: '',
          salary_max: '',
          location: company?.location || '',
          work_mode: 'Hybrid',
          job_type: 'Full-time',
          application_deadline: '',
          openings: 1,
          status: 'active',
        });
      }
      onSaved?.();
    } catch (err) {
      showToast(err.message || 'Failed to save job.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card">
      <h2 className="heading-card mb-md">{editingJob ? `Edit Job: ${editingJob.title}` : 'Publish a New Job Vacancy'}</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label form-label-required">Job Title</label>
            <input className="form-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Senior Frontend Engineer" required />
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-select" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
              <option value="">Select Category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label form-label-required">Job Description</label>
          <textarea className="form-textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Responsibilities</label>
            <textarea className="form-textarea" value={form.responsibilities} onChange={(e) => setForm({ ...form, responsibilities: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Qualifications</label>
            <textarea className="form-textarea" value={form.qualifications} onChange={(e) => setForm({ ...form, qualifications: e.target.value })} />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Required Skills (comma-separated)</label>
            <input className="form-input" value={form.requiredSkills} onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })} placeholder="React, TypeScript, SQL" />
          </div>
          <div className="form-group">
            <label className="form-label">Preferred Skills (comma-separated)</label>
            <input className="form-input" value={form.preferredSkills} onChange={(e) => setForm({ ...form, preferredSkills: e.target.value })} placeholder="Docker, AWS" />
          </div>
        </div>

        <div className="grid grid-3">
          <div className="form-group">
            <label className="form-label">Experience Level</label>
            <select className="form-select" value={form.experience_level} onChange={(e) => setForm({ ...form, experience_level: e.target.value })}>
              {EXPERIENCE_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Work Mode</label>
            <select className="form-select" value={form.work_mode} onChange={(e) => setForm({ ...form, work_mode: e.target.value })}>
              {WORK_MODES.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Job Type</label>
            <select className="form-select" value={form.job_type} onChange={(e) => setForm({ ...form, job_type: e.target.value })}>
              {JOB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-4">
          <div className="form-group">
            <label className="form-label">Min Salary ($)</label>
            <input type="number" className="form-input" value={form.salary_min} onChange={(e) => setForm({ ...form, salary_min: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Max Salary ($)</label>
            <input type="number" className="form-input" value={form.salary_max} onChange={(e) => setForm({ ...form, salary_max: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Min Exp (yrs)</label>
            <input type="number" className="form-input" value={form.experience_min} onChange={(e) => setForm({ ...form, experience_min: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Max Exp (yrs)</label>
            <input type="number" className="form-input" value={form.experience_max} onChange={(e) => setForm({ ...form, experience_max: e.target.value })} />
          </div>
        </div>

        <div className="grid grid-3">
          <div className="form-group">
            <label className="form-label form-label-required">Location</label>
            <input className="form-input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Application Deadline</label>
            <input type="date" className="form-input" value={form.application_deadline} onChange={(e) => setForm({ ...form, application_deadline: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Number of Openings</label>
            <input type="number" min="1" className="form-input" value={form.openings} onChange={(e) => setForm({ ...form, openings: e.target.value })} />
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={saving}>
          <Plus size={16} /> {saving ? 'Saving...' : editingJob ? 'Update Job' : 'Publish Job'}
        </button>
      </form>
    </div>
  );
}

export function RecruiterManageJobsTab({ jobs = [], company, onReload }) {
  const { showToast } = useToast();
  const [editingJob, setEditingJob] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const toggleStatus = async (job) => {
    const nextStatus = job.status === 'active' ? 'closed' : 'active';
    try {
      await createOrUpdateJob({ status: nextStatus }, (job.job_skills || []).map((js) => js.skill?.name).filter(Boolean), job.id);
      await onReload();
      showToast(`Job marked as ${nextStatus}.`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteJob(deleteTarget.id);
      setDeleteTarget(null);
      await onReload();
      showToast('Job deleted.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (editingJob) {
    return (
      <div>
        <button type="button" className="btn btn-outline btn-sm mb-md" onClick={() => setEditingJob(null)}>
          ← Back to Manage Jobs
        </button>
        <RecruiterPostJobTab
          company={company}
          editingJob={editingJob}
          onSaved={() => {
            setEditingJob(null);
            onReload();
          }}
        />
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="heading-card">Manage Job Postings ({jobs.length})</h2>
      </div>
      {jobs.length === 0 ? (
        <p className="text-sm text-secondary">You haven&apos;t posted any jobs yet.</p>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Type / Mode</th>
                <th>Applicants</th>
                <th>Status</th>
                <th>Posted</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j.id}>
                  <td><strong>{j.title}</strong></td>
                  <td>{j.job_type} • {j.work_mode}</td>
                  <td><span className="badge badge-blue">{j.applications?.length || 0}</span></td>
                  <td><span className={`badge ${STATUS_BADGE_MAP[j.status]}`}>{j.status}</span></td>
                  <td className="text-secondary">{formatRelativeDate(j.created_at)}</td>
                  <td>
                    <div className="flex gap-xs">
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditingJob(j)}>
                        <Edit3 size={14} /> Edit
                      </button>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => toggleStatus(j)}>
                        {j.status === 'active' ? 'Close' : 'Reopen'}
                      </button>
                      <button type="button" className="btn btn-ghost btn-icon" onClick={() => setDeleteTarget(j)}>
                        <Trash2 size={15} color="var(--color-danger)" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Job Posting"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete Job"
        confirmVariant="btn-danger"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
