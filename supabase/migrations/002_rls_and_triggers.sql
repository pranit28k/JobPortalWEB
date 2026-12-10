-- CareerConnect Triggers, Helper Functions, and Row Level Security Policies

-- Helper: updated_at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Attach set_updated_at to all 19 tables
DO $$
DECLARE
  t TEXT;
  tables TEXT[] := ARRAY[
    'profiles', 'companies', 'company_members', 'jobs', 'job_categories',
    'job_skills', 'applications', 'application_status_history', 'resumes',
    'education', 'work_experience', 'projects', 'skills', 'user_skills',
    'saved_jobs', 'notifications', 'interviews', 'job_reports', 'company_verifications'
  ];
BEGIN
  FOREACH t IN ARRAY tables LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I', t, t);
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at()', t, t);
  END LOOP;
END $$;

-- Security Helper Functions (SECURITY DEFINER to avoid recursive RLS lookups)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND is_active = TRUE
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public;

CREATE OR REPLACE FUNCTION public.is_recruiter_for_company(p_company_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.company_members cm
    JOIN public.profiles p ON p.id = cm.user_id
    WHERE cm.company_id = p_company_id
      AND cm.user_id = auth.uid()
      AND p.role IN ('recruiter', 'admin')
      AND p.is_active = TRUE
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public;

CREATE OR REPLACE FUNCTION public.is_recruiter_for_application(p_application_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.applications a
    JOIN public.jobs j ON j.id = a.job_id
    WHERE a.id = p_application_id
      AND public.is_recruiter_for_company(j.company_id)
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public;

-- Automatic Profile Creation Trigger on auth.users signup
-- SECURITY: Only allows 'job_seeker' or 'recruiter' from public signup metadata.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  requested_role TEXT;
  safe_role TEXT;
BEGIN
  requested_role := COALESCE(NEW.raw_user_meta_data->>'role', 'job_seeker');
  IF requested_role IN ('job_seeker', 'recruiter') THEN
    safe_role := requested_role;
  ELSE
    safe_role := 'job_seeker';
  END IF;

  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    safe_role
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Prevent privilege escalation on profiles (users cannot self-promote to admin or toggle is_active)
CREATE OR REPLACE FUNCTION public.protect_profile_privileged_fields()
RETURNS TRIGGER AS $$
BEGIN
  IF (NEW.role IS DISTINCT FROM OLD.role OR NEW.is_active IS DISTINCT FROM OLD.is_active) THEN
    IF auth.role() <> 'service_role' AND NOT public.is_admin() THEN
      RAISE EXCEPTION 'Unauthorized modification of role or active status';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trg_protect_profile_fields ON public.profiles;
CREATE TRIGGER trg_protect_profile_fields
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_privileged_fields();

-- Application Status History & Notification Triggers
CREATE OR REPLACE FUNCTION public.handle_application_insert()
RETURNS TRIGGER AS $$
DECLARE
  v_job_title TEXT;
  v_company_id UUID;
  v_recruiter_id UUID;
BEGIN
  INSERT INTO public.application_status_history (application_id, status, changed_by, note)
  VALUES (NEW.id, NEW.status, NEW.applicant_id, 'Application submitted');

  SELECT j.title, j.company_id INTO v_job_title, v_company_id
  FROM public.jobs j WHERE j.id = NEW.job_id;

  -- Notify candidate
  INSERT INTO public.notifications (user_id, title, message, type, link)
  VALUES (
    NEW.applicant_id,
    'Application Submitted',
    format('Your application for "%s" has been submitted.', COALESCE(v_job_title, 'Job')),
    'application',
    '/dashboard/seeker/applications'
  );

  -- Notify company recruiters
  FOR v_recruiter_id IN
    SELECT user_id FROM public.company_members WHERE company_id = v_company_id
  LOOP
    INSERT INTO public.notifications (user_id, title, message, type, link)
    VALUES (
      v_recruiter_id,
      'New Applicant Received',
      format('A new candidate applied for "%s".', COALESCE(v_job_title, 'your job')),
      'application',
      '/dashboard/recruiter/applicants'
    );
  END LOOP;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trg_application_insert ON public.applications;
CREATE TRIGGER trg_application_insert
  AFTER INSERT ON public.applications
  FOR EACH ROW EXECUTE FUNCTION public.handle_application_insert();

CREATE OR REPLACE FUNCTION public.handle_application_status_change()
RETURNS TRIGGER AS $$
DECLARE
  v_job_title TEXT;
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO public.application_status_history (application_id, status, changed_by, note)
    VALUES (NEW.id, NEW.status, auth.uid(), format('Status updated to %s', NEW.status));

    SELECT title INTO v_job_title FROM public.jobs WHERE id = NEW.job_id;

    INSERT INTO public.notifications (user_id, title, message, type, link)
    VALUES (
      NEW.applicant_id,
      'Application Status Updated',
      format('Your application for "%s" is now: %s.', COALESCE(v_job_title, 'Job'), NEW.status),
      'status_update',
      '/dashboard/seeker/applications'
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trg_application_status_update ON public.applications;
CREATE TRIGGER trg_application_status_update
  AFTER UPDATE OF status ON public.applications
  FOR EACH ROW EXECUTE FUNCTION public.handle_application_status_change();

-- Interview notification trigger
CREATE OR REPLACE FUNCTION public.handle_interview_events()
RETURNS TRIGGER AS $$
DECLARE
  v_applicant_id UUID;
  v_job_title TEXT;
BEGIN
  SELECT a.applicant_id, j.title
  INTO v_applicant_id, v_job_title
  FROM public.applications a
  JOIN public.jobs j ON j.id = a.job_id
  WHERE a.id = NEW.application_id;

  IF TG_OP = 'INSERT' THEN
    UPDATE public.applications SET status = 'Interview Scheduled'
    WHERE id = NEW.application_id AND status <> 'Interview Scheduled';

    INSERT INTO public.notifications (user_id, title, message, type, link)
    VALUES (
      v_applicant_id,
      'Interview Invitation',
      format('An interview has been scheduled for "%s".', COALESCE(v_job_title, 'your application')),
      'interview',
      '/dashboard/seeker/interviews'
    );
  ELSIF TG_OP = 'UPDATE' AND NEW.candidate_response IS DISTINCT FROM OLD.candidate_response AND NEW.scheduled_by IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, title, message, type, link)
    VALUES (
      NEW.scheduled_by,
      'Interview Response Received',
      format('Candidate %s the interview for "%s".', NEW.candidate_response, COALESCE(v_job_title, 'Job')),
      'interview',
      '/dashboard/recruiter/interviews'
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trg_interview_events ON public.interviews;
CREATE TRIGGER trg_interview_events
  AFTER INSERT OR UPDATE ON public.interviews
  FOR EACH ROW EXECUTE FUNCTION public.handle_interview_events();

-- Company verification approval trigger
CREATE OR REPLACE FUNCTION public.handle_company_verification_update()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    UPDATE public.companies
    SET
      is_verified = (NEW.status = 'approved'),
      verification_status = NEW.status
    WHERE id = NEW.company_id;

    IF NEW.submitted_by IS NOT NULL THEN
      INSERT INTO public.notifications (user_id, title, message, type, link)
      VALUES (
        NEW.submitted_by,
        'Company Verification Updated',
        format('Your company verification request was %s.', NEW.status),
        'verification',
        '/dashboard/recruiter/company'
      );
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trg_company_verification_update ON public.company_verifications;
CREATE TRIGGER trg_company_verification_update
  AFTER UPDATE OF status ON public.company_verifications
  FOR EACH ROW EXECUTE FUNCTION public.handle_company_verification_update();

-- =====================================================================
-- ENABLE ROW LEVEL SECURITY ON ALL TABLES
-- =====================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_verifications ENABLE ROW LEVEL SECURITY;

-- PROFILES POLICIES
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "Recruiters can view profiles of applicants to their company jobs" ON public.profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.applications a
      JOIN public.jobs j ON j.id = a.job_id
      WHERE a.applicant_id = profiles.id
        AND public.is_recruiter_for_company(j.company_id)
    )
  );

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

-- COMPANIES POLICIES
CREATE POLICY "Public can view companies" ON public.companies
  FOR SELECT USING (TRUE);

CREATE POLICY "Recruiters can create companies" ON public.companies
  FOR INSERT WITH CHECK (
    auth.uid() = created_by AND EXISTS (
      SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('recruiter', 'admin')
    )
  );

CREATE POLICY "Company members or admins can update company" ON public.companies
  FOR UPDATE USING (public.is_recruiter_for_company(id) OR public.is_admin());

CREATE POLICY "Admins can delete companies" ON public.companies
  FOR DELETE USING (public.is_admin());

-- COMPANY MEMBERS POLICIES
CREATE POLICY "Members or admins can view company_members" ON public.company_members
  FOR SELECT USING (user_id = auth.uid() OR public.is_recruiter_for_company(company_id) OR public.is_admin());

CREATE POLICY "Company creators or owners can add members" ON public.company_members
  FOR INSERT WITH CHECK (
    user_id = auth.uid() AND EXISTS (
      SELECT 1 FROM public.companies c WHERE c.id = company_id AND c.created_by = auth.uid()
    )
    OR public.is_recruiter_for_company(company_id)
    OR public.is_admin()
  );

CREATE POLICY "Owners or admins can delete members" ON public.company_members
  FOR DELETE USING (public.is_recruiter_for_company(company_id) OR public.is_admin());

-- JOB CATEGORIES & SKILLS (Public Read, Admin Write)
CREATE POLICY "Public read job_categories" ON public.job_categories FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage job_categories" ON public.job_categories FOR ALL USING (public.is_admin());

CREATE POLICY "Public read skills" ON public.skills FOR SELECT USING (TRUE);
CREATE POLICY "Authenticated insert skills" ON public.skills FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Admin manage skills" ON public.skills FOR UPDATE USING (public.is_admin());
CREATE POLICY "Admin delete skills" ON public.skills FOR DELETE USING (public.is_admin());

-- JOBS POLICIES
CREATE POLICY "Public can read active jobs; recruiters read own; admins read all" ON public.jobs
  FOR SELECT USING (
    status = 'active'
    OR public.is_recruiter_for_company(company_id)
    OR public.is_admin()
  );

CREATE POLICY "Recruiters can insert jobs for their companies" ON public.jobs
  FOR INSERT WITH CHECK (public.is_recruiter_for_company(company_id) OR public.is_admin());

CREATE POLICY "Recruiters can update their company jobs" ON public.jobs
  FOR UPDATE USING (public.is_recruiter_for_company(company_id) OR public.is_admin());

CREATE POLICY "Recruiters or admins can delete jobs" ON public.jobs
  FOR DELETE USING (public.is_recruiter_for_company(company_id) OR public.is_admin());

-- JOB SKILLS POLICIES
CREATE POLICY "Public read job_skills" ON public.job_skills FOR SELECT USING (TRUE);
CREATE POLICY "Recruiters manage job_skills" ON public.job_skills
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.jobs j
      WHERE j.id = job_skills.job_id AND (public.is_recruiter_for_company(j.company_id) OR public.is_admin())
    )
  );

-- RESUMES POLICIES
CREATE POLICY "Owners, authorized recruiters, and admins can read resumes" ON public.resumes
  FOR SELECT USING (
    user_id = auth.uid()
    OR public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.applications a
      JOIN public.jobs j ON j.id = a.job_id
      WHERE a.resume_id = resumes.id
        AND public.is_recruiter_for_company(j.company_id)
    )
  );

CREATE POLICY "Users manage own resumes" ON public.resumes
  FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users update own resumes" ON public.resumes
  FOR UPDATE USING (user_id = auth.uid() OR public.is_admin());
CREATE POLICY "Users delete own resumes" ON public.resumes
  FOR DELETE USING (user_id = auth.uid() OR public.is_admin());

-- APPLICATIONS POLICIES
CREATE POLICY "Applicants read own; recruiters read company job apps; admins read all" ON public.applications
  FOR SELECT USING (
    applicant_id = auth.uid()
    OR public.is_recruiter_for_application(id)
    OR public.is_admin()
  );

CREATE POLICY "Job seekers can apply to active non-expired jobs" ON public.applications
  FOR INSERT WITH CHECK (
    applicant_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.jobs j
      WHERE j.id = applications.job_id
        AND j.status = 'active'
        AND (j.application_deadline IS NULL OR j.application_deadline > NOW())
    )
  );

CREATE POLICY "Recruiters or admins can update application status/notes" ON public.applications
  FOR UPDATE USING (public.is_recruiter_for_application(id) OR public.is_admin());

-- APPLICATION STATUS HISTORY POLICIES
CREATE POLICY "Read status history for authorized users" ON public.application_status_history
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.applications a
      WHERE a.id = application_status_history.application_id
        AND (a.applicant_id = auth.uid() OR public.is_recruiter_for_application(a.id) OR public.is_admin())
    )
  );

-- CANDIDATE PROFILE SUB-TABLES (education, work_experience, projects, user_skills)
-- Readable by owner, admin, or recruiter reviewing an applicant
CREATE POLICY "Read candidate education" ON public.education
  FOR SELECT USING (
    user_id = auth.uid() OR public.is_admin() OR EXISTS (
      SELECT 1 FROM public.applications a JOIN public.jobs j ON j.id = a.job_id
      WHERE a.applicant_id = education.user_id AND public.is_recruiter_for_company(j.company_id)
    )
  );
CREATE POLICY "Manage own education" ON public.education FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY "Read candidate experience" ON public.work_experience
  FOR SELECT USING (
    user_id = auth.uid() OR public.is_admin() OR EXISTS (
      SELECT 1 FROM public.applications a JOIN public.jobs j ON j.id = a.job_id
      WHERE a.applicant_id = work_experience.user_id AND public.is_recruiter_for_company(j.company_id)
    )
  );
CREATE POLICY "Manage own experience" ON public.work_experience FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY "Read candidate projects" ON public.projects
  FOR SELECT USING (
    user_id = auth.uid() OR public.is_admin() OR EXISTS (
      SELECT 1 FROM public.applications a JOIN public.jobs j ON j.id = a.job_id
      WHERE a.applicant_id = projects.user_id AND public.is_recruiter_for_company(j.company_id)
    )
  );
CREATE POLICY "Manage own projects" ON public.projects FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY "Read candidate skills" ON public.user_skills
  FOR SELECT USING (
    user_id = auth.uid() OR public.is_admin() OR EXISTS (
      SELECT 1 FROM public.applications a JOIN public.jobs j ON j.id = a.job_id
      WHERE a.applicant_id = user_skills.user_id AND public.is_recruiter_for_company(j.company_id)
    )
  );
CREATE POLICY "Manage own user_skills" ON public.user_skills FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- SAVED JOBS
CREATE POLICY "Users manage own saved_jobs" ON public.saved_jobs
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- NOTIFICATIONS
CREATE POLICY "Users read and update own notifications" ON public.notifications
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());
CREATE POLICY "Users update own notifications" ON public.notifications
  FOR UPDATE USING (user_id = auth.uid());

-- INTERVIEWS
CREATE POLICY "View interviews for candidate, recruiter, or admin" ON public.interviews
  FOR SELECT USING (
    public.is_admin()
    OR public.is_recruiter_for_application(application_id)
    OR EXISTS (
      SELECT 1 FROM public.applications a
      WHERE a.id = interviews.application_id AND a.applicant_id = auth.uid()
    )
  );

CREATE POLICY "Recruiters create interviews" ON public.interviews
  FOR INSERT WITH CHECK (public.is_recruiter_for_application(application_id) OR public.is_admin());

CREATE POLICY "Recruiters or candidates update interviews" ON public.interviews
  FOR UPDATE USING (
    public.is_admin()
    OR public.is_recruiter_for_application(application_id)
    OR EXISTS (
      SELECT 1 FROM public.applications a
      WHERE a.id = interviews.application_id AND a.applicant_id = auth.uid()
    )
  );

-- JOB REPORTS & COMPLAINTS
CREATE POLICY "Users create reports; view own or admin" ON public.job_reports
  FOR SELECT USING (reporter_id = auth.uid() OR public.is_admin());
CREATE POLICY "Authenticated users create reports" ON public.job_reports
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND reporter_id = auth.uid());
CREATE POLICY "Admins update reports" ON public.job_reports
  FOR UPDATE USING (public.is_admin());

-- COMPANY VERIFICATIONS
CREATE POLICY "View company verifications" ON public.company_verifications
  FOR SELECT USING (
    public.is_admin()
    OR public.is_recruiter_for_company(company_id)
  );
CREATE POLICY "Recruiters submit company verification" ON public.company_verifications
  FOR INSERT WITH CHECK (public.is_recruiter_for_company(company_id));
CREATE POLICY "Admins update company verification" ON public.company_verifications
  FOR UPDATE USING (public.is_admin());

-- Enable Realtime on key tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.applications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.interviews;
