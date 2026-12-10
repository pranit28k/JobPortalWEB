import { useState } from 'react';
import { Download, FileText, Sparkles, Trash2, Upload } from 'lucide-react';
import {
  deleteResume,
  getResumeSignedUrl,
  saveBuilderResume,
  uploadResumeFile,
} from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatRelativeDate, validateFileUpload } from '../../utils/formatters';
import { analyzeResumeTextLocally } from '../../utils/matching';

export default function SeekerResumeTab({ fullProfile, onReload }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const resumes = fullProfile?.resumes || [];
  const profile = fullProfile?.profile || {};

  const [title, setTitle] = useState('');
  const [isPrimary, setIsPrimary] = useState(true);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Resume Builder + Analyzer state
  const [builder, setBuilder] = useState({
    title: 'Software Engineer Resume',
    fullName: profile.full_name || '',
    headline: profile.headline || '',
    summary: profile.summary || '',
    skills: (fullProfile?.skills || []).map((s) => s.skill?.name).filter(Boolean).join(', '),
    experienceText: (fullProfile?.experience || []).map((e) => `${e.job_title} at ${e.company_name}: ${e.description}`).join('\n'),
    educationText: (fullProfile?.education || []).map((ed) => `${ed.degree} — ${ed.institution}`).join('\n'),
  });
  const [analysis, setAnalysis] = useState(null);

  const handleUpload = async (e) => {
    e.preventDefault();
    const errMsg = validateFileUpload(file, {
      allowedTypes: ['application/pdf'],
      maxSizeBytes: 5 * 1024 * 1024,
      label: 'PDF resume',
    });
    if (errMsg) return showToast(errMsg, 'error');

    setUploading(true);
    try {
      await uploadResumeFile(user.id, file, title, isPrimary);
      setTitle('');
      setFile(null);
      await onReload();
      showToast('Resume uploaded securely to private vault.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to upload resume.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleViewSigned = async (resume) => {
    if (!resume.file_path) return;
    try {
      const signedUrl = await getResumeSignedUrl(resume.file_path);
      window.open(signedUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      showToast(err.message || 'Unable to generate signed resume link.', 'error');
    }
  };

  const handleDelete = async (resume) => {
    try {
      await deleteResume(resume);
      await onReload();
      showToast('Resume deleted.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAnalyze = () => {
    const combined = `${builder.fullName}\n${builder.headline}\n${builder.summary}\n${builder.skills}\n${builder.experienceText}\n${builder.educationText}`;
    const result = analyzeResumeTextLocally(combined, builder.headline);
    setAnalysis(result);
  };

  const handleSaveBuilder = async (e) => {
    e.preventDefault();
    const combined = `${builder.fullName}\n${builder.headline}\n${builder.summary}\n${builder.skills}\n${builder.experienceText}\n${builder.educationText}`;
    const result = analyzeResumeTextLocally(combined, builder.headline);
    setAnalysis(result);
    try {
      await saveBuilderResume(user.id, builder.title, builder, result.readinessScore, result.extractedSkills);
      await onReload();
      showToast('Builder resume saved to your account.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="grid grid-2">
        <div className="card">
          <h2 className="heading-card mb-md">Upload PDF Resume</h2>
          <p className="text-xs text-secondary mb-md">
            Stored in a private Supabase Storage bucket (PDF only, max 5 MB). Authorized recruiters access via short-lived signed URLs.
          </p>
          <form onSubmit={handleUpload}>
            <div className="form-group">
              <label className="form-label">Resume Label</label>
              <input className="form-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Backend Engineer CV 2026" />
            </div>
            <div className="form-group">
              <label className="form-label form-label-required">PDF File</label>
              <input type="file" accept="application/pdf" className="form-input" onChange={(e) => setFile(e.target.files?.[0] || null)} required />
            </div>
            <label className="flex items-center gap-xs text-sm mb-md">
              <input type="checkbox" checked={isPrimary} onChange={(e) => setIsPrimary(e.target.checked)} />
              Set as primary resume
            </label>
            <button type="submit" className="btn btn-primary" disabled={uploading}>
              <Upload size={16} /> {uploading ? 'Uploading...' : 'Upload PDF Resume'}
            </button>
          </form>
        </div>

        <div className="card">
          <h2 className="heading-card mb-md">My Stored Resumes ({resumes.length})</h2>
          {resumes.length === 0 ? (
            <p className="text-sm text-secondary">No resumes uploaded or created yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {resumes.map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-sm" style={{ padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ minWidth: 0 }}>
                    <div className="flex items-center gap-xs">
                      <FileText size={16} color="var(--color-primary)" />
                      <strong className="text-sm">{r.title}</strong>
                      {r.is_primary && <span className="badge badge-teal">Primary</span>}
                      {r.readiness_score != null && <span className="badge badge-blue">Score: {r.readiness_score}%</span>}
                    </div>
                    <div className="text-xs text-muted mt-sm">
                      {r.file_name ? `${r.file_name} • ` : 'Builder Resume • '}
                      {formatRelativeDate(r.created_at)}
                    </div>
                  </div>
                  <div className="flex gap-xs">
                    {r.file_path && (
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => handleViewSigned(r)}>
                        <Download size={14} /> Open PDF
                      </button>
                    )}
                    <button type="button" className="btn btn-ghost btn-icon" onClick={() => handleDelete(r)} aria-label="Delete resume">
                      <Trash2 size={15} color="var(--color-danger)" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Basic Resume Builder & Analyzer Foundation */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="heading-card">Resume Builder &amp; Readiness Analyzer</h2>
            <p className="text-xs text-secondary">Draft a structured resume and check skill coverage &amp; readiness score.</p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleAnalyze}>
            <Sparkles size={15} /> Analyze Readiness
          </button>
        </div>

        <form onSubmit={handleSaveBuilder}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Resume Title</label>
              <input className="form-input" value={builder.title} onChange={(e) => setBuilder({ ...builder, title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Target Role / Headline</label>
              <input className="form-input" value={builder.headline} onChange={(e) => setBuilder({ ...builder, headline: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Summary</label>
            <textarea className="form-textarea" value={builder.summary} onChange={(e) => setBuilder({ ...builder, summary: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Skills</label>
            <input className="form-input" value={builder.skills} onChange={(e) => setBuilder({ ...builder, skills: e.target.value })} placeholder="React, TypeScript, SQL, Docker..." />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Experience Highlights</label>
              <textarea className="form-textarea" value={builder.experienceText} onChange={(e) => setBuilder({ ...builder, experienceText: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Education</label>
              <textarea className="form-textarea" value={builder.educationText} onChange={(e) => setBuilder({ ...builder, educationText: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary">Save Builder Resume</button>
        </form>

        {analysis && (
          <div className="mt-lg" style={{ padding: '1rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-light-blue)', border: '1px solid #BFDBFE' }}>
            <div className="flex items-center justify-between mb-sm">
              <strong>Resume Readiness Score: {analysis.readinessScore}/100</strong>
              <span className="badge badge-blue">Mode: {analysis.mode}</span>
            </div>
            <div className="progress-track mb-md">
              <div className="progress-fill" style={{ width: `${analysis.readinessScore}%` }} />
            </div>
            {analysis.extractedSkills.length > 0 && (
              <div className="mb-sm">
                <div className="text-xs" style={{ fontWeight: 600, marginBottom: 4 }}>Detected Skills</div>
                <div className="flex flex-wrap gap-xs">
                  {analysis.extractedSkills.map((s) => (
                    <span key={s} className="badge badge-teal">{s}</span>
                  ))}
                </div>
              </div>
            )}
            {analysis.suggestions.length > 0 && (
              <div>
                <div className="text-xs" style={{ fontWeight: 600, marginBottom: 4 }}>Improvement Suggestions</div>
                <ul className="text-xs text-secondary" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {analysis.suggestions.map((s) => <li key={s}>• {s}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
