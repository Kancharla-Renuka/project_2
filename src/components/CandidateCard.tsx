import { Mail, Phone, MapPin, Briefcase, GraduationCap, Code } from 'lucide-react';
import { Candidate } from '../lib/supabase';

interface CandidateCardProps {
  candidate: Candidate;
  onClick: () => void;
}

export default function CandidateCard({ candidate, onClick }: CandidateCardProps) {
  const skillCount = candidate.skills?.length || 0;
  const experienceCount = candidate.experience?.length || 0;
  const educationCount = candidate.education?.length || 0;

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 p-6 cursor-pointer border border-gray-200"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">{candidate.name || 'Unknown Candidate'}</h3>
          <p className="text-sm text-gray-500 mt-1">
            Parsed {new Date(candidate.parsed_at).toLocaleDateString()}
          </p>
        </div>
      </div>

      <div className="space-y-2 mb-4">
        {candidate.email && (
          <div className="flex items-center text-sm text-gray-600">
            <Mail className="w-4 h-4 mr-2 text-gray-400" />
            {candidate.email}
          </div>
        )}
        {candidate.phone && (
          <div className="flex items-center text-sm text-gray-600">
            <Phone className="w-4 h-4 mr-2 text-gray-400" />
            {candidate.phone}
          </div>
        )}
        {candidate.location && (
          <div className="flex items-center text-sm text-gray-600">
            <MapPin className="w-4 h-4 mr-2 text-gray-400" />
            {candidate.location}
          </div>
        )}
      </div>

      {candidate.summary && (
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">
          {candidate.summary}
        </p>
      )}

      <div className="flex gap-4 pt-4 border-t border-gray-100">
        <div className="flex items-center text-sm text-gray-600">
          <Briefcase className="w-4 h-4 mr-1 text-gray-400" />
          <span className="font-medium">{experienceCount}</span>
          <span className="ml-1">exp</span>
        </div>
        <div className="flex items-center text-sm text-gray-600">
          <GraduationCap className="w-4 h-4 mr-1 text-gray-400" />
          <span className="font-medium">{educationCount}</span>
          <span className="ml-1">edu</span>
        </div>
        <div className="flex items-center text-sm text-gray-600">
          <Code className="w-4 h-4 mr-1 text-gray-400" />
          <span className="font-medium">{skillCount}</span>
          <span className="ml-1">skills</span>
        </div>
      </div>
    </div>
  );
}
