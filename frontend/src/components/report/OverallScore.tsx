import { Award, TrendingUp, CheckCircle, AlertTriangle } from 'lucide-react';

interface Props {
  data: {
    overallScore: number;
    readinessLevel: string;
    totalQuestions: number;
    answeredQuestions: number;
    averageAnswerScore: number;
    strengths: string[];
    improvements: string[];
    summary: string;
  };
}

const readinessConfig: Record<string, { color: string; bg: string; border: string; emoji: string }> = {
  'Excellent': { color: 'text-green-400', bg: 'bg-green-400/10', border: 'border-green-400/20', emoji: '🏆' },
  'Interview Ready': { color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/20', emoji: '✅' },
  'Almost Ready': { color: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-amber-400/20', emoji: '⚡' },
  'Needs Improvement': { color: 'text-orange-400', bg: 'bg-orange-400/10', border: 'border-orange-400/20', emoji: '📈' },
  'Not Ready': { color: 'text-red-400', bg: 'bg-red-400/10', border: 'border-red-400/20', emoji: '🔄' },
};

export default function OverallScore({ data }: Props) {
  const config = readinessConfig[data.readinessLevel] || readinessConfig['Needs Improvement'];
  const circumference = 2 * Math.PI * 54;
  const strokeDashoffset = circumference - (data.overallScore / 100) * circumference;
  const scoreColor = data.overallScore >= 70 ? '#10B981' : data.overallScore >= 50 ? '#F59E0B' : '#EF4444';

  return (
    <div className="space-y-6">
      {/* Main Score Card */}
      <div className="glass rounded-2xl p-8 text-center">
        <div className="relative w-36 h-36 mx-auto mb-6">
          <svg className="w-36 h-36 -rotate-90" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
            <circle
              cx="60" cy="60" r="54" fill="none"
              stroke={scoreColor} strokeWidth="8" strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-bold" style={{ color: scoreColor }}>{data.overallScore}</span>
            <span className="text-xs text-gray-500">/100</span>
          </div>
        </div>

        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border ${config.bg} ${config.border} ${config.color} mb-4`}>
          <span>{config.emoji}</span>
          <span className="font-semibold">{data.readinessLevel}</span>
        </div>

        <p className="text-gray-300 text-sm leading-relaxed max-w-md mx-auto">{data.summary}</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Questions', value: `${data.answeredQuestions}/${data.totalQuestions}`, icon: '❓' },
          { label: 'Avg Answer', value: `${data.averageAnswerScore}%`, icon: '📝' },
          { label: 'Readiness', value: data.readinessLevel.split(' ')[0], icon: '🎯' },
        ].map((stat) => (
          <div key={stat.label} className="glass rounded-xl p-4 text-center">
            <div className="text-2xl mb-1">{stat.icon}</div>
            <div className="font-bold text-lg">{stat.value}</div>
            <div className="text-xs text-gray-500">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Strengths & Improvements */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle className="w-5 h-5 text-green-400" />
            <h3 className="font-semibold">Strengths</h3>
          </div>
          {data.strengths.length > 0 ? (
            <ul className="space-y-2">
              {data.strengths.map((s, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                  <span className="text-green-400 mt-0.5">✓</span>
                  {s}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500 text-sm">Keep practicing to build strengths!</p>
          )}
        </div>

        <div className="glass rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-amber-400" />
            <h3 className="font-semibold">Areas to Improve</h3>
          </div>
          {data.improvements.length > 0 ? (
            <ul className="space-y-2">
              {data.improvements.map((imp, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                  <span className="text-amber-400 mt-0.5">↑</span>
                  {imp}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500 text-sm">Great job! No major improvements needed.</p>
          )}
        </div>
      </div>
    </div>
  );
}
