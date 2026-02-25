import { useState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, CheckCircle, AlertCircle, X, ArrowLeft, ChevronRight, Loader2, Star } from 'lucide-react';
import { resumeAPI } from '../utils/api';
import { useAppStore } from '../store';

export default function ResumeUpload() {
  const navigate = useNavigate();
  const setResume = useAppStore((s) => s.setResume);

  const [file, setFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isPolling, setIsPolling] = useState(false);
  const [error, setError] = useState('');
  const [resumeData, setResumeData] = useState<{
    _id: string;
    originalFileName: string;
    atsScore?: { overall: number; suggestions: string[] };
    extractedData?: {
      skills?: string[];
      experience?: Array<{ role: string; company: string }>;
      education?: Array<{ degree: string; institution: string }>;
      projects?: Array<{ name: string }>;
      name?: string;
      email?: string;
    };
  } | null>(null);

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted.length > 0) {
      setFile(accepted[0]);
      setError('');
      setResumeData(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  });

  const handleUpload = async () => {
    if (!file) return;
    setIsUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('resume', file);

      const { data } = await resumeAPI.upload(formData, setUploadProgress);
      const resumeId = data.resume._id;

      // Poll for completion
      setIsPolling(true);
      let attempts = 0;
      const poll = async () => {
        const res = await resumeAPI.getById(resumeId);
        const r = res.data.resume;

        if (r.status === 'completed') {
          setResumeData(r);
          setResume(r);
          setIsPolling(false);
        } else if (r.status === 'failed') {
          setError('Failed to parse resume. Please try another file.');
          setIsPolling(false);
        } else if (attempts < 15) {
          attempts++;
          setTimeout(poll, 2000);
        } else {
          setIsPolling(false);
          setResumeData(r);
          setResume(r);
        }
      };
      await poll();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      setError(e.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const atsColor = (score: number) =>
    score >= 70 ? 'text-green-400' : score >= 50 ? 'text-amber-400' : 'text-red-400';

  return (
    <div className="min-h-screen bg-[#0F172A] text-white">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0F172A]/95 backdrop-blur border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Dashboard
          </Link>
          <h1 className="font-semibold">Resume Upload</h1>
          <div />
        </div>
      </nav>

      <div className="pt-24 max-w-4xl mx-auto px-4 pb-16">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Upload Your Resume</h1>
          <p className="text-gray-400">AI will analyze your resume and generate tailored interview questions</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Upload Zone */}
          <div className="glass rounded-2xl p-6">
            <h2 className="text-lg font-semibold mb-4">Upload File</h2>

            {!resumeData ? (
              <>
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                    isDragActive
                      ? 'border-indigo-500 bg-indigo-500/10'
                      : file
                      ? 'border-green-500/50 bg-green-500/5'
                      : 'border-white/10 hover:border-indigo-500/50 hover:bg-indigo-500/5'
                  }`}
                >
                  <input {...getInputProps()} />
                  <div className="flex flex-col items-center gap-3">
                    {file ? (
                      <>
                        <FileText className="w-12 h-12 text-green-400" />
                        <div className="font-medium text-green-400">{file.name}</div>
                        <div className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</div>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); setFile(null); }}
                          className="text-gray-500 hover:text-red-400 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <Upload className="w-12 h-12 text-indigo-400" />
                        <div className="font-medium">{isDragActive ? 'Drop file here' : 'Drag & drop your resume'}</div>
                        <div className="text-sm text-gray-500">PDF, DOC, DOCX, or TXT (max 10MB)</div>
                        <button
                          type="button"
                          className="px-4 py-2 bg-indigo-600/20 hover:bg-indigo-600/40 border border-indigo-500/30 rounded-lg text-indigo-400 text-sm transition-colors"
                        >
                          Browse Files
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm mt-4">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    {error}
                  </div>
                )}

                {/* Upload progress */}
                {isUploading && (
                  <div className="mt-4">
                    <div className="flex justify-between text-xs text-gray-400 mb-1">
                      <span>Uploading...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-white/5 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full transition-all"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {isPolling && (
                  <div className="flex items-center gap-2 text-indigo-400 text-sm mt-4">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Parsing resume with AI...
                  </div>
                )}

                <button
                  onClick={handleUpload}
                  disabled={!file || isUploading || isPolling}
                  className="w-full mt-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-semibold transition-all"
                >
                  {isUploading ? 'Uploading...' : isPolling ? 'Parsing...' : 'Upload & Analyze'}
                </button>
              </>
            ) : (
              <div className="text-center py-6">
                <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-3" />
                <h3 className="text-xl font-semibold text-green-400">Resume Analyzed!</h3>
                <p className="text-gray-400 text-sm mt-1">{resumeData.originalFileName}</p>
                <div className="mt-4 space-y-3">
                  <Link
                    to="/interview/setup"
                    className="flex items-center justify-center gap-2 w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 rounded-xl font-semibold transition-all"
                  >
                    Start Interview <ChevronRight className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => { setFile(null); setResumeData(null); }}
                    className="w-full py-3 border border-white/10 hover:border-white/30 rounded-xl text-gray-400 hover:text-white transition-all text-sm"
                  >
                    Upload Another
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Extracted Data Preview */}
          <div className="glass rounded-2xl p-6">
            <h2 className="text-lg font-semibold mb-4">Extracted Information</h2>

            {resumeData?.extractedData ? (
              <div className="space-y-4 animate-fade-in">
                {/* ATS Score */}
                {resumeData.atsScore && (
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">ATS Score</span>
                      <span className={`text-2xl font-bold ${atsColor(resumeData.atsScore.overall)}`}>
                        {resumeData.atsScore.overall}%
                      </span>
                    </div>
                    <div className="w-full bg-white/5 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          resumeData.atsScore.overall >= 70 ? 'bg-green-500' :
                          resumeData.atsScore.overall >= 50 ? 'bg-amber-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${resumeData.atsScore.overall}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Skills */}
                {resumeData.extractedData.skills && resumeData.extractedData.skills.length > 0 && (
                  <div>
                    <h3 className="text-xs text-gray-500 uppercase tracking-wider mb-2">Skills Detected</h3>
                    <div className="flex flex-wrap gap-2">
                      {resumeData.extractedData.skills.slice(0, 12).map((skill) => (
                        <span key={skill} className="px-2 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-xs text-indigo-400">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Experience */}
                {resumeData.extractedData.experience && resumeData.extractedData.experience.length > 0 && (
                  <div>
                    <h3 className="text-xs text-gray-500 uppercase tracking-wider mb-2">Experience</h3>
                    <div className="space-y-1">
                      {resumeData.extractedData.experience.slice(0, 3).map((exp, i) => (
                        <div key={i} className="text-sm text-gray-300">
                          <span className="font-medium">{exp.role}</span>
                          {exp.company && <span className="text-gray-500"> at {exp.company}</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Education */}
                {resumeData.extractedData.education && resumeData.extractedData.education.length > 0 && (
                  <div>
                    <h3 className="text-xs text-gray-500 uppercase tracking-wider mb-2">Education</h3>
                    <div className="space-y-1">
                      {resumeData.extractedData.education.slice(0, 2).map((edu, i) => (
                        <div key={i} className="text-sm text-gray-300">
                          <span className="font-medium">{edu.degree}</span>
                          {edu.institution && <span className="text-gray-500"> - {edu.institution}</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Suggestions */}
                {resumeData.atsScore?.suggestions && resumeData.atsScore.suggestions.length > 0 && (
                  <div>
                    <h3 className="text-xs text-gray-500 uppercase tracking-wider mb-2">Improvement Tips</h3>
                    <div className="space-y-2">
                      {resumeData.atsScore.suggestions.slice(0, 3).map((s, i) => (
                        <div key={i} className="flex gap-2 text-xs text-amber-400">
                          <Star className="w-3 h-3 flex-shrink-0 mt-0.5" />
                          {s}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-600">
                <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>Upload a resume to see extracted data</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
