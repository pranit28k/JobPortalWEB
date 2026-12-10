export const JOB_TYPES = ['Full-time', 'Part-time', 'Internship', 'Contract', 'Freelance'];

export const WORK_MODES = ['Remote', 'Hybrid', 'On-site'];

export const EXPERIENCE_LEVELS = [
  'Fresher',
  '1-3 Years',
  '3-5 Years',
  '5-8 Years',
  '8+ Years',
];

export const SALARY_FILTER_OPTIONS = [
  { label: 'Any Salary', value: '' },
  { label: '₹3+ LPA', value: '300000' },
  { label: '₹6+ LPA', value: '600000' },
  { label: '₹10+ LPA', value: '1000000' },
  { label: '₹15+ LPA', value: '1500000' },
  { label: '₹20+ LPA', value: '2000000' },
  { label: '₹25+ LPA', value: '2500000' },
  { label: '₹30+ LPA', value: '3000000' },
];

export const APPLICATION_STATUSES = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Rejected',
];

export const STATUS_BADGE_MAP = {
  Applied: 'badge-blue',
  'Under Review': 'badge-warning',
  Shortlisted: 'badge-teal',
  'Interview Scheduled': 'badge-navy',
  Selected: 'badge-success',
  Rejected: 'badge-danger',
  active: 'badge-success',
  closed: 'badge-slate',
  draft: 'badge-warning',
  expired: 'badge-danger',
  approved: 'badge-success',
  pending: 'badge-warning',
  rejected: 'badge-danger',
  unverified: 'badge-slate',
  open: 'badge-danger',
  reviewing: 'badge-warning',
  resolved: 'badge-success',
  dismissed: 'badge-slate',
};

export const POPULAR_CATEGORIES = [
  { name: 'Software Engineering', slug: 'software-engineering', countLabel: 'Frontend, Backend, Full-Stack' },
  { name: 'Product & Design', slug: 'product-design', countLabel: 'UI/UX, Product Strategy' },
  { name: 'Data & Analytics', slug: 'data-analytics', countLabel: 'BI, ML, Data Engineering' },
  { name: 'Cloud & DevOps', slug: 'cloud-devops', countLabel: 'AWS, Kubernetes, SRE' },
  { name: 'Marketing & Growth', slug: 'marketing-growth', countLabel: 'SEO, Performance, Brand' },
  { name: 'Finance & Operations', slug: 'finance-operations', countLabel: 'FP&A, Strategy, Ops' },
  { name: 'Human Resources', slug: 'human-resources', countLabel: 'Talent, People Ops' },
  { name: 'Customer Success', slug: 'customer-success', countLabel: 'Account Mgmt, Support' },
];

export const CAREER_RESOURCES_DATA = [
  {
    id: 'resume-guide',
    category: 'Resume Guides',
    title: 'Crafting an ATS-Ready Technical Resume',
    summary: 'Structure experience with action verbs, measurable impact metrics, and role-aligned skill keywords.',
    bullets: [
      'Lead each bullet with an outcome and quantify impact (e.g., "Reduced API p95 latency by 38%").',
      'Group skills into Languages, Frameworks, Cloud/Infra, and Tools for rapid recruiter scanning.',
      'Keep layout single-column, export to PDF, and tailor your headline to the target role.',
    ],
  },
  {
    id: 'interview-prep',
    category: 'Interview Preparation',
    title: 'Structured Behavioral & Hiring Manager Rounds',
    summary: 'Prepare concise STAR stories covering ownership, ambiguity, conflict resolution, and delivery.',
    bullets: [
      'Situation & Task (20%): Set context in 2 sentences without over-explaining background.',
      'Action (60%): Highlight the specific technical or leadership decisions you personally drove.',
      'Result (20%): Share metrics, customer impact, and what you would improve next time.',
    ],
  },
  {
    id: 'technical-questions',
    category: 'Technical Questions',
    title: 'Core System Design & Frontend/Backend Checklist',
    summary: 'Review practical architecture patterns recruiters evaluate across mid-to-senior interviews.',
    bullets: [
      'Databases: Indexing strategies, ACID transactions, Row Level Security, and query pagination.',
      'Frontend: State management, accessibility semantics, responsive layout, and bundle optimization.',
      'APIs & Security: Auth token lifecycles, rate limiting, input validation, and signed storage URLs.',
    ],
  },
  {
    id: 'aptitude-prep',
    category: 'Aptitude Preparation',
    title: 'Quantitative & Logical Reasoning Warmup',
    summary: 'Sharpen speed and accuracy for online screening assessments and problem-solving rounds.',
    bullets: [
      'Practice percentage change, ratio/proportion, probability, and data interpretation tables.',
      'Solve 15-minute timed logical pattern and SQL/algorithmic dry-run drills daily.',
      'Verify boundary conditions before locking in multiple-choice answers.',
    ],
  },
  {
    id: 'career-advice',
    category: 'Career Advice',
    title: 'Evaluating Offers & Planning Role Progression',
    summary: 'Look beyond base pay to evaluate growth trajectory, mentorship, and role scope.',
    bullets: [
      'Ask hiring managers what success looks like in the first 90 days.',
      'Review company verification status, engineering culture, and total compensation structure.',
      'Maintain an updated portfolio and skill map to spot skill gaps early.',
    ],
  },
];
