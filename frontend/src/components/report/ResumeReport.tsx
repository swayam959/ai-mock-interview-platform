import { FileText, CheckCircle, AlertCircle, TrendingUp, Award } from 'lucide-react';

interface Props {
  data: {
    skills?: string[];
    experience?: Array<{ company: string; role: string; duration: string }>;
    education?: Array<{ institution: string; degree: string }>;
    atsScore?: { overall: number; keywordsMatch: number; formatScore: number; completenessScore: number; suggestions: string[] };
  } | null;
}

const ScoreGauge = ({ label, value }: { label: string; value: number }) => (
  <div>
    <div className="flex justify-between text-xs mb-1">
      <span className="text-gray-400">{label}</span>
      <span className={value >= 70 ? 'text-green-400' : value >= 50 ? 'text-amber-400' : 'text-red-400'}>
        {value}%
      </span>
    </div>
    <div className="w-full bg-white/5 rounded-full h-2">
      <div
        className={`h-2 rounded-full transition-all ${value >= 70 ? 'bg-green-500' : value >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
        style={{ width: `${value}%` }}
      />
    </div>
  </div>
);

export default function ResumeReport({ data }: Props) {
  if (!data || !data.atsScore) {
    return (
      <div className="text-center py-8 text-gray-500">
        <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
        <p>No resume data available for this interview</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ATS Score */}
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-6">
          <Award className="w-5 h-5 text-indigo-400" />
          <h3 className="font-semibold">ATS Compatibility Score</h3>
        </div>
        <div className="flex items-center gap-6 mb-6">
          <div className="relative w-24 h-24 flex-shrink-0">
            <svg className="w-24 h-24 -rotate-90" viewBox="0 0 88 88">
              <circle cx="44" cy="44" r="36" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
              <circle
                cx="44" cy="44" r="36" fill="none"
                stroke={data.atsScore.overall >= 70 ? '#10B981' : data.atsScore.overall >= 50 ? '#F59E0B' : '#EF4444'}
                strokeWidth="8" strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 36}
                strokeDashoffset={2 * Math.PI * 36 * (1 - data.atsScore.overall / 100)}
                style={{ transition: 'stroke-dashoffset 1s ease' }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className={`text-xl font-bold ${data.atsScore.overall >= 70 ? 'text-green-400' : data.atsScore.overall >= 50 ? 'text-amber-400' : 'text-red-400'}`}>
                {data.atsScore.overall}%
              </span>
            </div>
          </div>
          <div className="flex-1 space-y-3">
            <ScoreGauge label="Keywords Match" value={data.atsScore.keywordsMatch} />
            <ScoreGauge label="Format Score" value={data.atsScore.formatScore} />
            <ScoreGauge label="Completeness" value={data.atsScore.completenessScore} />
          </div>
        </div>
      </div>

      {/* Skills */}
      {data.skills && data.skills.length > 0 && (
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-indigo-400" />
            <h3 className="font-semibold">Detected Skills ({data.skills.length})</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.skills.map((skill) => (
              <span key={skill} className="px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-sm text-indigo-300">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Suggestions */}
      {data.atsScore.suggestions && data.atsScore.suggestions.length > 0 && (
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle className="w-5 h-5 text-amber-400" />
            <h3 className="font-semibold">Improvement Suggestions</h3>
          </div>
          <ul className="space-y-2">
            {data.atsScore.suggestions.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <span className="text-amber-400 mt-0.5">!</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
