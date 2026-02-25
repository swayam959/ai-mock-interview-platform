import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Briefcase, Building2, Clock, Zap, FileText } from 'lucide-react';
import { interviewAPI, resumeAPI } from '../utils/api';
import { useAppStore, InterviewSettings } from '../store';

const interviewTypes = [
  { id: 'technical', label: 'Technical', desc: 'Coding, algorithms, system design', icon: '💻' },
  { id: 'behavioral', label: 'Behavioral', desc: 'STAR method, soft skills', icon: '🧠' },
  { id: 'hr', label: 'HR Round', desc: 'Culture fit, career goals', icon: '🤝' },
  { id: 'mixed', label: 'Mixed', desc: 'Combination of all types', icon: '🎯' },
];

const companyStyles = [
  { id: 'google', label: 'FAANG Style', desc: 'Google, Amazon, Meta approach', icon: '🚀' },
  { id: 'startup', label: 'Startup', desc: 'Fast-paced, versatile skills', icon: '⚡' },
  { id: 'campus', label: 'Campus', desc: 'Freshers & college placements', icon: '🎓' },
  { id: 'enterprise', label: 'Enterprise', desc: 'Traditional corporate style', icon: '🏢' },
];

const durations = [
  { value: 10, label: '10 min', desc: '5 questions' },
  { value: 15, label: '15 min', desc: '7-8 questions' },
  { value: 30, label: '30 min', desc: '12-15 questions' },
];

const difficulties = [
  { id: 'beginner', label: 'Beginner', desc: 'Entry-level, fresher', color: 'text-green-400' },
  { id: 'intermediate', label: 'Intermediate', desc: '1-3 years experience', color: 'text-amber-400' },
  { id: 'advanced', label: 'Advanced', desc: '4+ years, senior roles', color: 'text-red-400' },
];

export default function InterviewSetup() {
  const navigate = useNavigate();
  const { resume, setCurrentInterview, resetInterview } = useAppStore();

  const [settings, setSettings] = useState<InterviewSettings>({
    interviewType: 'mixed',
    companyStyle: 'startup',
    duration: 15,
    difficulty: 'intermediate',
    jobRole: '',
    questionCount: 7,
  });

  const [resumes, setResumes] = useState<Array<{ _id: string; originalFileName: string; atsScore?: { overall: number } }>>([]);
  const [selectedResumeId, setSelectedResumeId] = useState<string>(resume?._id || '');
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const { data } = await resumeAPI.getAll();
        const completed = data.resumes.filter((r: { status: string }) => r.status === 'completed');
        setResumes(completed);
        if (completed.length > 0 && !selectedResumeId) {
          setSelectedResumeId(completed[0]._id);
        }
      } catch {
        // ignore
      }
    };
    fetchResumes();
    resetInterview();
  }, [resetInterview, selectedResumeId]);

  const handleCreate = async () => {
    setIsCreating(true);
    setError('');

    // Set question count based on duration
    const questionCount = settings.duration === 10 ? 5 : settings.duration === 15 ? 7 : 12;

    try {
      const { data } = await interviewAPI.create({
        resumeId: selectedResumeId || null,
        settings: { ...settings, questionCount },
      });
      setCurrentInterview(data.interview);
      navigate(`/interview/${data.interview._id}`);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      setError(e.response?.data?.message || 'Failed to create interview. Please try again.');
      setIsCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-white">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0F172A]/95 backdrop-blur border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Dashboard
          </Link>
          <h1 className="font-semibold">Interview Setup</h1>
          <div />
        </div>
      </nav>

      <div className="pt-24 max-w-3xl mx-auto px-4 pb-16">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Configure Your Interview</h1>
          <p className="text-gray-400">Customize your practice session for the best results</p>
        </div>

        <div className="space-y-6">
          {/* Resume Selection */}
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-5 h-5 text-indigo-400" />
              <h2 className="font-semibold">Select Resume (Optional)</h2>
            </div>
            {resumes.length > 0 ? (
              <div className="grid grid-cols-1 gap-3">
                <div
                  onClick={() => setSelectedResumeId('')}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    !selectedResumeId ? 'border-indigo-500 bg-indigo-500/10' : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="text-sm font-medium">No Resume (Generic Questions)</div>
                </div>
                {resumes.map((r) => (
                  <div
                    key={r._id}
                    onClick={() => setSelectedResumeId(r._id)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      selectedResumeId === r._id ? 'border-indigo-500 bg-indigo-500/10' : 'border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="text-sm font-medium">{r.originalFileName}</div>
                    {r.atsScore && (
                      <div className="text-xs text-gray-500 mt-0.5">ATS Score: {r.atsScore.overall}%</div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-between p-3 rounded-xl border border-white/10">
                <span className="text-sm text-gray-400">No resumes uploaded yet</span>
                <Link to="/resume" className="text-xs text-indigo-400 hover:text-indigo-300">
                  Upload Resume →
                </Link>
              </div>
            )}
          </div>

          {/* Job Role */}
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Briefcase className="w-5 h-5 text-indigo-400" />
              <h2 className="font-semibold">Target Job Role</h2>
            </div>
            <input
              type="text"
              value={settings.jobRole}
              onChange={(e) => setSettings((p) => ({ ...p, jobRole: e.target.value }))}
              placeholder="e.g. Software Engineer, Data Scientist, Product Manager"
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-all"
            />
          </div>

          {/* Interview Type */}
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-5 h-5 text-indigo-400" />
              <h2 className="font-semibold">Interview Type</h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {interviewTypes.map((t) => (
                <div
                  key={t.id}
                  onClick={() => setSettings((p) => ({ ...p, interviewType: t.id as InterviewSettings['interviewType'] }))}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    settings.interviewType === t.id
                      ? 'border-indigo-500 bg-indigo-500/15'
                      : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="text-2xl mb-1">{t.icon}</div>
                  <div className="font-medium text-sm">{t.label}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{t.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Company Style */}
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Building2 className="w-5 h-5 text-indigo-400" />
              <h2 className="font-semibold">Company Style</h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {companyStyles.map((c) => (
                <div
                  key={c.id}
                  onClick={() => setSettings((p) => ({ ...p, companyStyle: c.id as InterviewSettings['companyStyle'] }))}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    settings.companyStyle === c.id
                      ? 'border-purple-500 bg-purple-500/15'
                      : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="text-2xl mb-1">{c.icon}</div>
                  <div className="font-medium text-sm">{c.label}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{c.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Duration & Difficulty */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="glass rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-5 h-5 text-indigo-400" />
                <h2 className="font-semibold">Duration</h2>
              </div>
              <div className="space-y-2">
                {durations.map((d) => (
                  <div
                    key={d.value}
                    onClick={() => setSettings((p) => ({ ...p, duration: d.value }))}
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                      settings.duration === d.value
                        ? 'border-indigo-500 bg-indigo-500/15'
                        : 'border-white/10 hover:border-white/20'
                    }`}
                  >
                    <span className="font-medium text-sm">{d.label}</span>
                    <span className="text-xs text-gray-500">{d.desc}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="w-5 h-5 text-amber-400" />
                <h2 className="font-semibold">Difficulty</h2>
              </div>
              <div className="space-y-2">
                {difficulties.map((d) => (
                  <div
                    key={d.id}
                    onClick={() => setSettings((p) => ({ ...p, difficulty: d.id as InterviewSettings['difficulty'] }))}
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                      settings.difficulty === d.id
                        ? 'border-indigo-500 bg-indigo-500/15'
                        : 'border-white/10 hover:border-white/20'
                    }`}
                  >
                    <span className={`font-medium text-sm ${d.color}`}>{d.label}</span>
                    <span className="text-xs text-gray-500">{d.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <button
            onClick={handleCreate}
            disabled={isCreating}
            className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-2xl text-lg font-semibold transition-all transform hover:scale-[1.01] flex items-center justify-center gap-2"
          >
            {isCreating ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Generating Questions...
              </>
            ) : (
              <>
                Start Interview <ChevronRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
