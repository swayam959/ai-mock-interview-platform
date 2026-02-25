import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';

interface Props {
  data: {
    score: number;
    accuracyScore: number;
    depthScore: number;
    problemSolvingScore: number;
    questionBreakdown: Array<{
      question: string;
      score: number;
      feedback: string;
      category: string;
    }>;
    recommendations: string[];
  };
}

export default function TechnicalReport({ data }: Props) {
  const overviewData = [
    { name: 'Accuracy', score: data.accuracyScore },
    { name: 'Depth', score: data.depthScore },
    { name: 'Problem Solving', score: data.problemSolvingScore },
  ];

  const getBarColor = (score: number) =>
    score >= 70 ? '#10B981' : score >= 50 ? '#F59E0B' : '#EF4444';

  return (
    <div className="space-y-6">
      {/* Overview Chart */}
      <div className="glass rounded-2xl p-5">
        <h3 className="font-semibold mb-4">Technical Skill Assessment</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={overviewData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis type="number" domain={[0, 100]} tick={{ fill: '#9CA3AF', fontSize: 11 }} />
            <YAxis type="category" dataKey="name" tick={{ fill: '#9CA3AF', fontSize: 11 }} width={100} />
            <Tooltip
              contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
            />
            <Bar dataKey="score" radius={[0, 4, 4, 0]}>
              {overviewData.map((entry, i) => (
                <Cell key={i} fill={getBarColor(entry.score)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Question Breakdown */}
      <div className="glass rounded-2xl p-5">
        <h3 className="font-semibold mb-4">Answer Analysis ({data.questionBreakdown.length} questions)</h3>
        <div className="space-y-3">
          {data.questionBreakdown.length > 0 ? (
            data.questionBreakdown.map((q, i) => (
              <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/5">
                <div className="flex items-start justify-between gap-4 mb-2">
                  <p className="text-sm font-medium text-gray-200 leading-relaxed flex-1">
                    Q{i + 1}. {q.question}
                  </p>
                  <div className="text-right flex-shrink-0">
                    <span className={`text-lg font-bold ${q.score >= 70 ? 'text-green-400' : q.score >= 50 ? 'text-amber-400' : 'text-red-400'}`}>
                      {q.score}%
                    </span>
                  </div>
                </div>
                <div className="w-full bg-white/5 rounded-full h-1.5 mb-2">
                  <div
                    className="h-1.5 rounded-full transition-all"
                    style={{
                      width: `${q.score}%`,
                      backgroundColor: getBarColor(q.score),
                    }}
                  />
                </div>
                <p className="text-xs text-gray-400">{q.feedback}</p>
                <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full capitalize
                  ${q.category === 'technical' ? 'bg-blue-500/10 text-blue-400' :
                    q.category === 'behavioral' ? 'bg-purple-500/10 text-purple-400' :
                    'bg-indigo-500/10 text-indigo-400'}`}>
                  {q.category}
                </span>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-sm text-center py-4">No questions answered yet</p>
          )}
        </div>
      </div>

      {/* Recommendations */}
      <div className="glass rounded-2xl p-5">
        <h3 className="font-semibold mb-4">Study Recommendations</h3>
        <ul className="space-y-2">
          {data.recommendations.map((rec, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
              <span className="text-blue-400 font-bold mt-0.5">→</span>
              {rec}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
