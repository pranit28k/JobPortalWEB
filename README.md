<<<<<<< HEAD
# CareerConnect

Smart Centralized Employment and Recruitment Platform built with **React + Vite**, **Standard (Normal) CSS**, **Lucide React**, and **Supabase** (PostgreSQL, Auth, Storage, Realtime, Edge Functions).

## 1. Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and set your Supabase project credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## 2. Supabase Database & Security Setup

Run the SQL files in order inside the Supabase SQL Editor (or via Supabase CLI `supabase db push`):

1. `supabase/migrations/001_schema.sql` — Creates all 19 tables, constraints, and indexes.
2. `supabase/migrations/002_rls_and_triggers.sql` — Enables RLS on all tables, sets up role/security triggers, notifications, status history triggers, and Realtime publication.
3. `supabase/migrations/003_storage.sql` — Creates `profile-images`, `company-logos`, and private `resumes` storage buckets and RLS policies.
4. `supabase/seed.sql` — Seeds default job categories and skills.
5. `supabase/demo_data.sql` *(optional)* — Seeds 5 demo accounts (`DemoPass123!`), 6 companies, 14 diverse jobs, seeker profiles, applications, interviews, verifications, and reports for full end-to-end testing.

### Creating an Admin Account

Public registration strictly restricts roles to `job_seeker` and `recruiter`. To promote a verified user to `admin`, run in the Supabase SQL Editor:

```sql
UPDATE public.profiles SET role = 'admin' WHERE email = 'admin@yourdomain.com';
```

## 3. Edge Functions (Optional)

Deploy Edge Functions via Supabase CLI:
- `supabase/functions/resume-analyzer` (supports optional `GEMINI_API_KEY` secret; defaults to rule-based scoring)
- `supabase/functions/admin-actions` (privileged server-side admin operations)
=======
# JobPortalWEB
see exam of web development 
>>>>>>> b77ef932e519eeea3759a8ed6a4cd512ccf4a35c
