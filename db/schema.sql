-- DITRI Digital Campus - PostgreSQL Schema
-- Idempotent initialization and upgrade script (safe to re-run)

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Users & Role-Based Accounts
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'instructor', 'admin', 'sme', 'school_admin')),
  phone TEXT,
  avatar_url TEXT,
  preferred_locale TEXT NOT NULL DEFAULT 'en',
  preferred_theme TEXT NOT NULL DEFAULT 'dark',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('student', 'instructor', 'admin', 'sme', 'school_admin'));
ALTER TABLE users ADD COLUMN IF NOT EXISTS preferred_locale TEXT NOT NULL DEFAULT 'en';
ALTER TABLE users ADD COLUMN IF NOT EXISTS preferred_theme TEXT NOT NULL DEFAULT 'dark';

CREATE INDEX IF NOT EXISTS idx_users_email ON users (LOWER(email));
CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);

-- 2. Password Reset Tokens
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Academic Schools
CREATE TABLE IF NOT EXISTS schools (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  dean TEXT NOT NULL,
  short_desc TEXT NOT NULL,
  detailed_overview TEXT NOT NULL,
  key_pillars JSONB NOT NULL DEFAULT '[]'::jsonb,
  categories JSONB NOT NULL DEFAULT '[]'::jsonb,
  career_paths JSONB NOT NULL DEFAULT '[]'::jsonb,
  labs JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Programs / Courses
CREATE TABLE IF NOT EXISTS programs (
  id TEXT PRIMARY KEY,
  school_id TEXT NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  instructor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT,
  thumbnail_url TEXT DEFAULT '/thumbnails/course-default.jpg',
  level TEXT NOT NULL CHECK (level IN ('Foundational', 'Professional', 'Executive')),
  duration TEXT NOT NULL,
  price_usd INTEGER NOT NULL,
  price_etb INTEGER NOT NULL,
  original_price_usd INTEGER,
  original_price_etb INTEGER,
  badge TEXT,
  mobile_friendly BOOLEAN NOT NULL DEFAULT TRUE,
  mode TEXT NOT NULL CHECK (mode IN ('Hybrid', 'Online Self-Paced', 'Live Laboratory')),
  status TEXT NOT NULL DEFAULT 'Published' CHECK (status IN ('Draft', 'Published', 'Archived')),
  description TEXT NOT NULL,
  prerequisites JSONB NOT NULL DEFAULT '[]'::jsonb,
  target_certifications JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE programs ADD COLUMN IF NOT EXISTS category TEXT;
ALTER TABLE programs ADD COLUMN IF NOT EXISTS thumbnail_url TEXT DEFAULT '/thumbnails/course-default.jpg';
ALTER TABLE programs ADD COLUMN IF NOT EXISTS original_price_usd INTEGER;
ALTER TABLE programs ADD COLUMN IF NOT EXISTS original_price_etb INTEGER;
ALTER TABLE programs ADD COLUMN IF NOT EXISTS badge TEXT;
ALTER TABLE programs ADD COLUMN IF NOT EXISTS mobile_friendly BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE programs ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'Published';
ALTER TABLE programs ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_programs_school_id ON programs (school_id);
CREATE INDEX IF NOT EXISTS idx_programs_instructor_id ON programs (instructor_id);
CREATE INDEX IF NOT EXISTS idx_programs_status ON programs (status);

-- 5. Program Curriculum Modules / Topics
CREATE TABLE IF NOT EXISTS program_modules (
  id TEXT PRIMARY KEY,
  program_id TEXT NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
  module_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  topics JSONB NOT NULL DEFAULT '[]'::jsonb,
  duration_weeks INTEGER NOT NULL DEFAULT 2,
  lab_projects_count INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_program_modules_program_id ON program_modules (program_id);

-- 5b. Lessons under Topics/Modules
CREATE TABLE IF NOT EXISTS lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id TEXT NOT NULL REFERENCES program_modules(id) ON DELETE CASCADE,
  program_id TEXT NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
  lesson_order INTEGER NOT NULL DEFAULT 1,
  title TEXT NOT NULL,
  description TEXT,
  video_url TEXT,
  material_url TEXT,
  duration TEXT NOT NULL DEFAULT '30:00',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lessons_module_id ON lessons (module_id);
CREATE INDEX IF NOT EXISTS idx_lessons_program_id ON lessons (program_id);

-- 5c. Student Lesson Progress & Bookmarks
CREATE TABLE IF NOT EXISTS lesson_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  program_id TEXT NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  bookmarked BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, lesson_id)
);

-- 5d. Student Lesson Comments & Discussions
CREATE TABLE IF NOT EXISTS lesson_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lesson_comments_lesson_id ON lesson_comments (lesson_id);

-- 6. Student Enrollments & LMS Progress
CREATE TABLE IF NOT EXISTS enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  program_id TEXT NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
  situation TEXT NOT NULL DEFAULT 'Active & On Track' CHECK (
    situation IN ('Active & On Track', 'Fast-Tracker', 'Lab In-Progress', 'Needs Attention', 'At-Risk', 'Completed')
  ),
  participation_rate INTEGER NOT NULL DEFAULT 100 CHECK (participation_rate BETWEEN 0 AND 100),
  attendance TEXT NOT NULL DEFAULT '0/24 Sessions',
  current_module TEXT,
  progress_percent INTEGER NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, program_id)
);

CREATE INDEX IF NOT EXISTS idx_enrollments_user_id ON enrollments (user_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_program_id ON enrollments (program_id);

-- 7. Instructor Examinations & Assignments
CREATE TABLE IF NOT EXISTS assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id TEXT NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('Midterm Exam', 'Final Exam', 'Assignment')),
  instructions TEXT NOT NULL,
  max_score INTEGER NOT NULL DEFAULT 100,
  due_date TIMESTAMPTZ,
  questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'Published' CHECK (status IN ('Draft', 'Published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_assessments_program_id ON assessments (program_id);

-- 8. Student Lab & Exam Submissions (Instructor Grading)
CREATE TABLE IF NOT EXISTS submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enrollment_id UUID REFERENCES enrollments(id) ON DELETE CASCADE,
  assessment_id UUID REFERENCES assessments(id) ON DELETE SET NULL,
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  program_id TEXT NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
  assignment_title TEXT NOT NULL,
  repo_url TEXT,
  answer_text TEXT,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Graded')),
  score INTEGER CHECK (score BETWEEN 0 AND 100),
  feedback TEXT,
  graded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  graded_at TIMESTAMPTZ
);

ALTER TABLE submissions ADD COLUMN IF NOT EXISTS assessment_id UUID REFERENCES assessments(id) ON DELETE SET NULL;
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS answer_text TEXT;
ALTER TABLE submissions ALTER COLUMN repo_url DROP NOT NULL;

CREATE INDEX IF NOT EXISTS idx_submissions_program_id ON submissions (program_id);
CREATE INDEX IF NOT EXISTS idx_submissions_student_id ON submissions (student_id);
CREATE INDEX IF NOT EXISTS idx_submissions_status ON submissions (status);
CREATE INDEX IF NOT EXISTS idx_submissions_assessment_id ON submissions (assessment_id);

-- 9. Admissions Applications
CREATE TABLE IF NOT EXISTS admissions_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  target_school_id TEXT REFERENCES schools(id) ON DELETE SET NULL,
  payment_method TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Under Review', 'Accepted', 'Rejected')),
  notes TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admissions_email ON admissions_applications (LOWER(email));

-- 10. Course Registration Cart Items
CREATE TABLE IF NOT EXISTS cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  program_id TEXT NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'In Cart - Awaiting Payment',
  intent_score TEXT NOT NULL DEFAULT 'High' CHECK (intent_score IN ('High', 'Medium', 'Low')),
  added_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, program_id)
);

-- 11. Orders, Payments & Tuition Receipts
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id TEXT UNIQUE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  student_name TEXT,
  student_email TEXT,
  coupon_code TEXT,
  discount_percent INTEGER NOT NULL DEFAULT 0,
  total_usd INTEGER NOT NULL,
  total_etb INTEGER NOT NULL,
  payment_method TEXT NOT NULL,
  payment_reference TEXT,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Completed', 'Failed', 'Refunded')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE orders ADD COLUMN IF NOT EXISTS transaction_id TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS student_name TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS student_email TEXT;

CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  program_id TEXT NOT NULL REFERENCES programs(id) ON DELETE RESTRICT,
  price_usd INTEGER NOT NULL,
  price_etb INTEGER NOT NULL
);

-- 12. Issued Certificates & Public Verification
CREATE TABLE IF NOT EXISTS certificates (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  learner_name TEXT NOT NULL,
  learner_email TEXT,
  program_id TEXT REFERENCES programs(id) ON DELETE SET NULL,
  course_title TEXT NOT NULL,
  school_name TEXT,
  start_date DATE,
  issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
  final_score INTEGER,
  grade TEXT,
  issuer TEXT NOT NULL DEFAULT 'DAC Institute of Technology, Research and Innovation (DITRI)',
  status TEXT NOT NULL DEFAULT 'valid' CHECK (status IN ('valid', 'revoked')),
  verification_status TEXT NOT NULL DEFAULT 'Issued' CHECK (verification_status IN ('Verified on Blockchain', 'Issued')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_certificates_user_id ON certificates (user_id);

-- 13. Contact Inquiries
CREATE TABLE IF NOT EXISTS contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Unread' CHECK (status IN ('Unread', 'Read', 'Replied')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. Platform Activity Audit Logs (Admin Real-Time Monitoring)
CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  actor_name TEXT,
  actor_role TEXT,
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id TEXT,
  details TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON activity_logs (created_at DESC);

-- 15. School of Kids Parental Consent & Guardian Portal Records
CREATE TABLE IF NOT EXISTS parent_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_name TEXT NOT NULL,
  parent_email TEXT NOT NULL,
  parent_phone TEXT NOT NULL,
  student_name TEXT NOT NULL,
  age_group TEXT NOT NULL CHECK (age_group IN ('Ages 6–8', 'Ages 8–10', 'Ages 10–14', 'Ages 15–18')),
  preferred_language TEXT NOT NULL DEFAULT 'English',
  delivery_format TEXT NOT NULL DEFAULT 'Regular In-Person Academy',
  photo_consent BOOLEAN NOT NULL DEFAULT FALSE,
  safeguarding_accepted BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL DEFAULT 'Approved' CHECK (status IN ('Pending', 'Approved', 'Withdrawn')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_parent_consents_email ON parent_consents (LOWER(parent_email));

-- 16. Subject Matter Expert (SME) Curriculum & Quality Reviews
CREATE TABLE IF NOT EXISTS sme_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id TEXT NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
  reviewer_id UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewer_name TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  review_status TEXT NOT NULL DEFAULT 'Approved' CHECK (review_status IN ('Approved', 'Needs Revision', 'Under Review')),
  comments TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sme_reviews_program_id ON sme_reviews (program_id);
