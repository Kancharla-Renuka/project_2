import { useState, useEffect } from 'react';
import { FileSearch, Database } from 'lucide-react';
import ResumeUpload from './components/ResumeUpload';
import CandidateCard from './components/CandidateCard';
import CandidateDetails from './components/CandidateDetails';
import { supabase, Candidate } from './lib/supabase';

function App() {
  const [loading, setLoading] = useState(false);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCandidates();
  }, []);

  const loadCandidates = async () => {
    try {
      const { data, error } = await supabase
        .from('candidates')
        .select(`
          *,
          education (*),
          experience (*),
          skills (*)
        `)
        .order('parsed_at', { ascending: false });

      if (error) throw error;
      setCandidates(data || []);
    } catch (err) {
      console.error('Error loading candidates:', err);
      setError('Failed to load candidates');
    }
  };

  const handleUpload = async (text: string, filename: string) => {
    setLoading(true);
    setError(null);

    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/parse-resume`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text, filename }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to parse resume');
      }

      const result = await response.json();

      await loadCandidates();

      if (result.candidate) {
        setSelectedCandidate(result.candidate);
      }
    } catch (err) {
      console.error('Error parsing resume:', err);
      setError(err instanceof Error ? err.message : 'Failed to parse resume');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-8">
        <header className="mb-12 text-center">
          <div className="flex items-center justify-center mb-4">
            <FileSearch className="w-12 h-12 text-blue-600 mr-3" />
            <h1 className="text-4xl font-bold text-gray-900">Resume Parser</h1>
          </div>
          <p className="text-gray-600 text-lg">
            Extract and categorize candidate information from resumes automatically
          </p>
        </header>

        <div className="mb-12">
          <ResumeUpload onUpload={handleUpload} loading={loading} />
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-center">
              {error}
            </div>
          )}
        </div>

        <div className="mb-8">
          <div className="flex items-center mb-6">
            <Database className="w-6 h-6 text-gray-700 mr-2" />
            <h2 className="text-2xl font-bold text-gray-900">
              Parsed Candidates ({candidates.length})
            </h2>
          </div>

          {candidates.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <FileSearch className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No candidates yet</h3>
              <p className="text-gray-500">Upload a resume to get started</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {candidates.map((candidate) => (
                <CandidateCard
                  key={candidate.id}
                  candidate={candidate}
                  onClick={() => setSelectedCandidate(candidate)}
                />
              ))}
            </div>
          )}
        </div>

        {selectedCandidate && (
          <CandidateDetails
            candidate={selectedCandidate}
            onClose={() => setSelectedCandidate(null)}
          />
        )}
      </div>
    </div>
  );
}

export default App;
