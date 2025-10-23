import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface ParsedResume {
  name: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
  education: Array<{
    institution: string;
    degree: string;
    field_of_study: string;
    graduation_year: string;
  }>;
  experience: Array<{
    company: string;
    position: string;
    start_date: string;
    end_date: string;
    description: string;
  }>;
  skills: Array<{
    skill_name: string;
    category: string;
  }>;
}

function extractEmail(text: string): string {
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const matches = text.match(emailRegex);
  return matches ? matches[0] : '';
}

function extractPhone(text: string): string {
  const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
  const matches = text.match(phoneRegex);
  return matches ? matches[0] : '';
}

function extractName(text: string): string {
  // Simple heuristic: first line that's not too long and contains letters
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  for (const line of lines.slice(0, 5)) {
    if (line.length < 50 && /^[A-Z][a-z]+\s+[A-Z][a-z]+/.test(line)) {
      return line;
    }
  }
  return lines[0] || '';
}

function extractLocation(text: string): string {
  // Look for common location patterns
  const locationRegex = /(?:Location|Address|City)\s*:?\s*([A-Z][a-z]+(?:,?\s+[A-Z]{2})?(?:,?\s+[A-Z][a-z]+)?)/i;
  const match = text.match(locationRegex);
  if (match) return match[1];
  
  // Look for city, state pattern
  const cityStateRegex = /([A-Z][a-z]+,\s*[A-Z]{2})/g;
  const cityStateMatch = text.match(cityStateRegex);
  return cityStateMatch ? cityStateMatch[0] : '';
}

function extractSummary(text: string): string {
  const summaryKeywords = ['summary', 'objective', 'profile', 'about'];
  const lines = text.split('\n');
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].toLowerCase();
    if (summaryKeywords.some(keyword => line.includes(keyword))) {
      // Get next few lines as summary
      const summaryLines = [];
      for (let j = i + 1; j < Math.min(i + 5, lines.length); j++) {
        const summaryLine = lines[j].trim();
        if (summaryLine && summaryLine.length > 20) {
          summaryLines.push(summaryLine);
        }
      }
      return summaryLines.join(' ').substring(0, 500);
    }
  }
  return '';
}

function extractEducation(text: string): Array<any> {
  const education = [];
  const lines = text.split('\n');
  const educationKeywords = ['education', 'academic', 'degree'];
  
  let inEducationSection = false;
  let currentEntry: any = {};
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    const lowerLine = line.toLowerCase();
    
    // Detect education section
    if (educationKeywords.some(keyword => lowerLine === keyword || lowerLine.startsWith(keyword))) {
      inEducationSection = true;
      continue;
    }
    
    // Exit if we hit another major section
    if (inEducationSection && /^(experience|work|skills|projects)/i.test(lowerLine)) {
      break;
    }
    
    if (inEducationSection && line.length > 0) {
      // Look for degree patterns
      if (/bachelor|master|phd|doctorate|b\.s\.|m\.s\.|associate/i.test(line)) {
        if (Object.keys(currentEntry).length > 0) {
          education.push(currentEntry);
        }
        currentEntry = {
          institution: '',
          degree: line,
          field_of_study: '',
          graduation_year: ''
        };
      } else if (/university|college|institute|school/i.test(line)) {
        currentEntry.institution = line;
      } else if (/\b(19|20)\d{2}\b/.test(line)) {
        const yearMatch = line.match(/\b(19|20)\d{2}\b/);
        if (yearMatch) currentEntry.graduation_year = yearMatch[0];
      }
    }
  }
  
  if (Object.keys(currentEntry).length > 0 && currentEntry.degree) {
    education.push(currentEntry);
  }
  
  return education;
}

function extractExperience(text: string): Array<any> {
  const experience = [];
  const lines = text.split('\n');
  const experienceKeywords = ['experience', 'work history', 'employment', 'professional'];
  
  let inExperienceSection = false;
  let currentEntry: any = {};
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    const lowerLine = line.toLowerCase();
    
    // Detect experience section
    if (experienceKeywords.some(keyword => lowerLine === keyword || lowerLine.startsWith(keyword))) {
      inExperienceSection = true;
      continue;
    }
    
    // Exit if we hit another major section
    if (inExperienceSection && /^(education|skills|projects|certifications)/i.test(lowerLine)) {
      break;
    }
    
    if (inExperienceSection && line.length > 0) {
      // Look for date patterns (e.g., "2020 - 2023" or "Jan 2020 - Present")
      const datePattern = /\b(\d{4}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4})\s*[-–]\s*(\d{4}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4}|present|current)/i;
      
      if (datePattern.test(line)) {
        if (Object.keys(currentEntry).length > 0 && currentEntry.position) {
          experience.push(currentEntry);
        }
        const dateMatch = line.match(datePattern);
        currentEntry = {
          company: '',
          position: '',
          start_date: dateMatch ? dateMatch[1] : '',
          end_date: dateMatch ? dateMatch[2] : '',
          description: ''
        };
      } else if (Object.keys(currentEntry).length > 0) {
        // If we have an entry started, this might be company or position
        if (!currentEntry.position) {
          currentEntry.position = line;
        } else if (!currentEntry.company) {
          currentEntry.company = line;
        } else if (line.startsWith('•') || line.startsWith('-') || line.startsWith('*')) {
          currentEntry.description += (currentEntry.description ? ' ' : '') + line.replace(/^[•\-*]\s*/, '');
        }
      }
    }
  }
  
  if (Object.keys(currentEntry).length > 0 && currentEntry.position) {
    experience.push(currentEntry);
  }
  
  return experience;
}

function extractSkills(text: string): Array<any> {
  const skills = [];
  const lines = text.split('\n');
  const skillsKeywords = ['skills', 'technical skills', 'competencies', 'technologies'];
  
  let inSkillsSection = false;
  
  // Common technical skills to look for
  const technicalSkills = ['javascript', 'python', 'java', 'react', 'node', 'sql', 'aws', 'docker', 'kubernetes', 'typescript', 'html', 'css', 'git', 'angular', 'vue', 'mongodb', 'postgresql', 'redis', 'api', 'rest', 'graphql', 'agile', 'scrum'];
  
  for (const line of lines) {
    const lowerLine = line.toLowerCase().trim();
    
    // Detect skills section
    if (skillsKeywords.some(keyword => lowerLine === keyword || lowerLine.startsWith(keyword))) {
      inSkillsSection = true;
      continue;
    }
    
    // Exit if we hit another major section
    if (inSkillsSection && /^(education|experience|projects|certifications)/i.test(lowerLine)) {
      break;
    }
    
    if (inSkillsSection && line.length > 0) {
      // Split by common delimiters
      const skillList = line.split(/[,|•\-*]/).map(s => s.trim()).filter(s => s.length > 0);
      for (const skill of skillList) {
        if (skill.length > 1 && skill.length < 50) {
          skills.push({
            skill_name: skill,
            category: technicalSkills.some(ts => skill.toLowerCase().includes(ts)) ? 'technical' : 'general'
          });
        }
      }
    }
  }
  
  // Also scan entire document for technical keywords
  for (const techSkill of technicalSkills) {
    const regex = new RegExp(`\\b${techSkill}\\b`, 'gi');
    if (regex.test(text) && !skills.some(s => s.skill_name.toLowerCase() === techSkill)) {
      skills.push({
        skill_name: techSkill.charAt(0).toUpperCase() + techSkill.slice(1),
        category: 'technical'
      });
    }
  }
  
  return skills;
}

function parseResumeText(text: string): ParsedResume {
  return {
    name: extractName(text),
    email: extractEmail(text),
    phone: extractPhone(text),
    location: extractLocation(text),
    summary: extractSummary(text),
    education: extractEducation(text),
    experience: extractExperience(text),
    skills: extractSkills(text)
  };
}

Deno.serve(async (req: Request) => {
  try {
    if (req.method === 'OPTIONS') {
      return new Response(null, {
        status: 200,
        headers: corsHeaders,
      });
    }

    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        {
          status: 405,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    // Get Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Parse request body
    const { text, filename } = await req.json();

    if (!text) {
      return new Response(
        JSON.stringify({ error: 'Resume text is required' }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    // Parse the resume
    const parsed = parseResumeText(text);

    // Insert candidate
    const { data: candidate, error: candidateError } = await supabase
      .from('candidates')
      .insert({
        name: parsed.name,
        email: parsed.email,
        phone: parsed.phone,
        location: parsed.location,
        summary: parsed.summary,
        original_filename: filename || 'resume.txt',
        parsed_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (candidateError) {
      console.error('Error inserting candidate:', candidateError);
      return new Response(
        JSON.stringify({ error: 'Failed to save candidate', details: candidateError.message }),
        {
          status: 500,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    const candidateId = candidate.id;

    // Insert education records
    if (parsed.education.length > 0) {
      const educationRecords = parsed.education.map(edu => ({
        candidate_id: candidateId,
        ...edu,
      }));
      
      const { error: eduError } = await supabase
        .from('education')
        .insert(educationRecords);

      if (eduError) {
        console.error('Error inserting education:', eduError);
      }
    }

    // Insert experience records
    if (parsed.experience.length > 0) {
      const experienceRecords = parsed.experience.map(exp => ({
        candidate_id: candidateId,
        ...exp,
      }));
      
      const { error: expError } = await supabase
        .from('experience')
        .insert(experienceRecords);

      if (expError) {
        console.error('Error inserting experience:', expError);
      }
    }

    // Insert skills
    if (parsed.skills.length > 0) {
      const skillRecords = parsed.skills.map(skill => ({
        candidate_id: candidateId,
        ...skill,
      }));
      
      const { error: skillError } = await supabase
        .from('skills')
        .insert(skillRecords);

      if (skillError) {
        console.error('Error inserting skills:', skillError);
      }
    }

    // Fetch complete candidate data with relations
    const { data: completeCandidate, error: fetchError } = await supabase
      .from('candidates')
      .select(`
        *,
        education (*),
        experience (*),
        skills (*)
      `)
      .eq('id', candidateId)
      .single();

    if (fetchError) {
      console.error('Error fetching complete candidate:', fetchError);
    }

    return new Response(
      JSON.stringify({
        success: true,
        candidate: completeCandidate || candidate,
        message: 'Resume parsed successfully'
      }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('Error in parse-resume function:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});