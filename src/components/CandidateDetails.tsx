import { X, Mail, Phone, MapPin, Briefcase, GraduationCap, Code, FileText } from 'lucide-react';
import { Candidate } from '../lib/supabase';

interface CandidateDetailsProps {
  candidate: Candidate;
  onClose: () => void;
}

export default function CandidateDetails({ candidate, onClose }: CandidateDetailsProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">{candidate.name || 'Unknown Candidate'}</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="bg-gray-50 rounded-lg p-4 space-y-3">
            {candidate.email && (
              <div className="flex items-center text-gray-700">
                <Mail className="w-5 h-5 mr-3 text-gray-400" />
                <span>{candidate.email}</span>
              </div>
            )}
            {candidate.phone && (
              <div className="flex items-center text-gray-700">
                <Phone className="w-5 h-5 mr-3 text-gray-400" />
                <span>{candidate.phone}</span>
              </div>
            )}
            {candidate.location && (
              <div className="flex items-center text-gray-700">
                <MapPin className="w-5 h-5 mr-3 text-gray-400" />
                <span>{candidate.location}</span>
              </div>
            )}
            {candidate.original_filename && (
              <div className="flex items-center text-gray-700">
                <FileText className="w-5 h-5 mr-3 text-gray-400" />
                <span>{candidate.original_filename}</span>
              </div>
            )}
          </div>

          {candidate.summary && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Summary</h3>
              <p className="text-gray-700 leading-relaxed">{candidate.summary}</p>
            </div>
          )}

          {candidate.experience && candidate.experience.length > 0 && (
            <div>
              <div className="flex items-center mb-4">
                <Briefcase className="w-6 h-6 mr-2 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-900">Experience</h3>
              </div>
              <div className="space-y-4">
                {candidate.experience.map((exp) => (
                  <div key={exp.id} className="border-l-2 border-blue-500 pl-4">
                    <h4 className="font-semibold text-gray-900">{exp.position}</h4>
                    <p className="text-gray-600">{exp.company}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      {exp.start_date} - {exp.end_date || 'Present'}
                    </p>
                    {exp.description && (
                      <p className="text-gray-700 mt-2 text-sm">{exp.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {candidate.education && candidate.education.length > 0 && (
            <div>
              <div className="flex items-center mb-4">
                <GraduationCap className="w-6 h-6 mr-2 text-green-600" />
                <h3 className="text-lg font-semibold text-gray-900">Education</h3>
              </div>
              <div className="space-y-4">
                {candidate.education.map((edu) => (
                  <div key={edu.id} className="border-l-2 border-green-500 pl-4">
                    <h4 className="font-semibold text-gray-900">{edu.degree}</h4>
                    <p className="text-gray-600">{edu.institution}</p>
                    {edu.field_of_study && (
                      <p className="text-sm text-gray-600">{edu.field_of_study}</p>
                    )}
                    {edu.graduation_year && (
                      <p className="text-sm text-gray-500 mt-1">{edu.graduation_year}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {candidate.skills && candidate.skills.length > 0 && (
            <div>
              <div className="flex items-center mb-4">
                <Code className="w-6 h-6 mr-2 text-purple-600" />
                <h3 className="text-lg font-semibold text-gray-900">Skills</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {candidate.skills.map((skill) => (
                  <span
                    key={skill.id}
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      skill.category === 'technical'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {skill.skill_name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
