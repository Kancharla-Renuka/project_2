import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
  original_filename: string;
  parsed_at: string;
  created_at: string;
  education?: Education[];
  experience?: Experience[];
  skills?: Skill[];
}

export interface Education {
  id: string;
  candidate_id: string;
  institution: string;
  degree: string;
  field_of_study: string;
  graduation_year: string;
  created_at: string;
}

export interface Experience {
  id: string;
  candidate_id: string;
  company: string;
  position: string;
  start_date: string;
  end_date: string;
  description: string;
  created_at: string;
}

export interface Skill {
  id: string;
  candidate_id: string;
  skill_name: string;
  category: string;
  created_at: string;
}
