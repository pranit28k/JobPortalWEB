import { useState } from 'react';
import { Camera, Plus, Save, Trash2 } from 'lucide-react';
import {
  addProfileRecord,
  addUserSkill,
  deleteProfileRecord,
  updateProfile,
  uploadProfileAvatar,
} from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getInitials, validateFileUpload } from '../../utils/formatters';

export default function SeekerProfileTab({ fullProfile, onReload }) {
  const { user, refreshProfile } = useAuth();
  const { showToast } = useToast();
  const p = fullProfile?.profile || {};

  const [form, setForm] = useState({
    full_name: p.full_name || '',
    phone: p.phone || '',
    location: p.location || '',
    headline: p.headline || '',
    summary: p.summary || '',
    github_url: p.github_url || '',
    linkedin_url: p.linkedin_url || '',
    portfolio_url: p.portfolio_url || '',
    certificationsText: (p.certifications || []).join(', '),
  });
  const [saving, setSaving] = useState(false);

  // Sub-record forms
  const [skillName, setSkillName] = useState('');
  const [skillType, setSkillType] = useState('technical');
  const [edu, setEdu] = useState({ institution: '', degree: '', field_of_study: '', start_year: '', end_year: '', grade: '' });
  const [exp, setExp] = useState({ company_name: '', job_title: '', location: '', start_date: '', end_date: '', is_current: false, description: '' });
  const [proj, setProj] = useState({ title: '', description: '', tech_stack: '', project_url: '', repo_url: '' });

  const handleSaveBasic = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const certs = form.certificationsText.split(',').map((s) => s.trim()).filter(Boolean);
      await updateProfile(user.id, {
        full_name: form.full_name,
        phone: form.phone,
        location: form.location,
        headline: form.headline,
        summary: form.summary,
        github_url: form.github_url,
        linkedin_url: form.linkedin_url,
        portfolio_url: form.portfolio_url,
        certifications: certs,
      });
      await Promise.all([refreshProfile(), onReload()]);
      showToast('Profile updated successfully.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const errMsg = validateFileUpload(file, {
      allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
      maxSizeBytes: 2 * 1024 * 1024,
      label: 'Profile image',
    });
    if (errMsg) return showToast(errMsg, 'error');
    try {
      await uploadProfileAvatar(user.id, file);
      await Promise.all([refreshProfile(), onReload()]);
      showToast('Profile picture updated.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to upload image.', 'error');
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!skillName.trim()) return;
    try {
      await addUserSkill(user.id, skillName.trim(), skillType);
      setSkillName('');
      await onReload();
      showToast('Skill added.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddEdu = async (e) => {
    e.preventDefault();
    try {
      await addProfileRecord('education', {
        user_id: user.id,
        institution: edu.institution,
        degree: edu.degree,
        field_of_study: edu.field_of_study,
        start_year: edu.start_year ? Number(edu.start_year) : null,
        end_year: edu.end_year ? Number(edu.end_year) : null,
        grade: edu.grade,
      });
      setEdu({ institution: '', degree: '', field_of_study: '', start_year: '', end_year: '', grade: '' });
      await onReload();
      showToast('Education added.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddExp = async (e) => {
    e.preventDefault();
    try {
      await addProfileRecord('work_experience', {
        user_id: user.id,
        ...exp,
        start_date: exp.start_date || null,
        end_date: exp.is_current ? null : exp.end_date || null,
      });
      setExp({ company_name: '', job_title: '', location: '', start_date: '', end_date: '', is_current: false, description: '' });
      await onReload();
      showToast('Experience added.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddProject = async (e) => {
    e.preventDefault();
    try {
      await addProfileRecord('projects', {
        user_id: user.id,
        title: proj.title,
        description: proj.description,
        tech_stack: proj.tech_stack.split(',').map((s) => s.trim()).filter(Boolean),
        project_url: proj.project_url,
        repo_url: proj.repo_url,
      });
      setProj({ title: '', description: '', tech_stack: '', project_url: '', repo_url: '' });
      await onReload();
      showToast('Project added.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleRemove = async (table, id) => {
    try {
      await deleteProfileRecord(table, id);
      await onReload();
      showToast('Entry removed.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Basic Information & Avatar */}
      <div className="card">
        <div className="card-header">
          <h2 className="heading-card">Personal Details &amp; Professional Summary</h2>
          <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
            <Camera size={15} /> Upload Photo
            <input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={handleAvatarUpload} />
          </label>
        </div>

        <div className="flex items-center gap-md mb-lg">
          <div className="avatar-circle" style={{ width: 64, height: 64, fontSize: '1.25rem' }}>
            {p.avatar_url ? <img src={p.avatar_url} alt={p.full_name} /> : getInitials(p.full_name || p.email)}
          </div>
          <div>
            <div style={{ fontWeight: 700 }}>{p.full_name || 'Candidate'}</div>
            <div className="text-sm text-secondary">{p.email}</div>
          </div>
        </div>

        <form onSubmit={handleSaveBasic}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label form-label-required">Full Name</label>
              <input className="form-input" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 555 012 3456" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Location</label>
              <input className="form-input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="City, Country" />
            </div>
            <div className="form-group">
              <label className="form-label">Professional Headline</label>
              <input className="form-input" value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} placeholder="e.g. Full-Stack React & PostgreSQL Engineer" />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Professional Summary</label>
            <textarea className="form-textarea" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} placeholder="Summarize your experience, strengths, and career goals..." />
          </div>

          <div className="form-group">
            <label className="form-label">Certifications (comma-separated)</label>
            <input className="form-input" value={form.certificationsText} onChange={(e) => setForm({ ...form, certificationsText: e.target.value })} placeholder="AWS Certified Developer, Google UX Design" />
          </div>

          <div className="grid grid-3">
            <div className="form-group">
              <label className="form-label">GitHub URL</label>
              <input className="form-input" value={form.github_url} onChange={(e) => setForm({ ...form, github_url: e.target.value })} placeholder="https://github.com/username" />
            </div>
            <div className="form-group">
              <label className="form-label">LinkedIn URL</label>
              <input className="form-input" value={form.linkedin_url} onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })} placeholder="https://linkedin.com/in/username" />
            </div>
            <div className="form-group">
              <label className="form-label">Portfolio URL</label>
              <input className="form-input" value={form.portfolio_url} onChange={(e) => setForm({ ...form, portfolio_url: e.target.value })} placeholder="https://yourportfolio.dev" />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={16} /> {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>

      {/* Skills */}
      <div className="card">
        <h2 className="heading-card mb-md">Technical &amp; Soft Skills</h2>
        <form onSubmit={handleAddSkill} className="flex flex-wrap gap-sm mb-md">
          <input
            className="form-input"
            style={{ flex: '1 1 220px' }}
            placeholder="Add skill (e.g. React, PostgreSQL, Communication)"
            value={skillName}
            onChange={(e) => setSkillName(e.target.value)}
          />
          <select className="form-select" style={{ width: 160 }} value={skillType} onChange={(e) => setSkillType(e.target.value)}>
            <option value="technical">Technical</option>
            <option value="soft">Soft Skill</option>
          </select>
          <button type="submit" className="btn btn-primary btn-sm">
            <Plus size={15} /> Add Skill
          </button>
        </form>
        <div className="flex flex-wrap gap-sm">
          {(fullProfile?.skills || []).map((us) => (
            <span key={us.id} className={`badge ${us.skill_type === 'soft' ? 'badge-teal' : 'badge-blue'}`}>
              {us.skill?.name}
              <button
                type="button"
                onClick={() => handleRemove('user_skills', us.id)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, marginLeft: 4 }}
                aria-label={`Remove ${us.skill?.name}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Work Experience */}
      <div className="card">
        <h2 className="heading-card mb-md">Work Experience</h2>
        {(fullProfile?.experience || []).map((item) => (
          <div key={item.id} className="flex items-start justify-between gap-md mb-md" style={{ paddingBottom: '0.85rem', borderBottom: '1px solid var(--color-border)' }}>
            <div>
              <div style={{ fontWeight: 700 }}>{item.job_title} — {item.company_name}</div>
              <div className="text-xs text-secondary">{item.start_date || '—'} to {item.is_current ? 'Present' : item.end_date || '—'} {item.location ? `• ${item.location}` : ''}</div>
              {item.description && <p className="text-sm text-secondary mt-sm">{item.description}</p>}
            </div>
            <button type="button" className="btn btn-ghost btn-icon" onClick={() => handleRemove('work_experience', item.id)}>
              <Trash2 size={16} color="var(--color-danger)" />
            </button>
          </div>
        ))}
        <form onSubmit={handleAddExp}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Job Title</label>
              <input className="form-input" value={exp.job_title} onChange={(e) => setExp({ ...exp, job_title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Company Name</label>
              <input className="form-input" value={exp.company_name} onChange={(e) => setExp({ ...exp, company_name: e.target.value })} required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Start Date</label>
              <input type="date" className="form-input" value={exp.start_date} onChange={(e) => setExp({ ...exp, start_date: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">End Date</label>
              <input type="date" className="form-input" disabled={exp.is_current} value={exp.end_date} onChange={(e) => setExp({ ...exp, end_date: e.target.value })} />
              <label className="flex items-center gap-xs text-xs mt-sm">
                <input type="checkbox" checked={exp.is_current} onChange={(e) => setExp({ ...exp, is_current: e.target.checked })} />
                Currently working here
              </label>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Responsibilities / Achievements</label>
            <textarea className="form-textarea" value={exp.description} onChange={(e) => setExp({ ...exp, description: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-outline btn-sm"><Plus size={15} /> Add Experience</button>
        </form>
      </div>

      {/* Education & Projects */}
      <div className="grid grid-2">
        <div className="card">
          <h2 className="heading-card mb-md">Education</h2>
          {(fullProfile?.education || []).map((item) => (
            <div key={item.id} className="flex items-start justify-between gap-sm mb-md" style={{ paddingBottom: '0.75rem', borderBottom: '1px solid var(--color-border)' }}>
              <div>
                <div style={{ fontWeight: 700 }}>{item.degree} {item.field_of_study ? `in ${item.field_of_study}` : ''}</div>
                <div className="text-xs text-secondary">{item.institution} ({item.start_year || '—'}–{item.end_year || '—'})</div>
              </div>
              <button type="button" className="btn btn-ghost btn-icon" onClick={() => handleRemove('education', item.id)}>
                <Trash2 size={15} color="var(--color-danger)" />
              </button>
            </div>
          ))}
          <form onSubmit={handleAddEdu}>
            <div className="form-group">
              <label className="form-label">Institution</label>
              <input className="form-input" value={edu.institution} onChange={(e) => setEdu({ ...edu, institution: e.target.value })} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Degree</label>
                <input className="form-input" value={edu.degree} onChange={(e) => setEdu({ ...edu, degree: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Field of Study</label>
                <input className="form-input" value={edu.field_of_study} onChange={(e) => setEdu({ ...edu, field_of_study: e.target.value })} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Start Year</label>
                <input type="number" className="form-input" value={edu.start_year} onChange={(e) => setEdu({ ...edu, start_year: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">End Year</label>
                <input type="number" className="form-input" value={edu.end_year} onChange={(e) => setEdu({ ...edu, end_year: e.target.value })} />
              </div>
            </div>
            <button type="submit" className="btn btn-outline btn-sm"><Plus size={15} /> Add Education</button>
          </form>
        </div>

        <div className="card">
          <h2 className="heading-card mb-md">Projects</h2>
          {(fullProfile?.projects || []).map((item) => (
            <div key={item.id} className="flex items-start justify-between gap-sm mb-md" style={{ paddingBottom: '0.75rem', borderBottom: '1px solid var(--color-border)' }}>
              <div>
                <div style={{ fontWeight: 700 }}>{item.title}</div>
                <div className="text-xs text-secondary">{item.description}</div>
              </div>
              <button type="button" className="btn btn-ghost btn-icon" onClick={() => handleRemove('projects', item.id)}>
                <Trash2 size={15} color="var(--color-danger)" />
              </button>
            </div>
          ))}
          <form onSubmit={handleAddProject}>
            <div className="form-group">
              <label className="form-label">Project Title</label>
              <input className="form-input" value={proj.title} onChange={(e) => setProj({ ...proj, title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Tech Stack (comma-separated)</label>
              <input className="form-input" value={proj.tech_stack} onChange={(e) => setProj({ ...proj, tech_stack: e.target.value })} placeholder="React, Supabase, CSS" />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" value={proj.description} onChange={(e) => setProj({ ...proj, description: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-outline btn-sm"><Plus size={15} /> Add Project</button>
          </form>
        </div>
      </div>
    </div>
  );
}
