-- ─────────────────────────────────────────────────────────────────────────────
-- MyTuudle Database Schema
-- Run this in your Supabase SQL editor (once, top-to-bottom)
-- ─────────────────────────────────────────────────────────────────────────────

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─────────────────────────────────────────────────────────────────────────────
-- 1. users
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name        TEXT        NOT NULL,
  last_name         TEXT        NOT NULL,
  username          TEXT        UNIQUE NOT NULL,
  email             TEXT        UNIQUE NOT NULL,
  password_hash     TEXT        NOT NULL,
  register_number   TEXT        UNIQUE NOT NULL,
  college           TEXT        NOT NULL DEFAULT 'PSG College of Technology',
  department        TEXT        NOT NULL,
  year              INTEGER     CHECK (year BETWEEN 1 AND 4),
  section           TEXT,
  bio               TEXT,
  pfp_link          TEXT,
  role              TEXT        DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  status            TEXT        DEFAULT 'active'  CHECK (status IN ('active', 'inactive', 'banned')),
  email_verified    BOOLEAN     DEFAULT false,
  streak            INTEGER     DEFAULT 0,
  longest_streak    INTEGER     DEFAULT 0,
  xp                INTEGER     DEFAULT 0,
  problems_solved   INTEGER     DEFAULT 0,
  total_submissions INTEGER     DEFAULT 0,
  acceptance_rate   DECIMAL(5,2) DEFAULT 0,
  rating            INTEGER     DEFAULT 1200,
  last_active_date  DATE,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 2. admin_users (completely separate from users table)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS admin_users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name          TEXT NOT NULL,
  role          TEXT DEFAULT 'admin',
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 3. topics
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS topics (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 4. problems
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS problems (
  id                      UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  title                   TEXT        NOT NULL,
  difficulty              TEXT        CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  statement               TEXT        NOT NULL,
  input_format            TEXT,
  output_format           TEXT,
  constraints             JSONB       DEFAULT '[]',
  sample_cases            JSONB       DEFAULT '[]',
  hints                   JSONB       DEFAULT '[]',
  editorial               TEXT,
  starter_code            TEXT,       -- Java only
  time_limit              INTEGER     DEFAULT 2,    -- seconds
  memory_limit            INTEGER     DEFAULT 256,  -- MB
  max_output_size         INTEGER     DEFAULT 64,   -- KB
  ignore_trailing_spaces  BOOLEAN     DEFAULT true,
  ignore_empty_lines      BOOLEAN     DEFAULT false,
  case_sensitive          BOOLEAN     DEFAULT true,
  visibility              TEXT        DEFAULT 'draft' CHECK (visibility IN ('draft', 'published', 'archived')),
  estimated_time          INTEGER,    -- minutes
  tags                    JSONB       DEFAULT '[]',
  created_by              UUID        REFERENCES admin_users(id) ON DELETE SET NULL,
  total_submissions       INTEGER     DEFAULT 0,
  total_accepted          INTEGER     DEFAULT 0,
  acceptance_rate         DECIMAL(5,2) DEFAULT 0,
  created_at              TIMESTAMPTZ DEFAULT NOW(),
  updated_at              TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 5. problem_topics (junction)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS problem_topics (
  problem_id UUID REFERENCES problems(id) ON DELETE CASCADE,
  topic_id   UUID REFERENCES topics(id)   ON DELETE CASCADE,
  PRIMARY KEY (problem_id, topic_id)
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 6. test_cases (hidden + sample)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS test_cases (
  id              UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  problem_id      UUID    REFERENCES problems(id) ON DELETE CASCADE,
  input           TEXT    NOT NULL,
  expected_output TEXT    NOT NULL,
  weight          INTEGER DEFAULT 10,
  case_type       TEXT    DEFAULT 'Normal' CHECK (case_type IN ('Normal', 'Edge', 'Boundary', 'Stress')),
  is_sample       BOOLEAN DEFAULT false,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 7. study_materials
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS study_materials (
  id                UUID  PRIMARY KEY DEFAULT gen_random_uuid(),
  title             TEXT  NOT NULL,
  difficulty        TEXT  CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
  description       TEXT,
  code_example      TEXT,             -- Java code
  key_takeaways     JSONB DEFAULT '[]',
  common_mistakes   JSONB DEFAULT '[]',
  important_notes   TEXT,
  reference_links   JSONB DEFAULT '[]',
  read_time         INTEGER,          -- minutes
  status            TEXT  DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  scheduled_date    DATE,
  created_by        UUID  REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 8. user_study_links (user's custom saved reference links per material)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_study_links (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID REFERENCES users(id) ON DELETE CASCADE,
  study_material_id UUID REFERENCES study_materials(id) ON DELETE CASCADE,
  label             TEXT NOT NULL,
  url               TEXT NOT NULL,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 9. daily_assignments (one concept per day)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS daily_assignments (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assigned_date     DATE UNIQUE NOT NULL,
  study_material_id UUID REFERENCES study_materials(id) ON DELETE SET NULL,
  created_by        UUID REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 10. daily_challenges (multiple problems per day)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS daily_challenges (
  id            UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  assigned_date DATE    NOT NULL,
  problem_id    UUID    REFERENCES problems(id) ON DELETE CASCADE,
  order_index   INTEGER DEFAULT 0,
  created_by    UUID    REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(assigned_date, problem_id)
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 11. submissions
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS submissions (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID REFERENCES users(id)    ON DELETE CASCADE,
  problem_id   UUID REFERENCES problems(id) ON DELETE CASCADE,
  code         TEXT NOT NULL,
  language     TEXT DEFAULT 'Java',
  verdict      TEXT CHECK (verdict IN (
    'Accepted', 'Wrong Answer', 'Compilation Error',
    'Runtime Error', 'Time Limit Exceeded', 'Memory Limit Exceeded', 'Pending'
  )),
  runtime_ms   INTEGER,
  memory_kb    INTEGER,
  test_results JSONB   DEFAULT '[]',
  is_run       BOOLEAN DEFAULT false,  -- true = run only (not submitted)
  submitted_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 12. user_problem_status
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_problem_status (
  user_id           UUID REFERENCES users(id)    ON DELETE CASCADE,
  problem_id        UUID REFERENCES problems(id) ON DELETE CASCADE,
  status            TEXT DEFAULT 'not_started' CHECK (status IN ('not_started', 'attempted', 'accepted')),
  attempts          INTEGER DEFAULT 0,
  best_runtime_ms   INTEGER,
  best_memory_kb    INTEGER,
  first_accepted_at TIMESTAMPTZ,
  last_attempted_at TIMESTAMPTZ,
  PRIMARY KEY (user_id, problem_id)
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 13. activity_logs
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS activity_logs (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID REFERENCES users(id) ON DELETE CASCADE,
  action     TEXT NOT NULL,
  metadata   JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 14. refresh_tokens
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID,
  admin_id   UUID,
  token_hash TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  is_revoked BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 15. password_reset_tokens
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used       BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- Indexes
-- ─────────────────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_submissions_user       ON submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_submissions_problem    ON submissions(problem_id);
CREATE INDEX IF NOT EXISTS idx_submissions_verdict    ON submissions(verdict);
CREATE INDEX IF NOT EXISTS idx_daily_challenges_date  ON daily_challenges(assigned_date);
CREATE INDEX IF NOT EXISTS idx_daily_assignments_date ON daily_assignments(assigned_date);
CREATE INDEX IF NOT EXISTS idx_study_materials_date   ON study_materials(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_study_materials_status ON study_materials(status);
CREATE INDEX IF NOT EXISTS idx_problems_visibility    ON problems(visibility);
CREATE INDEX IF NOT EXISTS idx_activity_logs_user     ON activity_logs(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_users_email            ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_username         ON users(username);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_hash    ON refresh_tokens(token_hash);

-- ─────────────────────────────────────────────────────────────────────────────
-- Seed Topics
-- ─────────────────────────────────────────────────────────────────────────────
INSERT INTO topics (name) VALUES
  ('Arrays'), ('Strings'), ('Hashing'), ('Sorting'), ('Binary Search'),
  ('Linked List'), ('Stack'), ('Queue'), ('Trees'), ('BST'), ('Heap'),
  ('Graph'), ('Dynamic Programming'), ('Greedy'), ('Backtracking'),
  ('Bit Manipulation'), ('Recursion'), ('Sliding Window'),
  ('Two Pointers'), ('Divide & Conquer')
ON CONFLICT (name) DO NOTHING;

-- ─────────────────────────────────────────────────────────────────────────────
-- updated_at trigger function
-- ─────────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER problems_updated_at
  BEFORE UPDATE ON problems
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER study_materials_updated_at
  BEFORE UPDATE ON study_materials
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ─────────────────────────────────────────────────────────────────────────────
-- Phase 12 — LeetCode-style code execution & Auto-save schema changes
-- ─────────────────────────────────────────────────────────────────────────────

-- Create drafts table
CREATE TABLE IF NOT EXISTS user_problem_drafts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  problem_id UUID REFERENCES problems(id) ON DELETE CASCADE,
  draft_code TEXT NOT NULL,
  language TEXT DEFAULT 'Java',
  last_saved_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, problem_id)
);

-- Alter problems table for function execution signatures
ALTER TABLE problems ADD COLUMN IF NOT EXISTS class_name TEXT DEFAULT 'Solution';
ALTER TABLE problems ADD COLUMN IF NOT EXISTS method_name TEXT;
ALTER TABLE problems ADD COLUMN IF NOT EXISTS return_type TEXT;
ALTER TABLE problems ADD COLUMN IF NOT EXISTS parameters JSONB DEFAULT '[]';

-- Alter submissions table to store explicit cases count
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS passed_cases INTEGER DEFAULT 0;
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS total_cases INTEGER DEFAULT 0;

-- Auto-update trigger for user_problem_drafts updated_at
CREATE TRIGGER drafts_updated_at
  BEFORE UPDATE ON user_problem_drafts
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
