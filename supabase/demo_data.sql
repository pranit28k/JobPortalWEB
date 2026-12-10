-- ============================================================================
-- CareerConnect Complete Demo Data Seed (Idempotent)
-- Paste and run this once in the Supabase Dashboard -> SQL Editor.
-- Password for all demo accounts: DemoPass123!
-- ============================================================================

BEGIN;

-- Ensure pgcrypto is available for password hashing
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Ensure categories & base skills exist even if seed.sql was skipped
INSERT INTO public.job_categories (name, slug, icon) VALUES
  ('Software Engineering', 'software-engineering', 'Code2'),
  ('Product & Design', 'product-design', 'Layers'),
  ('Data & Analytics', 'data-analytics', 'BarChart3'),
  ('Cloud & DevOps', 'cloud-devops', 'Cloud'),
  ('Marketing & Growth', 'marketing-growth', 'Megaphone'),
  ('Finance & Operations', 'finance-operations', 'Landmark'),
  ('Human Resources', 'human-resources', 'Users'),
  ('Customer Success', 'customer-success', 'Headphones')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.skills (name, category) VALUES
  ('JavaScript', 'technical'),
  ('TypeScript', 'technical'),
  ('React', 'technical'),
  ('Node.js', 'technical'),
  ('Python', 'technical'),
  ('SQL', 'technical'),
  ('PostgreSQL', 'technical'),
  ('AWS', 'technical'),
  ('Docker', 'technical'),
  ('Kubernetes', 'technical'),
  ('CSS', 'technical'),
  ('Figma', 'technical'),
  ('UI/UX Design', 'technical'),
  ('Product Management', 'technical'),
  ('Data Analysis', 'technical'),
  ('Machine Learning', 'technical'),
  ('Git', 'technical'),
  ('Terraform', 'technical'),
  ('GraphQL', 'technical'),
  ('Communication', 'soft'),
  ('Leadership', 'soft'),
  ('Problem Solving', 'soft'),
  ('Agile', 'soft'),
  ('Team Collaboration', 'soft'),
  ('Stakeholder Management', 'soft')
ON CONFLICT (name) DO NOTHING;

-- ============================================================================
-- 1. DEMO AUTH USERS (Triggers handle_new_user() -> public.profiles)
-- ============================================================================
WITH demo_users(id, email, full_name, role_meta) AS (
  VALUES
    ('11111111-1111-4111-8111-111111111101'::uuid, 'maya.patel@demo.careerconnect.test',  'Maya Patel',    'job_seeker'),
    ('11111111-1111-4111-8111-111111111102'::uuid, 'liam.oconnor@demo.careerconnect.test','Liam O''Connor','job_seeker'),
    ('11111111-1111-4111-8111-111111111103'::uuid, 'sarah.jenkins@demo.careerconnect.test','Sarah Jenkins','recruiter'),
    ('11111111-1111-4111-8111-111111111104'::uuid, 'marcus.chen@demo.careerconnect.test', 'Marcus Chen',   'recruiter'),
    ('11111111-1111-4111-8111-111111111105'::uuid, 'admin@demo.careerconnect.test',       'Alex Rivera',   'job_seeker')
)
INSERT INTO auth.users (
  id,
  instance_id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
)
SELECT
  du.id,
  '00000000-0000-0000-0000-000000000000'::uuid,
  'authenticated',
  'authenticated',
  du.email,
  crypt('DemoPass123!', gen_salt('bf')),
  NOW(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  jsonb_build_object('full_name', du.full_name, 'role', du.role_meta),
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
FROM demo_users du
WHERE NOT EXISTS (
  SELECT 1 FROM auth.users u WHERE u.id = du.id OR u.email = du.email
);

-- Create matching auth.identities rows for email/password sign-in
INSERT INTO auth.identities (
  id,
  user_id,
  identity_data,
  provider,
  provider_id,
  last_sign_in_at,
  created_at,
  updated_at
)
SELECT
  u.id,
  u.id,
  jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
  'email',
  u.id::text,
  NOW(),
  NOW(),
  NOW()
FROM auth.users u
WHERE u.id IN (
  '11111111-1111-4111-8111-111111111101'::uuid,
  '11111111-1111-4111-8111-111111111102'::uuid,
  '11111111-1111-4111-8111-111111111103'::uuid,
  '11111111-1111-4111-8111-111111111104'::uuid,
  '11111111-1111-4111-8111-111111111105'::uuid
)
AND NOT EXISTS (
  SELECT 1 FROM auth.identities i WHERE i.user_id = u.id AND i.provider = 'email'
);

-- Elevate demo admin & enrich demo profiles safely
SELECT set_config('request.jwt.claim.role', 'service_role', true);
SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true);

UPDATE public.profiles
SET
  role = 'admin',
  headline = 'Platform Trust & Operations Administrator',
  location = 'New York, NY'
WHERE id = '11111111-1111-4111-8111-111111111105'::uuid;

UPDATE public.profiles
SET
  phone = '+1 (415) 555-0148',
  location = 'San Francisco, CA',
  headline = 'Full-Stack Software Engineer (React, Node.js, PostgreSQL)',
  summary = 'Product-minded full-stack engineer with 4+ years building responsive SaaS applications, relational data models, and accessible interfaces.',
  certifications = ARRAY['AWS Certified Cloud Practitioner', 'Meta Front-End Developer'],
  github_url = 'https://github.com/maya-patel-demo',
  linkedin_url = 'https://linkedin.com/in/maya-patel-demo',
  portfolio_url = 'https://mayapatel.dev'
WHERE id = '11111111-1111-4111-8111-111111111101'::uuid;

UPDATE public.profiles
SET
  phone = '+1 (512) 555-0192',
  location = 'Austin, TX',
  headline = 'Data & Cloud Analytics Engineer (Python, SQL, AWS)',
  summary = 'Analytical engineer focused on ETL pipelines, product telemetry, and cloud cost optimization.',
  certifications = ARRAY['AWS Certified Solutions Architect'],
  github_url = 'https://github.com/liam-oconnor-demo',
  linkedin_url = 'https://linkedin.com/in/liam-oconnor-demo'
WHERE id = '11111111-1111-4111-8111-111111111102'::uuid;

-- ============================================================================
-- 2. COMPANIES & COMPANY MEMBERS
-- ============================================================================
INSERT INTO public.companies (
  id, name, slug, website, industry, company_size, location, description, is_verified, verification_status, created_by
) VALUES
  (
    '22222222-2222-4222-8222-222222222201'::uuid,
    'NovaStack Labs',
    'novastack-labs',
    'https://novastack.example.com',
    'Cloud SaaS',
    '201-1000',
    'San Francisco, CA',
    'Developer-first observability and workflow automation platform powering modern engineering teams.',
    TRUE,
    'approved',
    '11111111-1111-4111-8111-111111111103'::uuid
  ),
  (
    '22222222-2222-4222-8222-222222222202'::uuid,
    'Apex FinTech',
    'apex-fintech',
    'https://apexfintech.example.com',
    'Financial Technology',
    '51-200',
    'New York, NY',
    'Real-time treasury, payroll infrastructure, and risk analytics for fast-growing businesses.',
    TRUE,
    'approved',
    '11111111-1111-4111-8111-111111111103'::uuid
  ),
  (
    '22222222-2222-4222-8222-222222222203'::uuid,
    'GreenGrid Energy',
    'greengrid-energy',
    'https://greengrid.example.com',
    'CleanTech & Energy',
    '51-200',
    'Austin, TX',
    'Smart microgrid software and renewable energy forecasting across commercial campuses.',
    FALSE,
    'pending',
    '11111111-1111-4111-8111-111111111104'::uuid
  ),
  (
    '22222222-2222-4222-8222-222222222204'::uuid,
    'PulseHealth Systems',
    'pulsehealth-systems',
    'https://pulsehealth.example.com',
    'HealthTech',
    '201-1000',
    'Boston, MA',
    'Interoperable patient engagement and clinical scheduling platform trusted by regional clinics.',
    TRUE,
    'approved',
    '11111111-1111-4111-8111-111111111104'::uuid
  ),
  (
    '22222222-2222-4222-8222-222222222205'::uuid,
    'PixelCraft Studio',
    'pixelcraft-studio',
    'https://pixelcraft.example.com',
    'Product & Design',
    '11-50',
    'Seattle, WA',
    'Boutique digital product studio crafting design systems, brand identities, and web experiences.',
    FALSE,
    'unverified',
    '11111111-1111-4111-8111-111111111104'::uuid
  ),
  (
    '22222222-2222-4222-8222-222222222206'::uuid,
    'CloudScale Infrastructure',
    'cloudscale-infrastructure',
    'https://cloudscale.example.com',
    'Cloud Infrastructure',
    '1000+',
    'Denver, CO',
    'Global multi-region Kubernetes orchestration and zero-trust edge networking.',
    TRUE,
    'approved',
    '11111111-1111-4111-8111-111111111103'::uuid
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.company_members (company_id, user_id, member_role) VALUES
  ('22222222-2222-4222-8222-222222222201'::uuid, '11111111-1111-4111-8111-111111111103'::uuid, 'owner'),
  ('22222222-2222-4222-8222-222222222202'::uuid, '11111111-1111-4111-8111-111111111103'::uuid, 'owner'),
  ('22222222-2222-4222-8222-222222222206'::uuid, '11111111-1111-4111-8111-111111111103'::uuid, 'recruiter'),
  ('22222222-2222-4222-8222-222222222203'::uuid, '11111111-1111-4111-8111-111111111104'::uuid, 'owner'),
  ('22222222-2222-4222-8222-222222222204'::uuid, '11111111-1111-4111-8111-111111111104'::uuid, 'owner'),
  ('22222222-2222-4222-8222-222222222205'::uuid, '11111111-1111-4111-8111-111111111104'::uuid, 'owner')
ON CONFLICT (company_id, user_id) DO NOTHING;

-- Company Verifications (Approved + Pending for Admin queue)
INSERT INTO public.company_verifications (
  id, company_id, submitted_by, registration_number, tax_id, official_domain, supporting_notes, status, reviewed_by, review_notes, reviewed_at
) VALUES
  (
    '33333333-3333-4333-8333-333333333301'::uuid,
    '22222222-2222-4222-8222-222222222201'::uuid,
    '11111111-1111-4111-8111-111111111103'::uuid,
    'DE-9942108',
    'EIN-84-2910441',
    'novastack.example.com',
    'Delaware C-Corp certificate verified.',
    'approved',
    '11111111-1111-4111-8111-111111111105'::uuid,
    'Domain and incorporation records confirmed.',
    NOW() - INTERVAL '14 days'
  ),
  (
    '33333333-3333-4333-8333-333333333302'::uuid,
    '22222222-2222-4222-8222-222222222203'::uuid,
    '11111111-1111-4111-8111-111111111104'::uuid,
    'TX-5521904',
    'EIN-75-3309182',
    'greengrid.example.com',
    'Texas Franchise Tax registration attached for review.',
    'pending',
    NULL,
    '',
    NULL
  )
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 3. DIVERSE JOB LISTINGS (All Job Types, Work Modes, Exp Levels, Dates)
-- ============================================================================
INSERT INTO public.jobs (
  id, company_id, posted_by, category_id, title, description, responsibilities, qualifications,
  preferred_skills, experience_level, experience_min, experience_max, salary_min, salary_max,
  salary_currency, location, work_mode, job_type, openings, application_deadline, status, created_at
)
SELECT
  v.id, v.company_id, v.posted_by,
  (SELECT id FROM public.job_categories WHERE slug = v.cat_slug LIMIT 1),
  v.title, v.description, v.responsibilities, v.qualifications,
  v.preferred_skills, v.experience_level, v.exp_min, v.exp_max, v.sal_min, v.sal_max,
  'USD', v.location, v.work_mode, v.job_type, v.openings, v.deadline, v.status, v.created_at
FROM (
  VALUES
    (
      '44444444-4444-4444-8444-444444444401'::uuid,
      '22222222-2222-4222-8222-222222222201'::uuid,
      '11111111-1111-4111-8111-111111111103'::uuid,
      'software-engineering',
      'Senior Frontend Engineer (React)',
      'Lead architecture for NovaStack''s real-time telemetry dashboards, design system components, and high-throughput trace explorer.',
      '• Architect reusable React UI modules and responsive layouts\n• Collaborate with product designers on accessibility\n• Optimize bundle performance and Core Web Vitals',
      '• 4+ years building production React applications\n• Strong TypeScript/JavaScript and modern CSS fundamentals',
      ARRAY['GraphQL', 'Docker'],
      'Senior', 4, 8, 145000, 185000,
      'San Francisco, CA', 'Hybrid', 'Full-time', 2, NOW() + INTERVAL '30 days', 'active', NOW() - INTERVAL '6 hours'
    ),
    (
      '44444444-4444-4444-8444-444444444402'::uuid,
      '22222222-2222-4222-8222-222222222202'::uuid,
      '11111111-1111-4111-8111-111111111103'::uuid,
      'software-engineering',
      'Full-Stack TypeScript Engineer',
      'Build secure treasury APIs, reconciliation pipelines, and customer onboarding portals at Apex FinTech.',
      '• Design PostgreSQL schemas and Row Level Security policies\n• Ship end-to-end features with automated tests\n• Partner with risk and compliance teams',
      '• 2+ years with React, Node.js, and PostgreSQL\n• Familiarity with secure API design',
      ARRAY['AWS', 'Docker'],
      'Mid-Level', 2, 5, 120000, 155000,
      'New York, NY', 'Remote', 'Full-time', 3, NOW() + INTERVAL '45 days', 'active', NOW() - INTERVAL '18 hours'
    ),
    (
      '44444444-4444-4444-8444-444444444403'::uuid,
      '22222222-2222-4222-8222-222222222206'::uuid,
      '11111111-1111-4111-8111-111111111103'::uuid,
      'cloud-devops',
      'Site Reliability & Kubernetes Engineer',
      'Scale multi-region Kubernetes clusters, automate Terraform provisioning, and maintain 99.99% uptime SLAs.',
      '• Maintain CI/CD pipelines and infrastructure-as-code\n• Lead incident response and post-mortems\n• Tune observability alerts and autoscaling',
      '• 3+ years with AWS, Docker, and Kubernetes\n• Production Linux and networking experience',
      ARRAY['Python', 'Terraform'],
      'Senior', 3, 7, 150000, 195000,
      'Remote', 'Remote', 'Full-time', 2, NOW() + INTERVAL '40 days', 'active', NOW() - INTERVAL '2 days'
    ),
    (
      '44444444-4444-4444-8444-444444444404'::uuid,
      '22222222-2222-4222-8222-222222222204'::uuid,
      '11111111-1111-4111-8111-111111111104'::uuid,
      'data-analytics',
      'Healthcare Data Analyst',
      'Transform clinical scheduling and patient outcomes data into clear operational dashboards.',
      '• Build SQL models and weekly KPI reports\n• Partner with clinical operations leads to reduce wait times\n• Validate data quality across EHR integrations',
      '• Proficiency in SQL, PostgreSQL, and Python\n• Strong stakeholder communication skills',
      ARRAY['Machine Learning'],
      'Mid-Level', 2, 4, 88000, 115000,
      'Boston, MA', 'Hybrid', 'Full-time', 1, NOW() + INTERVAL '25 days', 'active', NOW() - INTERVAL '3 days'
    ),
    (
      '44444444-4444-4444-8444-444444444405'::uuid,
      '22222222-2222-4222-8222-222222222205'::uuid,
      '11111111-1111-4111-8111-111111111104'::uuid,
      'product-design',
      'UI/UX Product Designer',
      'Craft intuitive SaaS user flows, interactive prototypes, and scalable Figma component libraries for client engagements.',
      '• Conduct user interviews and usability testing\n• Deliver responsive web designs and handoff specs\n• Collaborate closely with frontend engineers',
      '• Portfolio demonstrating B2B or consumer web UX\n• Mastery of Figma and design systems',
      ARRAY['CSS', 'HTML'],
      'Mid-Level', 2, 5, 95000, 125000,
      'Seattle, WA', 'Hybrid', 'Contract', 1, NOW() + INTERVAL '20 days', 'active', NOW() - INTERVAL '4 days'
    ),
    (
      '44444444-4444-4444-8444-444444444406'::uuid,
      '22222222-2222-4222-8222-222222222201'::uuid,
      '11111111-1111-4111-8111-111111111103'::uuid,
      'software-engineering',
      'Software Engineering Intern (Summer)',
      'Join a mentored product engineering squad to ship real user-facing features across React and Node.js.',
      '• Implement scoped product features and unit tests\n• Participate in code reviews and sprint ceremonies\n• Present an end-of-internship demo',
      '• Pursuing CS/Engineering degree or bootcamp graduate\n• Familiarity with JavaScript, Git, and SQL',
      ARRAY['TypeScript'],
      'Entry Level', 0, 1, 45000, 60000,
      'San Francisco, CA', 'On-site', 'Internship', 4, NOW() + INTERVAL '50 days', 'active', NOW() - INTERVAL '5 days'
    ),
    (
      '44444444-4444-4444-8444-444444444407'::uuid,
      '22222222-2222-4222-8222-222222222203'::uuid,
      '11111111-1111-4111-8111-111111111104'::uuid,
      'data-analytics',
      'Machine Learning & Forecasting Engineer',
      'Build solar & battery load forecasting models powering commercial microgrid dispatch.',
      '• Train and evaluate time-series forecasting models\n• Deploy Python inference microservices on AWS\n• Monitor model drift and accuracy metrics',
      '• 3+ years Python and Machine Learning experience\n• Solid SQL and Docker deployment skills',
      ARRAY['Kubernetes'],
      'Senior', 3, 6, 135000, 170000,
      'Austin, TX', 'Hybrid', 'Full-time', 1, NOW() + INTERVAL '35 days', 'active', NOW() - INTERVAL '6 days'
    ),
    (
      '44444444-4444-4444-8444-444444444408'::uuid,
      '22222222-2222-4222-8222-222222222202'::uuid,
      '11111111-1111-4111-8111-111111111103'::uuid,
      'product-design',
      'Technical Product Manager — Payments',
      'Own the roadmap for instant ACH settlement, merchant payouts, and developer webhooks.',
      '• Define PRDs and prioritize engineering backlogs\n• Analyze funnel conversion and API adoption\n• Align legal, banking partners, and GTM teams',
      '• 4+ years in B2B FinTech product management\n• Strong SQL or API literacy',
      ARRAY['Agile'],
      'Lead / Principal', 5, 9, 160000, 205000,
      'New York, NY', 'On-site', 'Full-time', 1, NOW() + INTERVAL '28 days', 'active', NOW() - INTERVAL '9 days'
    ),
    (
      '44444444-4444-4444-8444-444444444409'::uuid,
      '22222222-2222-4222-8222-222222222204'::uuid,
      '11111111-1111-4111-8111-111111111104'::uuid,
      'customer-success',
      'Customer Success Specialist (Part-Time)',
      'Guide clinic administrators through onboarding, training webinars, and ongoing account health.',
      '• Run live onboarding sessions for new clinics\n• Document workflows and track support escalations\n• Maintain 95%+ renewal satisfaction',
      '• 1+ years in SaaS customer success or support\n• Clear written and verbal communication',
      ARRAY['Problem Solving'],
      'Entry Level', 1, 3, 42000, 56000,
      'Remote', 'Remote', 'Part-time', 2, NOW() + INTERVAL '22 days', 'active', NOW() - INTERVAL '11 days'
    ),
    (
      '44444444-4444-4444-8444-444444444410'::uuid,
      '22222222-2222-4222-8222-222222222205'::uuid,
      '11111111-1111-4111-8111-111111111104'::uuid,
      'marketing-growth',
      'Growth & Content Strategist',
      'Partner with our studio leads on case studies, SEO landing pages, and outbound demand campaigns.',
      '• Publish technical and design case studies\n• Run A/B experiments across acquisition pages\n• Track conversion attribution',
      '• Proven B2B content & growth portfolio\n• Strong analytical and copywriting skills',
      ARRAY['Data Analysis'],
      'Mid-Level', 2, 5, 65000, 90000,
      'Remote', 'Remote', 'Freelance', 1, NOW() + INTERVAL '18 days', 'active', NOW() - INTERVAL '14 days'
    ),
    (
      '44444444-4444-4444-8444-444444444411'::uuid,
      '22222222-2222-4222-8222-222222222206'::uuid,
      '11111111-1111-4111-8111-111111111103'::uuid,
      'human-resources',
      'Technical Recruiter — Infrastructure',
      'Partner with engineering VPs to source, assess, and close distributed systems and SRE talent.',
      '• Manage full-cycle technical recruiting pipelines\n• Coach hiring managers on structured rubrics\n• Improve candidate experience and offer acceptance',
      '• 3+ years recruiting cloud/software engineers\n• Experience with structured interviewing',
      ARRAY['Leadership'],
      'Mid-Level', 3, 6, 95000, 128000,
      'Denver, CO', 'Hybrid', 'Full-time', 1, NOW() + INTERVAL '30 days', 'active', NOW() - INTERVAL '18 days'
    ),
    (
      '44444444-4444-4444-8444-444444444412'::uuid,
      '22222222-2222-4222-8222-222222222202'::uuid,
      '11111111-1111-4111-8111-111111111103'::uuid,
      'finance-operations',
      'Strategic Finance & FP&A Manager',
      'Own annual operating plans, unit economics modeling, and executive board reporting.',
      '• Build driver-based SaaS revenue & burn models\n• Partner with department heads on budget variance\n• Lead quarterly forecast updates',
      '• 4+ years in FP&A, investment banking, or corp finance\n• Strong SQL and financial modeling skills',
      ARRAY['Communication'],
      'Senior', 4, 8, 130000, 165000,
      'New York, NY', 'On-site', 'Full-time', 1, NOW() + INTERVAL '25 days', 'active', NOW() - INTERVAL '22 days'
    ),
    (
      '44444444-4444-4444-8444-444444444413'::uuid,
      '22222222-2222-4222-8222-222222222201'::uuid,
      '11111111-1111-4111-8111-111111111103'::uuid,
      'software-engineering',
      'Legacy Platform Migration Engineer (Closed)',
      'Completed hiring initiative for migrating legacy SOAP integrations.',
      '• Migrate legacy endpoints to modern REST APIs',
      '• 3+ years backend engineering',
      ARRAY['Node.js'],
      'Mid-Level', 3, 5, 110000, 140000,
      'San Francisco, CA', 'Remote', 'Full-time', 1, NOW() + INTERVAL '10 days', 'closed', NOW() - INTERVAL '28 days'
    ),
    (
      '44444444-4444-4444-8444-444444444414'::uuid,
      '22222222-2222-4222-8222-222222222203'::uuid,
      '11111111-1111-4111-8111-111111111104'::uuid,
      'cloud-devops',
      'IoT Edge Systems Architect (Expired Deadline)',
      'Architect secure telemetry ingestion from grid edge controllers.',
      '• Define MQTT/TLS edge ingestion protocols',
      '• 5+ years embedded or cloud architecture',
      ARRAY['AWS'],
      'Lead / Principal', 5, 10, 155000, 190000,
      'Austin, TX', 'On-site', 'Full-time', 1, NOW() - INTERVAL '2 days', 'active', NOW() - INTERVAL '27 days'
    )
) AS v(
  id, company_id, posted_by, cat_slug, title, description, responsibilities, qualifications,
  preferred_skills, experience_level, exp_min, exp_max, sal_min, sal_max,
  location, work_mode, job_type, openings, deadline, status, created_at
)
ON CONFLICT (id) DO NOTHING;

-- Map Job Skills
WITH job_skill_map(job_id, skill_name) AS (
  VALUES
    ('44444444-4444-4444-8444-444444444401'::uuid, 'React'),
    ('44444444-4444-4444-8444-444444444401'::uuid, 'TypeScript'),
    ('44444444-4444-4444-8444-444444444401'::uuid, 'CSS'),
    ('44444444-4444-4444-8444-444444444401'::uuid, 'Git'),
    ('44444444-4444-4444-8444-444444444402'::uuid, 'TypeScript'),
    ('44444444-4444-4444-8444-444444444402'::uuid, 'React'),
    ('44444444-4444-4444-8444-444444444402'::uuid, 'Node.js'),
    ('44444444-4444-4444-8444-444444444402'::uuid, 'PostgreSQL'),
    ('44444444-4444-4444-8444-444444444403'::uuid, 'AWS'),
    ('44444444-4444-4444-8444-444444444403'::uuid, 'Docker'),
    ('44444444-4444-4444-8444-444444444403'::uuid, 'Kubernetes'),
    ('44444444-4444-4444-8444-444444444403'::uuid, 'Terraform'),
    ('44444444-4444-4444-8444-444444444404'::uuid, 'SQL'),
    ('44444444-4444-4444-8444-444444444404'::uuid, 'PostgreSQL'),
    ('44444444-4444-4444-8444-444444444404'::uuid, 'Python'),
    ('44444444-4444-4444-8444-444444444404'::uuid, 'Data Analysis'),
    ('44444444-4444-4444-8444-444444444405'::uuid, 'Figma'),
    ('44444444-4444-4444-8444-444444444405'::uuid, 'UI/UX Design'),
    ('44444444-4444-4444-8444-444444444405'::uuid, 'Communication'),
    ('44444444-4444-4444-8444-444444444406'::uuid, 'JavaScript'),
    ('44444444-4444-4444-8444-444444444406'::uuid, 'React'),
    ('44444444-4444-4444-8444-444444444406'::uuid, 'Git'),
    ('44444444-4444-4444-8444-444444444407'::uuid, 'Python'),
    ('44444444-4444-4444-8444-444444444407'::uuid, 'Machine Learning'),
    ('44444444-4444-4444-8444-444444444407'::uuid, 'SQL'),
    ('44444444-4444-4444-8444-444444444407'::uuid, 'AWS'),
    ('44444444-4444-4444-8444-444444444408'::uuid, 'Product Management'),
    ('44444444-4444-4444-8444-444444444408'::uuid, 'SQL'),
    ('44444444-4444-4444-8444-444444444408'::uuid, 'Leadership'),
    ('44444444-4444-4444-8444-444444444409'::uuid, 'Communication'),
    ('44444444-4444-4444-8444-444444444409'::uuid, 'Team Collaboration'),
    ('44444444-4444-4444-8444-444444444410'::uuid, 'Communication'),
    ('44444444-4444-4444-8444-444444444410'::uuid, 'Data Analysis'),
    ('44444444-4444-4444-8444-444444444411'::uuid, 'Communication'),
    ('44444444-4444-4444-8444-444444444411'::uuid, 'Stakeholder Management'),
    ('44444444-4444-4444-8444-444444444412'::uuid, 'SQL'),
    ('44444444-4444-4444-8444-444444444412'::uuid, 'Data Analysis'),
    ('44444444-4444-4444-8444-444444444414'::uuid, 'AWS'),
    ('44444444-4444-4444-8444-444444444414'::uuid, 'Docker')
)
INSERT INTO public.job_skills (job_id, skill_id, is_required)
SELECT jsm.job_id, s.id, TRUE
FROM job_skill_map jsm
JOIN public.skills s ON s.name = jsm.skill_name
ON CONFLICT (job_id, skill_id) DO NOTHING;

-- ============================================================================
-- 4. SEEKER PROFILES DETAILS (Skills, Education, Experience, Projects, Resumes)
-- ============================================================================
WITH seeker_skills_map(user_id, skill_name, skill_type, proficiency) AS (
  VALUES
    ('11111111-1111-4111-8111-111111111101'::uuid, 'React', 'technical', 'Expert'),
    ('11111111-1111-4111-8111-111111111101'::uuid, 'TypeScript', 'technical', 'Advanced'),
    ('11111111-1111-4111-8111-111111111101'::uuid, 'JavaScript', 'technical', 'Expert'),
    ('11111111-1111-4111-8111-111111111101'::uuid, 'Node.js', 'technical', 'Advanced'),
    ('11111111-1111-4111-8111-111111111101'::uuid, 'PostgreSQL', 'technical', 'Intermediate'),
    ('11111111-1111-4111-8111-111111111101'::uuid, 'CSS', 'technical', 'Expert'),
    ('11111111-1111-4111-8111-111111111101'::uuid, 'Git', 'technical', 'Advanced'),
    ('11111111-1111-4111-8111-111111111101'::uuid, 'Communication', 'soft', 'Advanced'),
    ('11111111-1111-4111-8111-111111111102'::uuid, 'Python', 'technical', 'Expert'),
    ('11111111-1111-4111-8111-111111111102'::uuid, 'SQL', 'technical', 'Expert'),
    ('11111111-1111-4111-8111-111111111102'::uuid, 'PostgreSQL', 'technical', 'Advanced'),
    ('11111111-1111-4111-8111-111111111102'::uuid, 'Data Analysis', 'technical', 'Expert'),
    ('11111111-1111-4111-8111-111111111102'::uuid, 'AWS', 'technical', 'Intermediate'),
    ('11111111-1111-4111-8111-111111111102'::uuid, 'Docker', 'technical', 'Intermediate')
)
INSERT INTO public.user_skills (user_id, skill_id, skill_type, proficiency)
SELECT ssm.user_id, s.id, ssm.skill_type, ssm.proficiency
FROM seeker_skills_map ssm
JOIN public.skills s ON s.name = ssm.skill_name
ON CONFLICT (user_id, skill_id) DO NOTHING;

INSERT INTO public.education (id, user_id, institution, degree, field_of_study, start_year, end_year, grade) VALUES
  ('55555555-5555-4555-8555-555555555501'::uuid, '11111111-1111-4111-8111-111111111101'::uuid, 'UC Berkeley', 'B.S.', 'Computer Science', 2017, 2021, '3.8 GPA'),
  ('55555555-5555-4555-8555-555555555502'::uuid, '11111111-1111-4111-8111-111111111102'::uuid, 'UT Austin', 'M.S.', 'Data Science & Analytics', 2019, 2021, '3.9 GPA')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.work_experience (id, user_id, company_name, job_title, location, start_date, end_date, is_current, description) VALUES
  (
    '55555555-5555-4555-8555-555555555601'::uuid,
    '11111111-1111-4111-8111-111111111101'::uuid,
    'BrightPath Commerce',
    'Software Engineer II',
    'San Francisco, CA',
    '2022-03-01',
    NULL,
    TRUE,
    'Built checkout analytics dashboards in React & TypeScript, cutting bundle size by 34% and improving p95 page load by 42%.'
  ),
  (
    '55555555-5555-4555-8555-555555555602'::uuid,
    '11111111-1111-4111-8111-111111111102'::uuid,
    'LoneStar Logistics',
    'Senior Data Analyst',
    'Austin, TX',
    '2021-07-01',
    NULL,
    TRUE,
    'Designed PostgreSQL warehouse marts and Python forecasting jobs saving 18% on regional fleet routing costs.'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.projects (id, user_id, title, description, tech_stack, project_url, repo_url) VALUES
  (
    '55555555-5555-4555-8555-555555555701'::uuid,
    '11111111-1111-4111-8111-111111111101'::uuid,
    'PulseBoard Metrics UI',
    'Open-source accessible dashboard starter built with React, CSS Grid, and WebSocket live updates.',
    ARRAY['React', 'TypeScript', 'CSS'],
    'https://pulseboard.example.dev',
    'https://github.com/maya-patel-demo/pulseboard'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.resumes (id, user_id, title, is_primary, builder_data, readiness_score, extracted_skills) VALUES
  (
    '66666666-6666-4666-8666-666666666601'::uuid,
    '11111111-1111-4111-8111-111111111101'::uuid,
    'Maya Patel — Full-Stack Resume 2026',
    TRUE,
    '{"title":"Maya Patel — Full-Stack Resume 2026","fullName":"Maya Patel","headline":"Full-Stack Software Engineer","summary":"4+ years shipping React, TypeScript, Node.js, and PostgreSQL web platforms.","skills":"React, TypeScript, JavaScript, Node.js, PostgreSQL, CSS, Git"}'::jsonb,
    88,
    ARRAY['React', 'TypeScript', 'JavaScript', 'Node.js', 'PostgreSQL', 'Css', 'Git']
  ),
  (
    '66666666-6666-4666-8666-666666666602'::uuid,
    '11111111-1111-4111-8111-111111111102'::uuid,
    'Liam O''Connor — Data & Cloud CV',
    TRUE,
    '{"title":"Liam OConnor — Data & Cloud CV","fullName":"Liam OConnor","headline":"Data & Cloud Analytics Engineer","summary":"SQL, Python, and AWS analytics specialist.","skills":"Python, SQL, PostgreSQL, Data Analysis, AWS, Docker"}'::jsonb,
    84,
    ARRAY['Python', 'Sql', 'Postgresql', 'Data Analysis', 'Aws', 'Docker']
  )
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 5. SAVED JOBS, APPLICATIONS, STATUS HISTORY, INTERVIEWS & REPORTS
-- ============================================================================
INSERT INTO public.saved_jobs (user_id, job_id) VALUES
  ('11111111-1111-4111-8111-111111111101'::uuid, '44444444-4444-4444-8444-444444444402'::uuid),
  ('11111111-1111-4111-8111-111111111101'::uuid, '44444444-4444-4444-8444-444444444406'::uuid),
  ('11111111-1111-4111-8111-111111111102'::uuid, '44444444-4444-4444-8444-444444444403'::uuid)
ON CONFLICT (user_id, job_id) DO NOTHING;

-- Applications (insert as Applied first so triggers build status history & notifications)
INSERT INTO public.applications (id, job_id, applicant_id, resume_id, cover_letter, status) VALUES
  (
    '77777777-7777-4777-8777-777777777701'::uuid,
    '44444444-4444-4444-8444-444444444401'::uuid,
    '11111111-1111-4111-8111-111111111101'::uuid,
    '66666666-6666-4666-8666-666666666601'::uuid,
    'Excited to bring my React performance optimization and design-system experience to NovaStack Labs.',
    'Applied'
  ),
  (
    '77777777-7777-4777-8777-777777777702'::uuid,
    '44444444-4444-4444-8444-444444444402'::uuid,
    '11111111-1111-4111-8111-111111111101'::uuid,
    '66666666-6666-4666-8666-666666666601'::uuid,
    'Strong background in TypeScript, Node.js, and PostgreSQL RLS design.',
    'Applied'
  ),
  (
    '77777777-7777-4777-8777-777777777703'::uuid,
    '44444444-4444-4444-8444-444444444404'::uuid,
    '11111111-1111-4111-8111-111111111102'::uuid,
    '66666666-6666-4666-8666-666666666602'::uuid,
    'Looking forward to helping PulseHealth scale SQL analytics and operational KPIs.',
    'Applied'
  ),
  (
    '77777777-7777-4777-8777-777777777704'::uuid,
    '44444444-4444-4444-8444-444444444407'::uuid,
    '11111111-1111-4111-8111-111111111102'::uuid,
    '66666666-6666-4666-8666-666666666602'::uuid,
    'Experienced with Python forecasting models and AWS container workflows.',
    'Applied'
  )
ON CONFLICT (job_id, applicant_id) DO NOTHING;

-- Advance statuses to build realistic history steps
UPDATE public.applications SET status = 'Under Review'
WHERE id = '77777777-7777-4777-8777-777777777701'::uuid AND status = 'Applied';

UPDATE public.applications SET status = 'Shortlisted'
WHERE id = '77777777-7777-4777-8777-777777777701'::uuid AND status = 'Under Review';

UPDATE public.applications SET status = 'Under Review'
WHERE id = '77777777-7777-4777-8777-777777777702'::uuid AND status = 'Applied';

UPDATE public.applications SET status = 'Shortlisted'
WHERE id = '77777777-7777-4777-8777-777777777703'::uuid AND status = 'Applied';

-- Schedule Interviews (trigger automatically sets status='Interview Scheduled' & notifies applicant)
INSERT INTO public.interviews (
  id, application_id, scheduled_by, scheduled_at, duration_minutes, interview_type, meeting_link, notes, candidate_response, status
) VALUES
  (
    '88888888-8888-4888-8888-888888888801'::uuid,
    '77777777-7777-4777-8777-777777777701'::uuid,
    '11111111-1111-4111-8111-111111111103'::uuid,
    NOW() + INTERVAL '3 days',
    45,
    'Video',
    'https://meet.google.com/demo-novastack-fe',
    'Technical screen covering React architecture and component accessibility.',
    'pending',
    'scheduled'
  ),
  (
    '88888888-8888-4888-8888-888888888802'::uuid,
    '77777777-7777-4777-8777-777777777703'::uuid,
    '11111111-1111-4111-8111-111111111104'::uuid,
    NOW() + INTERVAL '5 days',
    60,
    'Video',
    'https://meet.google.com/demo-pulsehealth-data',
    'SQL live case study + hiring manager chat.',
    'accepted',
    'scheduled'
  )
ON CONFLICT (id) DO NOTHING;

-- Job Reports & Complaints for Admin moderation testing
INSERT INTO public.job_reports (id, job_id, reporter_id, reason, details, report_type, status) VALUES
  (
    '99999999-9999-4999-8999-999999999901'::uuid,
    '44444444-4444-4444-8444-444444444414'::uuid,
    '11111111-1111-4111-8111-111111111101'::uuid,
    'Expired or duplicate listing',
    'The application deadline on this listing passed two days ago.',
    'job_report',
    'open'
  ),
  (
    '99999999-9999-4999-8999-999999999902'::uuid,
    NULL,
    '11111111-1111-4111-8111-111111111102'::uuid,
    'Profile verification inquiry',
    'Can we add an option to export resume builder templates as PDF directly?',
    'complaint',
    'open'
  )
ON CONFLICT (id) DO NOTHING;

COMMIT;
