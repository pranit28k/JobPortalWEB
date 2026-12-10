-- ============================================================================
-- CareerConnect Idempotent Demo Seed (22 Companies, 8 Categories, 36 Skills, 64 Jobs)
-- Run in Supabase Dashboard -> SQL Editor (safe to execute multiple times).
-- ============================================================================

BEGIN;

-- 1. Job Categories (8 core categories)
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

-- 2. Skills (36 technical and soft skills)
INSERT INTO public.skills (name, category) VALUES
  ('JavaScript', 'technical'),
  ('TypeScript', 'technical'),
  ('React', 'technical'),
  ('Next.js', 'technical'),
  ('Node.js', 'technical'),
  ('Java', 'technical'),
  ('Spring Boot', 'technical'),
  ('Python', 'technical'),
  ('Django', 'technical'),
  ('Go', 'technical'),
  ('SQL', 'technical'),
  ('PostgreSQL', 'technical'),
  ('MongoDB', 'technical'),
  ('Redis', 'technical'),
  ('GraphQL', 'technical'),
  ('AWS', 'technical'),
  ('Azure', 'technical'),
  ('Docker', 'technical'),
  ('Kubernetes', 'technical'),
  ('Terraform', 'technical'),
  ('CI/CD', 'technical'),
  ('Linux', 'technical'),
  ('CSS', 'technical'),
  ('Figma', 'technical'),
  ('UI/UX Design', 'technical'),
  ('Product Management', 'technical'),
  ('Data Analysis', 'technical'),
  ('Power BI', 'technical'),
  ('Machine Learning', 'technical'),
  ('SEO', 'technical'),
  ('Financial Modeling', 'technical'),
  ('Git', 'technical'),
  ('Communication', 'soft'),
  ('Leadership', 'soft'),
  ('Problem Solving', 'soft'),
  ('Agile', 'soft')
ON CONFLICT (name) DO NOTHING;

-- 3. Fictional Companies (22 companies across Indian tech hubs & remote)
INSERT INTO public.companies (
  id, name, slug, website, industry, company_size, location, description, is_verified, verification_status
) VALUES
  ('20000000-0000-4000-8000-000000000001'::uuid, 'IndusStack Technologies', 'indusstack-technologies', 'https://indusstack.example.in', 'Enterprise SaaS', '201-1000', 'Bengaluru', 'Developer productivity and workflow automation SaaS built in Bengaluru.', TRUE, 'approved'),
  ('20000000-0000-4000-8000-000000000002'::uuid, 'RupeeFlow Payments', 'rupeeflow-payments', 'https://rupeeflow.example.in', 'FinTech', '201-1000', 'Mumbai', 'UPI merchant infrastructure, automated payouts, and corporate treasury APIs.', TRUE, 'approved'),
  ('20000000-0000-4000-8000-000000000003'::uuid, 'DeccanCloud Systems', 'deccancloud-systems', 'https://deccancloud.example.in', 'Cloud Infrastructure', '51-200', 'Hyderabad', 'Multi-cloud Kubernetes management and edge observability platform.', TRUE, 'approved'),
  ('20000000-0000-4000-8000-000000000004'::uuid, 'Sahyadri Robotics', 'sahyadri-robotics', 'https://sahyadri.example.in', 'Industrial Automation', '51-200', 'Pune', 'Warehouse automation telemetry and computer-vision inspection software.', TRUE, 'approved'),
  ('20000000-0000-4000-8000-000000000005'::uuid, 'Coromandel HealthTech', 'coromandel-healthtech', 'https://coromandelhealth.example.in', 'HealthTech', '201-1000', 'Chennai', 'Digital hospital records, teleconsultation, and diagnostics scheduling.', TRUE, 'approved'),
  ('20000000-0000-4000-8000-000000000006'::uuid, 'Yamuna Retail Labs', 'yamuna-retail-labs', 'https://yamunaretail.example.in', 'E-Commerce', '1000+', 'Noida', 'Omnichannel commerce and last-mile supply chain intelligence.', TRUE, 'approved'),
  ('20000000-0000-4000-8000-000000000007'::uuid, 'Aravalli FinServe', 'aravalli-finserve', 'https://aravallifin.example.in', 'Financial Services', '201-1000', 'Gurugram', 'Digital lending, wealth advisory, and credit underwriting analytics.', TRUE, 'approved'),
  ('20000000-0000-4000-8000-000000000008'::uuid, 'CapitalGrid Media', 'capitalgrid-media', 'https://capitalgrid.example.in', 'MarTech & Media', '51-200', 'Delhi', 'Performance marketing attribution and creator monetization tools.', FALSE, 'pending'),
  ('20000000-0000-4000-8000-000000000009'::uuid, 'Narmada AI Labs', 'narmada-ai-labs', 'https://narmadaai.example.in', 'Artificial Intelligence', '51-200', 'Bengaluru', 'Applied machine learning pipelines for document intelligence and search.', TRUE, 'approved'),
  ('20000000-0000-4000-8000-000000000010'::uuid, 'PixelSutra Design Studio', 'pixelsutra-design-studio', 'https://pixelsutra.example.in', 'Product & Design', '11-50', 'Remote', 'Remote-first product design agency crafting SaaS design systems.', TRUE, 'approved'),
  ('20000000-0000-4000-8000-000000000011'::uuid, 'Vindhya Mobility', 'vindhya-mobility', 'https://vindhyamobility.example.in', 'EV & Mobility', '201-1000', 'Pune', 'Connected EV fleet software, battery diagnostics, and charging networks.', TRUE, 'approved'),
  ('20000000-0000-4000-8000-000000000012'::uuid, 'Kaveri CyberSec', 'kaveri-cybersec', 'https://kaverisec.example.in', 'Cybersecurity', '51-200', 'Bengaluru', 'Cloud posture monitoring and zero-trust identity governance.', TRUE, 'approved'),
  ('20000000-0000-4000-8000-000000000013'::uuid, 'Konkan Logistics Tech', 'konkan-logistics-tech', 'https://konkanlogistics.example.in', 'Logistics & Supply Chain', '201-1000', 'Mumbai', 'Freight visibility, port clearance automation, and route optimization.', TRUE, 'approved'),
  ('20000000-0000-4000-8000-000000000014'::uuid, 'Charminar EdTech', 'charminar-edtech', 'https://charminared.example.in', 'EdTech', '51-200', 'Hyderabad', 'Interactive coding bootcamps and campus placement readiness platform.', FALSE, 'unverified'),
  ('20000000-0000-4000-8000-000000000015'::uuid, 'Marina DataWorks', 'marina-dataworks', 'https://marinadata.example.in', 'Data Engineering', '51-200', 'Chennai', 'Modern lakehouse consulting and real-time BI analytics solutions.', TRUE, 'approved'),
  ('20000000-0000-4000-8000-000000000016'::uuid, 'NCR CloudOps', 'ncr-cloudops', 'https://ncrcloudops.example.in', 'Managed Cloud', '51-200', 'Noida', '24x7 DevOps automation, SRE managed services, and FinOps optimization.', TRUE, 'approved'),
  ('20000000-0000-4000-8000-000000000017'::uuid, 'Millennium Talent Partners', 'millennium-talent-partners', 'https://millenniumtalent.example.in', 'HR Tech', '11-50', 'Gurugram', 'People operations automation and executive hiring intelligence.', TRUE, 'approved'),
  ('20000000-0000-4000-8000-000000000018'::uuid, 'Dilli Commerce Cloud', 'dilli-commerce-cloud', 'https://dillicommerce.example.in', 'Retail SaaS', '51-200', 'Delhi', 'Headless storefront builder and GST billing integrations for SMBs.', TRUE, 'approved'),
  ('20000000-0000-4000-8000-000000000019'::uuid, 'RemoteBridge Global', 'remotebridge-global', 'https://remotebridge.example.in', 'Distributed Work SaaS', '51-200', 'Remote', 'Async collaboration suite and global contractor compliance.', TRUE, 'approved'),
  ('20000000-0000-4000-8000-000000000020'::uuid, 'Ganga GreenEnergy', 'ganga-greenenergy', 'https://gangagreen.example.in', 'CleanTech', '201-1000', 'Pune', 'Solar forecasting software and smart energy asset management.', FALSE, 'pending'),
  ('20000000-0000-4000-8000-000000000021'::uuid, 'Bandra WealthTech', 'bandra-wealthtech', 'https://bandrawealth.example.in', 'WealthTech', '51-200', 'Mumbai', 'Automated mutual fund advisory and portfolio rebalancing.', TRUE, 'approved'),
  ('20000000-0000-4000-8000-000000000022'::uuid, 'Nandi BioSystems', 'nandi-biosystems', 'https://nandibio.example.in', 'BioInformatics', '51-200', 'Hyderabad', 'Genomic data pipelines and clinical trial analytics software.', TRUE, 'approved')
ON CONFLICT (id) DO NOTHING;

-- 4. 64 Realistic Demo Jobs (56 active w/ future deadlines, 4 closed, 4 expired)
WITH job_seed(
  id, comp_num, cat_slug, title, description, responsibilities, qualifications,
  preferred_skills, experience_level, exp_min, exp_max, sal_min, sal_max,
  location, work_mode, job_type, openings, deadline_days, status, posted_hours_ago
) AS (
  VALUES
    -- Software Engineering (12 jobs)
    ('30000000-0000-4000-8000-000000000001'::uuid, 1,  'software-engineering', 'Senior React & TypeScript Engineer', 'Build responsive SaaS workflows and reusable component architectures at IndusStack.', '• Architect scalable React modules\n• Improve Core Web Vitals and accessibility', '• 5+ years frontend engineering\n• Strong TypeScript & CSS', ARRAY['Next.js','GraphQL'], '5-8 Years', 5, 8, 2200000, 3000000, 'Bengaluru', 'Hybrid', 'Full-time', 2, 45, 'active', 4),
    ('30000000-0000-4000-8000-000000000002'::uuid, 2,  'software-engineering', 'Backend Node.js & PostgreSQL Engineer', 'Develop low-latency UPI payment APIs and ledger services.', '• Build idempotent REST & webhook services\n• Optimize PostgreSQL queries', '• 3+ years Node.js and SQL\n• Understanding of distributed transactions', ARRAY['Redis','Docker'], '3-5 Years', 3, 5, 1600000, 2400000, 'Mumbai', 'Hybrid', 'Full-time', 3, 40, 'active', 10),
    ('30000000-0000-4000-8000-000000000003'::uuid, 4,  'software-engineering', 'Full-Stack Software Engineer (React + Python)', 'Ship warehouse robotics control dashboards and Django REST backends.', '• Own end-to-end feature delivery\n• Write automated integration tests', '• 1-3 years full-stack experience\n• Python, React, PostgreSQL', ARRAY['Docker'], '1-3 Years', 1, 3, 800000, 1400000, 'Pune', 'On-site', 'Full-time', 2, 35, 'active', 18),
    ('30000000-0000-4000-8000-000000000004'::uuid, 14, 'software-engineering', 'Junior Frontend Developer (Fresher)', 'Join Charminar EdTech to build interactive student learning portals.', '• Implement UI screens from Figma specs\n• Fix bugs and write unit tests', '• Graduate in CS/IT or equivalent projects\n• Solid HTML, CSS, JavaScript, React', ARRAY['Git'], 'Fresher', 0, 1, 350000, 550000, 'Hyderabad', 'On-site', 'Full-time', 4, 30, 'active', 26),
    ('30000000-0000-4000-8000-000000000005'::uuid, 5,  'software-engineering', 'Java Spring Boot Microservices Engineer', 'Scale clinical scheduling and patient record APIs.', '• Design Spring Boot microservices\n• Maintain API documentation and SLAs', '• 3-5 years Java & Spring Boot\n• PostgreSQL or MongoDB experience', ARRAY['Kubernetes'], '3-5 Years', 3, 5, 1400000, 2100000, 'Chennai', 'Hybrid', 'Full-time', 2, 50, 'active', 36),
    ('30000000-0000-4000-8000-000000000006'::uuid, 6,  'software-engineering', 'Principal Distributed Systems Architect', 'Lead high-throughput order routing architecture across regional fulfillment centers.', '• Define service boundaries and event pipelines\n• Mentor senior engineers', '• 8+ years backend architecture\n• Go, Java, AWS, Kubernetes', ARRAY['Redis'], '8+ Years', 8, 14, 3200000, 4200000, 'Noida', 'Hybrid', 'Full-time', 1, 60, 'active', 48),
    ('30000000-0000-4000-8000-000000000007'::uuid, 19, 'software-engineering', 'Remote Next.js & GraphQL Developer', 'Work async with a distributed team building global team workspaces.', '• Build SSR pages in Next.js\n• Integrate GraphQL APIs', '• 2+ years React/Next.js\n• Strong TypeScript skills', ARRAY['CSS'], '1-3 Years', 1, 3, 1000000, 1600000, 'Remote', 'Remote', 'Full-time', 2, 42, 'active', 60),
    ('30000000-0000-4000-8000-000000000008'::uuid, 11, 'software-engineering', 'Software Engineering Intern — Web Platform', '6-month paid internship contributing to EV charging dashboards.', '• Build UI components in React\n• Participate in daily standups and code reviews', '• Final-year B.Tech/MCA or recent graduate\n• JavaScript & Git fundamentals', ARRAY['TypeScript'], 'Fresher', 0, 1, 200000, 320000, 'Pune', 'On-site', 'Internship', 5, 25, 'active', 72),
    ('30000000-0000-4000-8000-000000000009'::uuid, 12, 'software-engineering', 'Go Security Systems Engineer', 'Build high-concurrency telemetry agents for cloud security posture checks.', '• Write performant Go services\n• Profile memory and network throughput', '• 3-5 years Go or systems programming\n• Linux & AWS familiarity', ARRAY['Docker'], '3-5 Years', 3, 5, 1800000, 2600000, 'Bengaluru', 'Remote', 'Full-time', 2, 38, 'active', 96),
    ('30000000-0000-4000-8000-000000000010'::uuid, 18, 'software-engineering', 'Freelance Full-Stack Storefront Developer', 'Deliver custom GST invoicing plugins and merchant themes.', '• Build custom React storefront blocks\n• Integrate Node.js webhook handlers', '• 2+ years freelance or agency delivery\n• JavaScript, Node.js, SQL', ARRAY['CSS'], '1-3 Years', 1, 3, 600000, 1100000, 'Delhi', 'Remote', 'Freelance', 2, 28, 'active', 120),
    ('30000000-0000-4000-8000-000000000011'::uuid, 21, 'software-engineering', 'Frontend UI Contract Engineer (6 Months)', 'Modernize mutual fund portfolio charts and responsive onboarding flows.', '• Ship accessible React views\n• Collaborate with product designers', '• 3+ years React & CSS\n• Immediate availability preferred', ARRAY['TypeScript'], '3-5 Years', 3, 5, 1200000, 1800000, 'Mumbai', 'Hybrid', 'Contract', 1, 20, 'active', 150),
    ('30000000-0000-4000-8000-000000000012'::uuid, 7,  'software-engineering', 'Part-Time QA & Test Automation Engineer', 'Maintain Playwright/Jest regression suites for credit underwriting portals.', '• Write automated E2E test scripts\n• Triage CI failures', '• 1-3 years QA automation\n• JavaScript & Git', ARRAY['CI/CD'], '1-3 Years', 1, 3, 450000, 700000, 'Gurugram', 'Remote', 'Part-time', 1, 32, 'active', 200),

    -- Product & Design (8 jobs)
    ('30000000-0000-4000-8000-000000000013'::uuid, 10, 'product-design', 'Senior Product Designer (SaaS Systems)', 'Own multi-brand design systems and complex B2B workflows.', '• Lead end-to-end UX discovery\n• Maintain tokenized Figma libraries', '• 5+ years UI/UX design\n• Strong B2B SaaS portfolio', ARRAY['CSS'], '5-8 Years', 5, 8, 1800000, 2600000, 'Remote', 'Remote', 'Full-time', 2, 45, 'active', 8),
    ('30000000-0000-4000-8000-000000000014'::uuid, 2,  'product-design', 'Technical Product Manager — UPI & Payouts', 'Drive merchant checkout conversion and instant settlement roadmap.', '• Write PRDs and prioritize backlogs\n• Analyze funnel telemetry with SQL', '• 3-5 years FinTech PM experience\n• Strong API literacy', ARRAY['Agile'], '3-5 Years', 3, 5, 2000000, 2900000, 'Mumbai', 'Hybrid', 'Full-time', 1, 40, 'active', 20),
    ('30000000-0000-4000-8000-000000000015'::uuid, 1,  'product-design', 'UI/UX Designer (1-3 Years)', 'Design clean observability charts and developer onboarding flows.', '• Produce wireframes and interactive prototypes\n• Run user feedback sessions', '• 1-3 years product design\n• Mastery of Figma', ARRAY['UI/UX Design'], '1-3 Years', 1, 3, 750000, 1200000, 'Bengaluru', 'Hybrid', 'Full-time', 2, 35, 'active', 42),
    ('30000000-0000-4000-8000-000000000016'::uuid, 14, 'product-design', 'UX Research & Design Intern', 'Support usability testing across student mobile & web classrooms.', '• Shadow user interviews\n• Build clickable Figma flows', '• Design degree or portfolio projects\n• Figma basics', ARRAY['Communication'], 'Fresher', 0, 1, 220000, 340000, 'Hyderabad', 'Hybrid', 'Internship', 2, 25, 'active', 80),
    ('30000000-0000-4000-8000-000000000017'::uuid, 13, 'product-design', 'Group Product Manager — Supply Chain', 'Lead 3 product squads optimizing freight & customs workflows.', '• Set quarterly product strategy\n• Partner with enterprise clients', '• 8+ years product leadership\n• B2B logistics or SaaS', ARRAY['Data Analysis'], '8+ Years', 8, 12, 3000000, 3800000, 'Mumbai', 'On-site', 'Full-time', 1, 55, 'active', 110),
    ('30000000-0000-4000-8000-000000000018'::uuid, 10, 'product-design', 'Freelance Brand & Design System Specialist', 'Create responsive web UI kits for early-stage SaaS founders.', '• Deliver production Figma component sets\n• Document spacing and typography rules', '• 2+ years UI systems experience', ARRAY['Figma'], '1-3 Years', 1, 3, 700000, 1200000, 'Remote', 'Remote', 'Freelance', 2, 30, 'active', 140),
    ('30000000-0000-4000-8000-000000000019'::uuid, 5,  'product-design', 'Associate Product Manager — Telehealth', 'Improve patient booking completion and doctor consultation UX.', '• Track funnel drop-offs\n• Coordinate sprint releases with engineering', '• 1-3 years APM or analyst experience\n• Agile & SQL basics', ARRAY['Communication'], '1-3 Years', 1, 3, 900000, 1400000, 'Chennai', 'On-site', 'Full-time', 1, 38, 'active', 240),
    ('30000000-0000-4000-8000-000000000020'::uuid, 19, 'product-design', 'Part-Time Accessibility & UX Consultant', 'Audit SaaS products for WCAG 2.1 AA compliance.', '• Conduct keyboard & screen-reader audits\n• Pair with frontend engineers on fixes', '• 3+ years UX accessibility expertise', ARRAY['CSS'], '3-5 Years', 3, 5, 650000, 950000, 'Remote', 'Remote', 'Part-time', 1, 30, 'active', 320),

    -- Data & Analytics (8 jobs)
    ('30000000-0000-4000-8000-000000000021'::uuid, 9,  'data-analytics', 'Senior Machine Learning Engineer (NLP)', 'Train document extraction and semantic job-matching models.', '• Build PyTorch/Python training pipelines\n• Deploy inference endpoints on AWS', '• 5+ years ML & Python\n• Production NLP experience', ARRAY['Docker'], '5-8 Years', 5, 8, 2400000, 3400000, 'Bengaluru', 'Hybrid', 'Full-time', 2, 45, 'active', 6),
    ('30000000-0000-4000-8000-000000000022'::uuid, 15, 'data-analytics', 'Business Intelligence & Power BI Analyst', 'Design executive revenue, churn, and cohort dashboards.', '• Author complex SQL transformations\n• Build Power BI semantic models', '• 1-3 years BI & SQL\n• Power BI expertise', ARRAY['Python'], '1-3 Years', 1, 3, 650000, 1100000, 'Chennai', 'Hybrid', 'Full-time', 3, 35, 'active', 16),
    ('30000000-0000-4000-8000-000000000023'::uuid, 7,  'data-analytics', 'Credit Risk Data Scientist', 'Develop automated credit scoring models for SMB lending.', '• Perform feature engineering on bureau data\n• Validate model stability', '• 3-5 years Python, SQL, Machine Learning', ARRAY['PostgreSQL'], '3-5 Years', 3, 5, 1600000, 2300000, 'Gurugram', 'On-site', 'Full-time', 2, 42, 'active', 30),
    ('30000000-0000-4000-8000-000000000024'::uuid, 22, 'data-analytics', 'Bioinformatics Data Engineer', 'Build scalable PostgreSQL & Python clinical trial ETL pipelines.', '• Maintain automated data ingestion DAGs\n• Ensure HIPAA/clinical data auditability', '• 3-5 years Python, SQL, PostgreSQL, AWS', ARRAY['Docker'], '3-5 Years', 3, 5, 1500000, 2200000, 'Hyderabad', 'Hybrid', 'Full-time', 1, 40, 'active', 54),
    ('30000000-0000-4000-8000-000000000025'::uuid, 6,  'data-analytics', 'Junior Data Analyst (Fresher)', 'Analyze daily e-commerce fulfillment SLAs and inventory stockouts.', '• Write SQL queries for ops teams\n• Maintain weekly KPI spreadsheets', '• Strong SQL and Excel/Power BI skills\n• B.Tech / B.Sc Statistics or equivalent', ARRAY['Python'], 'Fresher', 0, 1, 320000, 500000, 'Noida', 'On-site', 'Full-time', 4, 30, 'active', 90),
    ('30000000-0000-4000-8000-000000000026'::uuid, 15, 'data-analytics', 'Data Analytics Intern', 'Learn modern SQL warehouse modeling and automated reporting.', '• Assist senior analysts with data cleaning\n• Build sample dashboards', '• SQL & Python fundamentals', ARRAY['Data Analysis'], 'Fresher', 0, 1, 200000, 280000, 'Chennai', 'Remote', 'Internship', 3, 25, 'active', 130),
    ('30000000-0000-4000-8000-000000000027'::uuid, 21, 'data-analytics', 'Head of Data Platform', 'Lead data engineering, analytics, and ML platform strategy.', '• Architect unified lakehouse stack\n• Grow and mentor a 15-person data org', '• 8+ years data platform leadership\n• Python, PostgreSQL, AWS', ARRAY['Leadership'], '8+ Years', 8, 14, 3100000, 4000000, 'Mumbai', 'Hybrid', 'Full-time', 1, 55, 'active', 210),
    ('30000000-0000-4000-8000-000000000028'::uuid, 9,  'data-analytics', 'Contract Data Annotation & Evaluation Lead', 'Design benchmark datasets and LLM evaluation rubrics.', '• Audit labeled training sets\n• Write Python evaluation scripts', '• 2+ years data analysis & Python', ARRAY['SQL'], '1-3 Years', 1, 3, 700000, 1050000, 'Bengaluru', 'Remote', 'Contract', 1, 28, 'active', 360),

    -- Cloud & DevOps (8 jobs)
    ('30000000-0000-4000-8000-000000000029'::uuid, 3,  'cloud-devops', 'Senior Kubernetes & AWS Platform Engineer', 'Automate multi-region EKS clusters and GitOps deployment pipelines.', '• Author Terraform & Helm modules\n• Improve cluster reliability and cost', '• 5-8 years AWS, Kubernetes, Docker, Terraform', ARRAY['Linux'], '5-8 Years', 5, 8, 2200000, 3100000, 'Hyderabad', 'Hybrid', 'Full-time', 2, 45, 'active', 5),
    ('30000000-0000-4000-8000-000000000030'::uuid, 16, 'cloud-devops', 'Site Reliability Engineer (SRE)', 'Maintain 99.99% uptime across enterprise FinTech workloads.', '• Build Prometheus/Grafana alerts\n• Lead automated incident remediation', '• 3-5 years Linux, Docker, CI/CD, AWS', ARRAY['Python'], '3-5 Years', 3, 5, 1400000, 2000000, 'Noida', 'Hybrid', 'Full-time', 3, 35, 'active', 22),
    ('30000000-0000-4000-8000-000000000031'::uuid, 12, 'cloud-devops', 'Cloud Security & DevSecOps Engineer', 'Embed container scanning, IAM least-privilege, and secrets management in CI/CD.', '• Harden AWS & Azure accounts\n• Automate compliance checks', '• 3-5 years DevSecOps, Terraform, Docker', ARRAY['Kubernetes'], '3-5 Years', 3, 5, 1600000, 2400000, 'Bengaluru', 'Remote', 'Full-time', 2, 40, 'active', 44),
    ('30000000-0000-4000-8000-000000000032'::uuid, 16, 'cloud-devops', 'Junior Cloud Support Engineer (Fresher)', 'Monitor cloud infrastructure alerts and assist with deployment tickets.', '• Triage staging environment issues\n• Document runbooks', '• Linux, Git, and AWS basics', ARRAY['Docker'], 'Fresher', 0, 1, 360000, 520000, 'Noida', 'On-site', 'Full-time', 4, 30, 'active', 88),
    ('30000000-0000-4000-8000-000000000033'::uuid, 20, 'cloud-devops', 'Azure IoT Infrastructure Engineer', 'Manage telemetry ingestion infrastructure for solar microgrids.', '• Provision Azure IoT hubs with Terraform\n• Optimize PostgreSQL time-series storage', '• 1-3 years Azure, Docker, Linux', ARRAY['CI/CD'], '1-3 Years', 1, 3, 850000, 1300000, 'Pune', 'Hybrid', 'Full-time', 2, 35, 'active', 135),
    ('30000000-0000-4000-8000-000000000034'::uuid, 3,  'cloud-devops', 'Principal Cloud Architect', 'Lead zero-downtime cloud migrations for regulated enterprise customers.', '• Design multi-VPC landing zones\n• Lead FinOps governance', '• 8+ years AWS/Azure, Kubernetes, Terraform', ARRAY['Leadership'], '8+ Years', 8, 13, 3000000, 3900000, 'Hyderabad', 'Remote', 'Full-time', 1, 50, 'active', 190),
    ('30000000-0000-4000-8000-000000000035'::uuid, 19, 'cloud-devops', 'Contract Terraform & CI/CD Specialist', 'Refactor GitHub Actions workflows and reduce build times by 50%.', '• Migrate legacy scripts to Terraform modules\n• Standardize Docker builds', '• 3+ years Terraform & CI/CD', ARRAY['AWS'], '3-5 Years', 3, 5, 1100000, 1650000, 'Remote', 'Remote', 'Contract', 1, 25, 'active', 270),
    ('30000000-0000-4000-8000-000000000036'::uuid, 4,  'cloud-devops', 'DevOps Intern', 'Assist robotics engineering with Docker build pipelines and Linux testbeds.', '• Maintain internal CI runners\n• Automate test environment provisioning', '• Linux, Git, Docker basics', ARRAY['Python'], 'Fresher', 0, 1, 200000, 300000, 'Pune', 'On-site', 'Internship', 2, 22, 'active', 400),

    -- Marketing & Growth (7 jobs)
    ('30000000-0000-4000-8000-000000000037'::uuid, 8,  'marketing-growth', 'Performance Marketing Manager', 'Scale paid acquisition across Google, LinkedIn, and Meta with strict CAC targets.', '• Manage monthly ad budgets and ROAS\n• Run landing-page A/B tests', '• 3-5 years B2B/B2C performance marketing\n• Analytics & attribution tools', ARRAY['SEO'], '3-5 Years', 3, 5, 1100000, 1600000, 'Delhi', 'Hybrid', 'Full-time', 2, 35, 'active', 12),
    ('30000000-0000-4000-8000-000000000038'::uuid, 1,  'marketing-growth', 'Product Marketing Lead — Developer Tools', 'Craft positioning, launch campaigns, and technical battlecards.', '• Lead feature GTM launches\n• Partner with sales and DevRel', '• 5-8 years SaaS product marketing', ARRAY['Communication'], '5-8 Years', 5, 8, 1900000, 2600000, 'Bengaluru', 'Hybrid', 'Full-time', 1, 45, 'active', 32),
    ('30000000-0000-4000-8000-000000000039'::uuid, 18, 'marketing-growth', 'SEO & Content Growth Specialist', 'Grow organic merchant signups through high-intent guides and comparison pages.', '• Conduct keyword research and technical SEO audits\n• Publish case studies', '• 1-3 years SEO & content marketing', ARRAY['Data Analysis'], '1-3 Years', 1, 3, 500000, 850000, 'Delhi', 'On-site', 'Full-time', 2, 30, 'active', 75),
    ('30000000-0000-4000-8000-000000000040'::uuid, 8,  'marketing-growth', 'Social Media & Growth Intern', 'Create short-form product reels and community engagement campaigns.', '• Schedule social calendars\n• Track weekly engagement metrics', '• Strong writing & visual storytelling skills', ARRAY['Communication'], 'Fresher', 0, 1, 200000, 280000, 'Delhi', 'Hybrid', 'Internship', 3, 25, 'active', 125),
    ('30000000-0000-4000-8000-000000000041'::uuid, 10, 'marketing-growth', 'Freelance B2B Technical Copywriter', 'Write product teardowns, UX whitepapers, and customer stories.', '• Interview product leads\n• Deliver publication-ready drafts', '• 2+ years B2B SaaS writing portfolio', ARRAY['SEO'], '1-3 Years', 1, 3, 450000, 800000, 'Remote', 'Remote', 'Freelance', 2, 30, 'active', 180),
    ('30000000-0000-4000-8000-000000000042'::uuid, 6,  'marketing-growth', 'CRM & Lifecycle Marketing Manager', 'Automate retention journeys, email drips, and reactivation cohorts.', '• Design multi-channel lifecycle flows\n• Measure retention lift with SQL/BI', '• 3-5 years CRM & growth analytics', ARRAY['SQL'], '3-5 Years', 3, 5, 1200000, 1750000, 'Noida', 'Hybrid', 'Full-time', 1, 40, 'active', 290),
    ('30000000-0000-4000-8000-000000000043'::uuid, 14, 'marketing-growth', 'Part-Time Campus Ambassador & Growth Coordinator', 'Coordinate university hackathons and webinar signups.', '• Partner with student tech clubs\n• Report weekly funnel conversions', '• Fresher or 1 year community outreach', ARRAY['Communication'], 'Fresher', 0, 1, 240000, 360000, 'Hyderabad', 'Remote', 'Part-time', 3, 28, 'active', 430),

    -- Finance & Operations (7 jobs)
    ('30000000-0000-4000-8000-000000000044'::uuid, 7,  'finance-operations', 'Senior FP&A & Financial Modeling Manager', 'Own annual operating plans, cohort unit economics, and investor reporting.', '• Build 3-statement SaaS & lending models\n• Lead monthly variance reviews', '• 5-8 years FP&A or investment banking\n• Advanced Financial Modeling & SQL', ARRAY['Power BI'], '5-8 Years', 5, 8, 2000000, 2800000, 'Gurugram', 'On-site', 'Full-time', 1, 45, 'active', 14),
    ('30000000-0000-4000-8000-000000000045'::uuid, 2,  'finance-operations', 'Payments Reconciliation & Treasury Analyst', 'Automate daily nodal account settlements and GST reporting.', '• Reconcile payment gateway ledgers\n• Flag settlement anomalies with SQL', '• 1-3 years FinTech ops or accounting\n• SQL & Excel proficiency', ARRAY['Data Analysis'], '1-3 Years', 1, 3, 600000, 950000, 'Mumbai', 'On-site', 'Full-time', 2, 35, 'active', 50),
    ('30000000-0000-4000-8000-000000000046'::uuid, 13, 'finance-operations', 'Supply Chain Operations Lead', 'Optimize port-to-warehouse turnaround SLAs across Western India.', '• Manage 3PL carrier performance\n• Build ops dashboards', '• 3-5 years logistics or e-commerce ops', ARRAY['Problem Solving'], '3-5 Years', 3, 5, 1100000, 1600000, 'Mumbai', 'On-site', 'Full-time', 2, 40, 'active', 100),
    ('30000000-0000-4000-8000-000000000047'::uuid, 21, 'finance-operations', 'Finance Operations Intern', 'Support MIS reporting, vendor payouts, and audit documentation.', '• Assist month-end close\n• Verify invoice compliance', '• B.Com / MBA Finance student or fresher', ARRAY['Financial Modeling'], 'Fresher', 0, 1, 200000, 300000, 'Mumbai', 'Hybrid', 'Internship', 2, 25, 'active', 165),
    ('30000000-0000-4000-8000-000000000048'::uuid, 6,  'finance-operations', 'Director of Marketplace Operations', 'Lead city operations across North India fulfillment hubs.', '• Drive cost-per-order reductions\n• Lead 80+ operations specialists', '• 8+ years marketplace operations leadership', ARRAY['Leadership'], '8+ Years', 8, 15, 2800000, 3600000, 'Noida', 'On-site', 'Full-time', 1, 50, 'active', 260),
    ('30000000-0000-4000-8000-000000000049'::uuid, 19, 'finance-operations', 'Contract Global Payroll & Compliance Specialist', 'Verify contractor invoices and cross-border tax documentation.', '• Audit monthly contractor payouts\n• Maintain compliance trackers', '• 3+ years global payroll or finance ops', ARRAY['Communication'], '3-5 Years', 3, 5, 900000, 1350000, 'Remote', 'Remote', 'Contract', 1, 30, 'active', 340),
    ('30000000-0000-4000-8000-000000000050'::uuid, 11, 'finance-operations', 'Junior Procurement & Inventory Analyst', 'Track EV component supplier lead times and purchase orders.', '• Coordinate vendor quotes\n• Maintain ERP stock levels', '• 0-2 years operations or supply chain', ARRAY['Data Analysis'], 'Fresher', 0, 1, 380000, 560000, 'Pune', 'On-site', 'Full-time', 2, 32, 'active', 480),

    -- Human Resources (7 jobs)
    ('30000000-0000-4000-8000-000000000051'::uuid, 17, 'human-resources', 'Senior Technical Recruiter (Engineering)', 'Partner with engineering VPs to hire backend, frontend, and ML talent.', '• Manage full-cycle tech hiring\n• Calibrate structured interview rubrics', '• 5-8 years technical recruiting experience', ARRAY['Communication'], '5-8 Years', 5, 8, 1400000, 2000000, 'Gurugram', 'Hybrid', 'Full-time', 2, 40, 'active', 15),
    ('30000000-0000-4000-8000-000000000052'::uuid, 1,  'human-resources', 'People Operations & HRBP', 'Drive employee engagement, onboarding, and performance cycles.', '• Lead quarterly review cycles\n• Coach people managers', '• 3-5 years HRBP in SaaS/tech', ARRAY['Leadership'], '3-5 Years', 3, 5, 1000000, 1500000, 'Bengaluru', 'Hybrid', 'Full-time', 1, 38, 'active', 64),
    ('30000000-0000-4000-8000-000000000053'::uuid, 17, 'human-resources', 'Talent Acquisition Coordinator (Fresher)', 'Schedule candidate interviews and maintain ATS pipelines.', '• Coordinate multi-panel interviews\n• Deliver prompt candidate updates', '• Strong organization & communication skills', ARRAY['Agile'], 'Fresher', 0, 1, 300000, 480000, 'Gurugram', 'On-site', 'Full-time', 3, 30, 'active', 115),
    ('30000000-0000-4000-8000-000000000054'::uuid, 5,  'human-resources', 'HR & Campus Hiring Intern', 'Support engineering campus drives across Chennai and Tamil Nadu.', '• Screen intern applications\n• Assist onboarding orientation', '• MBA HR student or recent graduate', ARRAY['Communication'], 'Fresher', 0, 1, 200000, 260000, 'Chennai', 'On-site', 'Internship', 2, 22, 'active', 195),
    ('30000000-0000-4000-8000-000000000055'::uuid, 19, 'human-resources', 'Freelance Leadership Recruiter', 'Close Director and VP Engineering searches on a milestone retainer.', '• Source passive executive talent\n• Deliver weekly pipeline scorecards', '• 5+ years executive tech search', ARRAY['Leadership'], '5-8 Years', 5, 8, 1500000, 2400000, 'Remote', 'Remote', 'Freelance', 1, 35, 'active', 310),
    ('30000000-0000-4000-8000-000000000056'::uuid, 12, 'human-resources', 'Part-Time L&D and Onboarding Specialist', 'Facilitate bi-weekly new-hire engineering bootcamps.', '• Curate onboarding playbooks\n• Collect 30-60-90 day feedback', '• 1-3 years L&D or HR ops', ARRAY['Communication'], '1-3 Years', 1, 3, 450000, 680000, 'Bengaluru', 'Remote', 'Part-time', 1, 28, 'active', 450),

    -- Customer Success (Additional active + closed/expired test cases = 8 jobs)
    ('30000000-0000-4000-8000-000000000057'::uuid, 1,  'customer-success', 'Enterprise Customer Success Manager', 'Own renewals, QBRs, and expansion for strategic SaaS accounts.', '• Lead executive quarterly business reviews\n• Maintain 98% net dollar retention', '• 3-5 years B2B SaaS CSM experience', ARRAY['Communication'], '3-5 Years', 3, 5, 1300000, 1900000, 'Bengaluru', 'Hybrid', 'Full-time', 2, 42, 'active', 9),
    ('30000000-0000-4000-8000-000000000058'::uuid, 5,  'customer-success', 'Clinical Onboarding Specialist', 'Guide hospital teams through EHR go-live and staff training.', '• Conduct live product workshops\n• Resolve onboarding tickets', '• 1-3 years SaaS onboarding or support', ARRAY['Problem Solving'], '1-3 Years', 1, 3, 500000, 820000, 'Chennai', 'Hybrid', 'Full-time', 3, 32, 'active', 46),
    ('30000000-0000-4000-8000-000000000059'::uuid, 18, 'customer-success', 'Technical Support Engineer (SaaS)', 'Troubleshoot API webhooks, DNS setup, and merchant billing questions.', '• Debug REST API logs\n• Escalate reproducible bugs to engineering', '• 1-3 years technical support\n• SQL & API basics', ARRAY['SQL'], '1-3 Years', 1, 3, 550000, 900000, 'Delhi', 'On-site', 'Full-time', 2, 30, 'active', 105),
    ('30000000-0000-4000-8000-000000000060'::uuid, 19, 'customer-success', 'Part-Time Remote Customer Support Associate', 'Provide responsive chat & email support across APAC timezones.', '• Resolve tier-1 workspace queries\n• Update help-center articles', '• Fresher or 1 year SaaS support', ARRAY['Communication'], 'Fresher', 0, 1, 260000, 400000, 'Remote', 'Remote', 'Part-time', 3, 28, 'active', 220),

    -- Closed & Expired Jobs (to verify application rules & status filtering)
    ('30000000-0000-4000-8000-000000000061'::uuid, 2,  'software-engineering', 'iOS Swift Engineer (Closed)', 'Position filled for mobile UPI SDK team.', '• Maintain iOS payment SDK', '• 3+ years Swift', ARRAY['Git'], '3-5 Years', 3, 5, 1600000, 2200000, 'Mumbai', 'Hybrid', 'Full-time', 1, 15, 'closed', 500),
    ('30000000-0000-4000-8000-000000000062'::uuid, 4,  'cloud-devops', 'Embedded Linux Build Engineer (Closed)', 'Hiring completed for robotics OS image team.', '• Maintain Yocto builds', '• 3+ years Linux', ARRAY['Docker'], '3-5 Years', 3, 5, 1400000, 1900000, 'Pune', 'On-site', 'Full-time', 1, 10, 'closed', 520),
    ('30000000-0000-4000-8000-000000000063'::uuid, 20, 'data-analytics', 'Solar Grid Forecasting Intern (Past Deadline)', 'Application window closed for winter cohort.', '• Build Python time-series scripts', '• Python & SQL', ARRAY['Data Analysis'], 'Fresher', 0, 1, 210000, 280000, 'Pune', 'Hybrid', 'Internship', 2, -3, 'expired', 540),
    ('30000000-0000-4000-8000-000000000064'::uuid, 8,  'marketing-growth', 'Brand Partnerships Lead (Past Deadline)', 'Campaign cycle concluded.', '• Lead agency partnerships', '• 5+ years brand marketing', ARRAY['Leadership'], '5-8 Years', 5, 8, 1700000, 2300000, 'Delhi', 'On-site', 'Full-time', 1, -5, 'expired', 560)
) AS js(
  id, comp_num, cat_slug, title, description, responsibilities, qualifications,
  preferred_skills, experience_level, exp_min, exp_max, sal_min, sal_max,
  location, work_mode, job_type, openings, deadline_days, status, posted_hours_ago
)
INSERT INTO public.jobs (
  id, company_id, category_id, title, description, responsibilities, qualifications,
  preferred_skills, experience_level, experience_min, experience_max,
  salary_min, salary_max, salary_currency, location, work_mode, job_type,
  openings, application_deadline, status, created_at
)
SELECT
  js.id,
  ('20000000-0000-4000-8000-' || lpad(js.comp_num::text, 12, '0'))::uuid,
  (SELECT id FROM public.job_categories WHERE slug = js.cat_slug LIMIT 1),
  js.title,
  js.description,
  js.responsibilities,
  js.qualifications,
  js.preferred_skills,
  js.experience_level,
  js.exp_min,
  js.exp_max,
  js.sal_min,
  js.sal_max,
  'INR',
  js.location,
  js.work_mode,
  js.job_type,
  js.openings,
  NOW() + (js.deadline_days || ' days')::interval,
  js.status,
  NOW() - (js.posted_hours_ago || ' hours')::interval
FROM job_seed js
ON CONFLICT (id) DO NOTHING;

-- 5. Job Skills Mapping (3-4 required skills per job across all 64 jobs)
WITH skill_assignments(job_num, skill_name) AS (
  VALUES
    (1,'React'),(1,'TypeScript'),(1,'CSS'),(1,'Git'),
    (2,'Node.js'),(2,'PostgreSQL'),(2,'SQL'),(2,'Redis'),
    (3,'Python'),(3,'Django'),(3,'React'),(3,'PostgreSQL'),
    (4,'JavaScript'),(4,'React'),(4,'CSS'),(4,'Git'),
    (5,'Java'),(5,'Spring Boot'),(5,'PostgreSQL'),(5,'Docker'),
    (6,'Go'),(6,'Java'),(6,'AWS'),(6,'Kubernetes'),
    (7,'Next.js'),(7,'React'),(7,'TypeScript'),(7,'GraphQL'),
    (8,'JavaScript'),(8,'React'),(8,'CSS'),(8,'Git'),
    (9,'Go'),(9,'Linux'),(9,'AWS'),(9,'Docker'),
    (10,'JavaScript'),(10,'Node.js'),(10,'React'),(10,'SQL'),
    (11,'React'),(11,'TypeScript'),(11,'CSS'),(11,'Git'),
    (12,'JavaScript'),(12,'Git'),(12,'CI/CD'),(12,'Agile'),
    (13,'Figma'),(13,'UI/UX Design'),(13,'Product Management'),(13,'Communication'),
    (14,'Product Management'),(14,'SQL'),(14,'Agile'),(14,'Leadership'),
    (15,'Figma'),(15,'UI/UX Design'),(15,'CSS'),(15,'Communication'),
    (16,'Figma'),(16,'UI/UX Design'),(16,'Communication'),
    (17,'Product Management'),(17,'Leadership'),(17,'Data Analysis'),(17,'Agile'),
    (18,'Figma'),(18,'UI/UX Design'),(18,'CSS'),
    (19,'Product Management'),(19,'SQL'),(19,'Agile'),(19,'Communication'),
    (20,'UI/UX Design'),(20,'CSS'),(20,'Communication'),
    (21,'Python'),(21,'Machine Learning'),(21,'AWS'),(21,'Docker'),
    (22,'SQL'),(22,'Power BI'),(22,'Data Analysis'),(22,'PostgreSQL'),
    (23,'Python'),(23,'SQL'),(23,'Machine Learning'),(23,'Data Analysis'),
    (24,'Python'),(24,'PostgreSQL'),(24,'SQL'),(24,'AWS'),
    (25,'SQL'),(25,'Data Analysis'),(25,'Power BI'),
    (26,'SQL'),(26,'Python'),(26,'Data Analysis'),
    (27,'Python'),(27,'PostgreSQL'),(27,'AWS'),(27,'Leadership'),
    (28,'Python'),(28,'Data Analysis'),(28,'SQL'),
    (29,'AWS'),(29,'Kubernetes'),(29,'Docker'),(29,'Terraform'),
    (30,'Linux'),(30,'Docker'),(30,'AWS'),(30,'CI/CD'),
    (31,'AWS'),(31,'Azure'),(31,'Terraform'),(31,'Docker'),
    (32,'Linux'),(32,'AWS'),(32,'Git'),(32,'Problem Solving'),
    (33,'Azure'),(33,'Docker'),(33,'Linux'),(33,'PostgreSQL'),
    (34,'AWS'),(34,'Kubernetes'),(34,'Terraform'),(34,'Leadership'),
    (35,'Terraform'),(35,'CI/CD'),(35,'Docker'),(35,'AWS'),
    (36,'Linux'),(36,'Docker'),(36,'Git'),(36,'CI/CD'),
    (37,'SEO'),(37,'Data Analysis'),(37,'Communication'),
    (38,'Product Management'),(38,'Communication'),(38,'Leadership'),
    (39,'SEO'),(39,'Data Analysis'),(39,'Communication'),
    (40,'SEO'),(40,'Communication'),(40,'Problem Solving'),
    (41,'SEO'),(41,'Communication'),
    (42,'Data Analysis'),(42,'SQL'),(42,'Communication'),
    (43,'Communication'),(43,'Problem Solving'),
    (44,'Financial Modeling'),(44,'SQL'),(44,'Data Analysis'),(44,'Leadership'),
    (45,'Financial Modeling'),(45,'SQL'),(45,'Data Analysis'),
    (46,'Data Analysis'),(46,'Leadership'),(46,'Problem Solving'),
    (47,'Financial Modeling'),(47,'Communication'),
    (48,'Leadership'),(48,'Data Analysis'),(48,'Problem Solving'),
    (49,'Financial Modeling'),(49,'Communication'),(49,'Problem Solving'),
    (50,'Data Analysis'),(50,'SQL'),(50,'Communication'),
    (51,'Communication'),(51,'Leadership'),(51,'Agile'),
    (52,'Communication'),(52,'Leadership'),(52,'Problem Solving'),
    (53,'Communication'),(53,'Agile'),
    (54,'Communication'),(54,'Problem Solving'),
    (55,'Leadership'),(55,'Communication'),
    (56,'Communication'),(56,'Agile'),
    (57,'Communication'),(57,'Leadership'),(57,'Problem Solving'),
    (58,'Communication'),(58,'Problem Solving'),(58,'Agile'),
    (59,'SQL'),(59,'Problem Solving'),(59,'Communication'),
    (60,'Communication'),(60,'Problem Solving'),
    (61,'Git'),(61,'Agile'),
    (62,'Linux'),(62,'Docker'),
    (63,'Python'),(63,'Data Analysis'),
    (64,'Communication'),(64,'Leadership')
)
INSERT INTO public.job_skills (job_id, skill_id, is_required)
SELECT
  ('30000000-0000-4000-8000-' || lpad(sa.job_num::text, 12, '0'))::uuid,
  s.id,
  TRUE
FROM skill_assignments sa
JOIN public.skills s ON s.name = sa.skill_name
ON CONFLICT (job_id, skill_id) DO NOTHING;

COMMIT;
