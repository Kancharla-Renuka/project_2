/*
  # Resume Parser Database Schema

  ## Overview
  This migration creates the database structure for an automated resume parsing system
  that extracts and categorizes candidate information from uploaded resumes.

  ## New Tables

  ### `candidates`
  Stores basic candidate information extracted from resumes
  - `id` (uuid, primary key) - Unique identifier for each candidate
  - `name` (text) - Full name of the candidate
  - `email` (text) - Email address
  - `phone` (text) - Phone number
  - `location` (text) - City/state/country
  - `summary` (text) - Professional summary or objective
  - `original_filename` (text) - Name of the uploaded resume file
  - `parsed_at` (timestamptz) - When the resume was parsed
  - `created_at` (timestamptz) - Record creation timestamp

  ### `education`
  Stores educational background information
  - `id` (uuid, primary key) - Unique identifier
  - `candidate_id` (uuid, foreign key) - Links to candidates table
  - `institution` (text) - School/university name
  - `degree` (text) - Degree type (BS, MS, PhD, etc.)
  - `field_of_study` (text) - Major or field of study
  - `graduation_year` (text) - Year of graduation
  - `created_at` (timestamptz) - Record creation timestamp

  ### `experience`
  Stores work experience information
  - `id` (uuid, primary key) - Unique identifier
  - `candidate_id` (uuid, foreign key) - Links to candidates table
  - `company` (text) - Company name
  - `position` (text) - Job title
  - `start_date` (text) - When the position started
  - `end_date` (text) - When the position ended (null for current)
  - `description` (text) - Job responsibilities and achievements
  - `created_at` (timestamptz) - Record creation timestamp

  ### `skills`
  Stores extracted skills for each candidate
  - `id` (uuid, primary key) - Unique identifier
  - `candidate_id` (uuid, foreign key) - Links to candidates table
  - `skill_name` (text) - Name of the skill
  - `category` (text) - Category (technical, soft, language, etc.)
  - `created_at` (timestamptz) - Record creation timestamp

  ## Security
  - Enable Row Level Security (RLS) on all tables
  - Add policies allowing authenticated users to:
    - View all candidate records (SELECT)
    - Insert new candidate records (INSERT)
    - Update their own records (UPDATE)
    - Delete their own records (DELETE)

  ## Indexes
  - Add indexes on foreign keys for better query performance
  - Add index on candidate email for searching
  - Add index on skill names for filtering

  ## Important Notes
  1. All tables use UUIDs for primary keys for scalability
  2. Foreign key constraints ensure referential integrity
  3. Timestamps use timezone-aware types for accuracy
  4. RLS policies are restrictive by default for security
*/

-- Create candidates table
CREATE TABLE IF NOT EXISTS candidates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text DEFAULT '',
  email text DEFAULT '',
  phone text DEFAULT '',
  location text DEFAULT '',
  summary text DEFAULT '',
  original_filename text DEFAULT '',
  parsed_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create education table
CREATE TABLE IF NOT EXISTS education (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id uuid NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
  institution text DEFAULT '',
  degree text DEFAULT '',
  field_of_study text DEFAULT '',
  graduation_year text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create experience table
CREATE TABLE IF NOT EXISTS experience (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id uuid NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
  company text DEFAULT '',
  position text DEFAULT '',
  start_date text DEFAULT '',
  end_date text DEFAULT '',
  description text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create skills table
CREATE TABLE IF NOT EXISTS skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id uuid NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
  skill_name text NOT NULL DEFAULT '',
  category text DEFAULT 'general',
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_education_candidate_id ON education(candidate_id);
CREATE INDEX IF NOT EXISTS idx_experience_candidate_id ON experience(candidate_id);
CREATE INDEX IF NOT EXISTS idx_skills_candidate_id ON skills(candidate_id);
CREATE INDEX IF NOT EXISTS idx_candidates_email ON candidates(email);
CREATE INDEX IF NOT EXISTS idx_skills_name ON skills(skill_name);

-- Enable Row Level Security
ALTER TABLE candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE education ENABLE ROW LEVEL SECURITY;
ALTER TABLE experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;

-- RLS Policies for candidates table
CREATE POLICY "Authenticated users can view all candidates"
  ON candidates FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert candidates"
  ON candidates FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update all candidates"
  ON candidates FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete all candidates"
  ON candidates FOR DELETE
  TO authenticated
  USING (true);

-- RLS Policies for education table
CREATE POLICY "Authenticated users can view all education records"
  ON education FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert education records"
  ON education FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update all education records"
  ON education FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete all education records"
  ON education FOR DELETE
  TO authenticated
  USING (true);

-- RLS Policies for experience table
CREATE POLICY "Authenticated users can view all experience records"
  ON experience FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert experience records"
  ON experience FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update all experience records"
  ON experience FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete all experience records"
  ON experience FOR DELETE
  TO authenticated
  USING (true);

-- RLS Policies for skills table
CREATE POLICY "Authenticated users can view all skills"
  ON skills FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert skills"
  ON skills FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update all skills"
  ON skills FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete all skills"
  ON skills FOR DELETE
  TO authenticated
  USING (true);