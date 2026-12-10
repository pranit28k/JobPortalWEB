-- CareerConnect Storage Buckets and Storage Security Policies

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('profile-images', 'profile-images', TRUE, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('company-logos', 'company-logos', TRUE, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']),
  ('resumes', 'resumes', FALSE, 5242880, ARRAY['application/pdf'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Profile Images: public read, owner upload/update/delete under folder <user_id>/
CREATE POLICY "Public read profile-images" ON storage.objects
  FOR SELECT USING (bucket_id = 'profile-images');

CREATE POLICY "Users manage own profile-images" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'profile-images'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users update own profile-images" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'profile-images'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users delete own profile-images" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'profile-images'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Company Logos: public read, company recruiters manage under <company_id>/
CREATE POLICY "Public read company-logos" ON storage.objects
  FOR SELECT USING (bucket_id = 'company-logos');

CREATE POLICY "Recruiters manage company-logos" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'company-logos'
    AND public.is_recruiter_for_company(((storage.foldername(name))[1])::uuid)
  );

CREATE POLICY "Recruiters update company-logos" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'company-logos'
    AND public.is_recruiter_for_company(((storage.foldername(name))[1])::uuid)
  );

CREATE POLICY "Recruiters delete company-logos" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'company-logos'
    AND public.is_recruiter_for_company(((storage.foldername(name))[1])::uuid)
  );

-- Resumes: PRIVATE bucket. Read allowed for owner, admin, or recruiter whose company received an application using this resume.
CREATE POLICY "Authorized read resumes" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'resumes'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_admin()
      OR EXISTS (
        SELECT 1 FROM public.resumes r
        JOIN public.applications a ON a.resume_id = r.id
        JOIN public.jobs j ON j.id = a.job_id
        WHERE r.file_path = storage.objects.name
          AND public.is_recruiter_for_company(j.company_id)
      )
    )
  );

CREATE POLICY "Users upload own resumes" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'resumes'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users update own resumes" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'resumes'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users delete own resumes" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'resumes'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
