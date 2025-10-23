import { Upload, FileText } from 'lucide-react';
import { useState } from 'react';

interface ResumeUploadProps {
  onUpload: (text: string, filename: string) => void;
  loading: boolean;
}

export default function ResumeUpload({ onUpload, loading }: ResumeUploadProps) {
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      onUpload(text, file.name);
    };
    reader.readAsText(file);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className="relative"
      >
        <input
          type="file"
          id="file-upload"
          accept=".txt,.pdf,.doc,.docx"
          onChange={handleChange}
          disabled={loading}
          className="hidden"
        />
        <label
          htmlFor="file-upload"
          className={`
            flex flex-col items-center justify-center
            w-full h-64 border-2 border-dashed rounded-lg
            cursor-pointer transition-all duration-200
            ${dragActive
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 bg-white hover:bg-gray-50'
            }
            ${loading ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            {loading ? (
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            ) : (
              <>
                {dragActive ? (
                  <FileText className="w-12 h-12 mb-4 text-blue-500" />
                ) : (
                  <Upload className="w-12 h-12 mb-4 text-gray-400" />
                )}
                <p className="mb-2 text-sm text-gray-700 font-medium">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500">
                  TXT, PDF, DOC, or DOCX files
                </p>
                <p className="text-xs text-gray-400 mt-2">
                  (Note: For this demo, only plain text files are fully supported)
                </p>
              </>
            )}
          </div>
        </label>
      </form>
    </div>
  );
}
