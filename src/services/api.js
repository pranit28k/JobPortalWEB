import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { slugify } from '../utils/formatters';

function assertConfigured() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.');
  }
}

/* ==================== CATEGORIES & SKILLS ==================== */
export async function fetchCategories() {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase.from('job_categories').select('*').order('name');
  if (error) throw error;
  return data || [];
}

export async function fetchAllSkills() {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase.from('skills').select('*').order('name');
  if (error) throw error;
  return data || [];
}

async function ensureSkillsByName(skillNames = [], category = 'technical') {
  const cleanNames = Array.from(new Set(skillNames.map((s) => s.trim()).filter(Boolean)));
  if (cleanNames.length === 0) return [];
  const { data: existing, error: fetchErr } = await supabase
    .from('skills')
    .select('id, name')
    .in('name', cleanNames);
  if (fetchErr) throw fetchErr;

  const existingMap = new Map((existing || []).map((s) => [s.name.toLowerCase(), s]));
  const missing = cleanNames.filter((n) => !existingMap.has(n.toLowerCase()));

  if (missing.length > 0) {
    const { data: inserted, error: insErr } = await supabase
      .from('skills')
      .upsert(
        missing.map((name) => ({ name, category })),
        { onConflict: 'name' }
      )
      .select('id, name');
    if (insErr) throw insErr;
    (inserted || []).forEach((s) => existingMap.set(s.name.toLowerCase(), s));
  }

  return cleanNames.map((n) => existingMap.get(n.toLowerCase())).filter(Boolean);
}

/* ==================== JOBS ==================== */
export async function fetchActiveJobsCount() {
  if (!isSupabaseConfigured) return 0;
  const { count, error } = await supabase
    .from('jobs')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'active');
  if (error) throw error;
  return count || 0;
}

export async function fetchJobs(filters = {}) {
  if (!isSupabaseConfigured) return [];
  let query = supabase
    .from('jobs')
    .select(`
      *,
      company:companies(id, name, slug, logo_url, location, is_verified, industry),
      category:job_categories(id, name, slug),
      job_skills(is_required, skill:skills(id, name))
    `)
    .eq('status', 'active')
    .order('created_at', { ascending: false });

  if (filters.jobType) query = query.eq('job_type', filters.jobType);
  if (filters.workMode) query = query.eq('work_mode', filters.workMode);
  if (filters.experienceLevel) query = query.eq('experience_level', filters.experienceLevel);
  if (filters.categoryId) query = query.eq('category_id', filters.categoryId);
  if (filters.minSalary) query = query.gte('salary_max', Number(filters.minSalary));
  if (filters.datePostedDays) {
    const since = new Date(Date.now() - Number(filters.datePostedDays) * 86400000).toISOString();
    query = query.gte('created_at', since);
  }
  if (filters.limit) query = query.limit(filters.limit);

  const { data, error } = await query;
  if (error) throw error;

  let rows = data || [];
  if (filters.q) {
    const q = filters.q.trim().toLowerCase();
    rows = rows.filter((j) => {
      const skillNames = (j.job_skills || []).map((js) => js.skill?.name?.toLowerCase() || '');
      return (
        j.title.toLowerCase().includes(q) ||
        j.description.toLowerCase().includes(q) ||
        (j.company?.name || '').toLowerCase().includes(q) ||
        skillNames.some((s) => s.includes(q))
      );
    });
  }
  if (filters.location) {
    const loc = filters.location.trim().toLowerCase();
    rows = rows.filter((j) => (j.location || '').toLowerCase().includes(loc));
  }
  if (filters.company) {
    const comp = filters.company.trim().toLowerCase();
    rows = rows.filter((j) => (j.company?.name || '').toLowerCase().includes(comp));
  }
  if (filters.skill) {
    const sk = filters.skill.trim().toLowerCase();
    rows = rows.filter((j) =>
      (j.job_skills || []).some((js) => (js.skill?.name || '').toLowerCase().includes(sk))
    );
  }
  return rows;
}

export async function fetchJobById(jobId) {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await supabase
    .from('jobs')
    .select(`
      *,
      company:companies(*),
      category:job_categories(id, name, slug),
      job_skills(is_required, skill:skills(id, name))
    `)
    .eq('id', jobId)
    .single();
  if (error) throw error;
  return data;
}

export async function createOrUpdateJob(jobPayload, requiredSkillNames = [], jobId = null) {
  assertConfigured();
  let savedJob;
  if (jobId) {
    const { data, error } = await supabase
      .from('jobs')
      .update(jobPayload)
      .eq('id', jobId)
      .select()
      .single();
    if (error) throw error;
    savedJob = data;
    await supabase.from('job_skills').delete().eq('job_id', jobId);
  } else {
    const { data, error } = await supabase
      .from('jobs')
      .insert(jobPayload)
      .select()
      .single();
    if (error) throw error;
    savedJob = data;
  }

  const skills = await ensureSkillsByName(requiredSkillNames);
  if (skills.length > 0) {
    const { error: jsErr } = await supabase.from('job_skills').insert(
      skills.map((s) => ({
        job_id: savedJob.id,
        skill_id: s.id,
        is_required: true,
      }))
    );
    if (jsErr) throw jsErr;
  }
  return savedJob;
}

export async function deleteJob(jobId) {
  assertConfigured();
  const { error } = await supabase.from('jobs').delete().eq('id', jobId);
  if (error) throw error;
}

export async function fetchRecruiterJobs(companyIds = []) {
  if (!isSupabaseConfigured || companyIds.length === 0) return [];
  const { data, error } = await supabase
    .from('jobs')
    .select(`
      *,
      company:companies(id, name, logo_url, is_verified),
      category:job_categories(id, name),
      job_skills(is_required, skill:skills(id, name)),
      applications(id, status)
    `)
    .in('company_id', companyIds)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

/* ==================== COMPANIES ==================== */
export async function fetchPublicCompanies() {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from('companies')
    .select('*, jobs(id, status)')
    .order('is_verified', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function fetchMyCompanies(userId) {
  if (!isSupabaseConfigured || !userId) return [];
  const { data, error } = await supabase
    .from('company_members')
    .select('member_role, company:companies(*)')
    .eq('user_id', userId);
  if (error) throw error;
  return (data || []).map((row) => ({ ...row.company, member_role: row.member_role })).filter((c) => c.id);
}

export async function saveCompanyProfile(payload, userId, companyId = null) {
  assertConfigured();
  if (companyId) {
    const { data, error } = await supabase
      .from('companies')
      .update(payload)
      .eq('id', companyId)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const baseSlug = slugify(payload.name) || 'company';
  const slug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;
  const { data: company, error } = await supabase
    .from('companies')
    .insert({ ...payload, slug, created_by: userId })
    .select()
    .single();
  if (error) throw error;

  const { error: memErr } = await supabase
    .from('company_members')
    .insert({ company_id: company.id, user_id: userId, member_role: 'owner' });
  if (memErr) throw memErr;
  return company;
}

export async function uploadCompanyLogo(companyId, file) {
  assertConfigured();
  const ext = file.name.split('.').pop();
  const path = `${companyId}/logo-${Date.now()}.${ext}`;
  const { error: upErr } = await supabase.storage
    .from('company-logos')
    .upload(path, file, { upsert: true });
  if (upErr) throw upErr;

  const { data } = supabase.storage.from('company-logos').getPublicUrl(path);
  const { error: updErr } = await supabase
    .from('companies')
    .update({ logo_url: data.publicUrl })
    .eq('id', companyId);
  if (updErr) throw updErr;
  return data.publicUrl;
}

export async function submitCompanyVerification(payload) {
  assertConfigured();
  const { data, error } = await supabase
    .from('company_verifications')
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  await supabase
    .from('companies')
    .update({ verification_status: 'pending' })
    .eq('id', payload.company_id);
  return data;
}

export async function fetchCompanyVerifications(companyId) {
  if (!isSupabaseConfigured || !companyId) return [];
  const { data, error } = await supabase
    .from('company_verifications')
    .select('*')
    .eq('company_id', companyId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

/* ==================== SEEKER PROFILE & RESUMES ==================== */
export async function fetchSeekerFullProfile(userId) {
  if (!isSupabaseConfigured || !userId) return null;
  const [profileRes, eduRes, expRes, projRes, skillsRes, resumesRes] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).single(),
    supabase.from('education').select('*').eq('user_id', userId).order('end_year', { ascending: false }),
    supabase.from('work_experience').select('*').eq('user_id', userId).order('start_date', { ascending: false }),
    supabase.from('projects').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
    supabase.from('user_skills').select('*, skill:skills(id, name, category)').eq('user_id', userId),
    supabase.from('resumes').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
  ]);

  if (profileRes.error) throw profileRes.error;
  return {
    profile: profileRes.data,
    education: eduRes.data || [],
    experience: expRes.data || [],
    projects: projRes.data || [],
    skills: skillsRes.data || [],
    resumes: resumesRes.data || [],
  };
}

export async function updateProfile(userId, patch) {
  assertConfigured();
  const { data, error } = await supabase
    .from('profiles')
    .update(patch)
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function uploadProfileAvatar(userId, file) {
  assertConfigured();
  const ext = file.name.split('.').pop();
  const path = `${userId}/avatar-${Date.now()}.${ext}`;
  const { error: upErr } = await supabase.storage
    .from('profile-images')
    .upload(path, file, { upsert: true });
  if (upErr) throw upErr;

  const { data } = supabase.storage.from('profile-images').getPublicUrl(path);
  return updateProfile(userId, { avatar_url: data.publicUrl });
}

export async function addProfileRecord(table, payload) {
  assertConfigured();
  const { data, error } = await supabase.from(table).insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function deleteProfileRecord(table, id) {
  assertConfigured();
  const { error } = await supabase.from(table).delete().eq('id', id);
  if (error) throw error;
}

export async function addUserSkill(userId, skillName, skillType = 'technical', proficiency = 'Intermediate') {
  assertConfigured();
  const [skill] = await ensureSkillsByName([skillName], skillType);
  const { data, error } = await supabase
    .from('user_skills')
    .upsert(
      { user_id: userId, skill_id: skill.id, skill_type: skillType, proficiency },
      { onConflict: 'user_id,skill_id' }
    )
    .select('*, skill:skills(id, name, category)')
    .single();
  if (error) throw error;
  return data;
}

export async function uploadResumeFile(userId, file, title, isPrimary = false) {
  assertConfigured();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `${userId}/${Date.now()}-${safeName}`;
  const { error: upErr } = await supabase.storage
    .from('resumes')
    .upload(path, file, { contentType: 'application/pdf' });
  if (upErr) throw upErr;

  if (isPrimary) {
    await supabase.from('resumes').update({ is_primary: false }).eq('user_id', userId);
  }

  const { data, error } = await supabase
    .from('resumes')
    .insert({
      user_id: userId,
      title: title || file.name.replace(/\.pdf$/i, ''),
      file_path: path,
      file_name: file.name,
      file_size: file.size,
      mime_type: file.type || 'application/pdf',
      is_primary: isPrimary,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function saveBuilderResume(userId, title, builderData, readinessScore = null, extractedSkills = []) {
  assertConfigured();
  const { data, error } = await supabase
    .from('resumes')
    .insert({
      user_id: userId,
      title,
      builder_data: builderData,
      readiness_score: readinessScore,
      extracted_skills: extractedSkills,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteResume(resume) {
  assertConfigured();
  if (resume.file_path) {
    await supabase.storage.from('resumes').remove([resume.file_path]);
  }
  const { error } = await supabase.from('resumes').delete().eq('id', resume.id);
  if (error) throw error;
}

export async function getResumeSignedUrl(filePath) {
  assertConfigured();
  const { data, error } = await supabase.storage
    .from('resumes')
    .createSignedUrl(filePath, 120);
  if (error) throw error;
  return data.signedUrl;
}

/* ==================== APPLICATIONS & SAVED JOBS ==================== */
export async function applyToJob({ jobId, applicantId, resumeId, coverLetter }) {
  assertConfigured();
  const { data, error } = await supabase
    .from('applications')
    .insert({
      job_id: jobId,
      applicant_id: applicantId,
      resume_id: resumeId || null,
      cover_letter: coverLetter || '',
    })
    .select()
    .single();
  if (error) {
    if (error.code === '23505') {
      throw new Error('You have already applied to this job.');
    }
    throw error;
  }
  return data;
}

export async function fetchMyApplications(userId) {
  if (!isSupabaseConfigured || !userId) return [];
  const { data, error } = await supabase
    .from('applications')
    .select(`
      *,
      job:jobs(id, title, location, work_mode, job_type, salary_min, salary_max, salary_currency, company:companies(id, name, logo_url, is_verified)),
      resume:resumes(id, title, file_path, file_name),
      history:application_status_history(id, status, note, created_at)
    `)
    .eq('applicant_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function fetchRecruiterApplications(companyIds = []) {
  if (!isSupabaseConfigured || companyIds.length === 0) return [];
  const { data: jobs, error: jobsErr } = await supabase
    .from('jobs')
    .select('id')
    .in('company_id', companyIds);
  if (jobsErr) throw jobsErr;
  const jobIds = (jobs || []).map((j) => j.id);
  if (jobIds.length === 0) return [];

  const { data, error } = await supabase
    .from('applications')
    .select(`
      *,
      job:jobs(id, title, company_id, location, work_mode),
      applicant:profiles(id, full_name, email, phone, location, headline, avatar_url, linkedin_url, github_url, portfolio_url),
      resume:resumes(id, title, file_path, file_name, builder_data),
      history:application_status_history(id, status, note, created_at)
    `)
    .in('job_id', jobIds)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function updateApplicationStatus(applicationId, status, recruiterNotes = undefined) {
  assertConfigured();
  const patch = { status };
  if (recruiterNotes !== undefined) patch.recruiter_notes = recruiterNotes;
  const { data, error } = await supabase
    .from('applications')
    .update(patch)
    .eq('id', applicationId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function fetchSavedJobs(userId) {
  if (!isSupabaseConfigured || !userId) return [];
  const { data, error } = await supabase
    .from('saved_jobs')
    .select(`
      id,
      created_at,
      job:jobs(
        *,
        company:companies(id, name, logo_url, is_verified),
        job_skills(is_required, skill:skills(id, name))
      )
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function toggleSavedJob(userId, jobId, currentlySaved) {
  assertConfigured();
  if (currentlySaved) {
    const { error } = await supabase
      .from('saved_jobs')
      .delete()
      .eq('user_id', userId)
      .eq('job_id', jobId);
    if (error) throw error;
    return false;
  }
  const { error } = await supabase
    .from('saved_jobs')
    .insert({ user_id: userId, job_id: jobId });
  if (error) throw error;
  return true;
}

/* ==================== INTERVIEWS ==================== */
export async function fetchMyInterviews(userId) {
  if (!isSupabaseConfigured || !userId) return [];
  const { data, error } = await supabase
    .from('interviews')
    .select(`
      *,
      application:applications(
        id, status, applicant_id,
        job:jobs(id, title, company:companies(id, name, logo_url))
      )
    `)
    .order('scheduled_at', { ascending: true });
  if (error) throw error;
  return (data || []).filter((i) => i.application?.applicant_id === userId);
}

export async function fetchRecruiterInterviews(companyIds = []) {
  if (!isSupabaseConfigured || companyIds.length === 0) return [];
  const { data, error } = await supabase
    .from('interviews')
    .select(`
      *,
      application:applications(
        id, status,
        applicant:profiles(id, full_name, email, avatar_url),
        job:jobs(id, title, company_id)
      )
    `)
    .order('scheduled_at', { ascending: true });
  if (error) throw error;
  return (data || []).filter((i) => companyIds.includes(i.application?.job?.company_id));
}

export async function scheduleInterview(payload) {
  assertConfigured();
  const { data, error } = await supabase.from('interviews').insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function updateInterview(interviewId, patch) {
  assertConfigured();
  const { data, error } = await supabase
    .from('interviews')
    .update(patch)
    .eq('id', interviewId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

/* ==================== NOTIFICATIONS ==================== */
export async function fetchNotifications(userId) {
  if (!isSupabaseConfigured || !userId) return [];
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(30);
  if (error) throw error;
  return data || [];
}

export async function markNotificationRead(id) {
  assertConfigured();
  const { error } = await supabase.from('notifications').update({ is_read: true }).eq('id', id);
  if (error) throw error;
}

export async function markAllNotificationsRead(userId) {
  assertConfigured();
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('user_id', userId)
    .eq('is_read', false);
  if (error) throw error;
}

/* ==================== REPORTS & ADMIN ==================== */
export async function submitReport(payload) {
  assertConfigured();
  const { data, error } = await supabase.from('job_reports').insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function fetchAdminDashboardData() {
  assertConfigured();
  const [profilesRes, companiesRes, jobsRes, verifRes, reportsRes, appsRes] = await Promise.all([
    supabase.from('profiles').select('*').order('created_at', { ascending: false }),
    supabase.from('companies').select('*').order('created_at', { ascending: false }),
    supabase.from('jobs').select('*, company:companies(id, name)').order('created_at', { ascending: false }),
    supabase.from('company_verifications').select('*, company:companies(id, name, location)').order('created_at', { ascending: false }),
    supabase.from('job_reports').select('*, job:jobs(id, title), reporter:profiles!job_reports_reporter_id_fkey(id, full_name, email)').order('created_at', { ascending: false }),
    supabase.from('applications').select('id, status, created_at'),
  ]);

  if (profilesRes.error) throw profilesRes.error;
  return {
    users: profilesRes.data || [],
    companies: companiesRes.data || [],
    jobs: jobsRes.data || [],
    verifications: verifRes.data || [],
    reports: reportsRes.data || [],
    applications: appsRes.data || [],
  };
}

export async function adminToggleUserActive(userId, isActive) {
  assertConfigured();
  const { error } = await supabase.from('profiles').update({ is_active: isActive }).eq('id', userId);
  if (error) throw error;
}

export async function adminUpdateUserRole(userId, role) {
  assertConfigured();
  const { error } = await supabase.from('profiles').update({ role }).eq('id', userId);
  if (error) throw error;
}

export async function adminReviewVerification(verificationId, status, reviewNotes, reviewerId) {
  assertConfigured();
  const { data, error } = await supabase
    .from('company_verifications')
    .update({
      status,
      review_notes: reviewNotes || '',
      reviewed_by: reviewerId,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', verificationId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function adminModerateJob(jobId, status) {
  assertConfigured();
  const { error } = await supabase.from('jobs').update({ status }).eq('id', jobId);
  if (error) throw error;
}

export async function adminUpdateReport(reportId, status, adminNotes, resolvedBy) {
  assertConfigured();
  const { error } = await supabase
    .from('job_reports')
    .update({ status, admin_notes: adminNotes || '', resolved_by: resolvedBy })
    .eq('id', reportId);
  if (error) throw error;
}
