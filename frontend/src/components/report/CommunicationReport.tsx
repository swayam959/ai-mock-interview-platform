import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';

interface Props {
  data: {
    score: number;
    clarityScore: number;
    paceScore: number;
    vocabularyScore: number;
    fillerWordCount: number;
    wpm: number;
    fillerWords: string[];
    details: Array<{ metric: string; score: number; feedback: string }>;
    recommendations: string[];
  };
}

const COLORS = ['#6366f1', '#10B981', '#F59E0B', '#EF4444'];

export default function CommunicationReport({ data }: Props) {
  const pieData = [
    { name: 'Clarity', value: data.clarityScore },
    { name: 'Pace', value: data.paceScore },
    { name: 'Vocabulary', value: data.vocabularyScore },
    { name: 'Filler-Free', value: Math.max(0, 100 - data.fillerWordCount * 5) },
  ];

  const wpmCategory =
    data.wpm < 100 ? 'Too Slow'
    : data.wpm <= 130 ? 'Moderate'
    : data.wpm <= 160 ? 'Ideal'
    : 'Too Fast';

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="glass rounded-2xl p-5">
          <h3 className="font-semibold mb-4">Communication Breakdown</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                dataKey="value"
              >
                {pieData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Legend
                formatter={(value) => <span style={{ color: '#9CA3AF', fontSize: 11 }}>{value}</span>}
              />
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Stats */}
        <div className="glass rounded-2xl p-5">
          <h3 className="font-semibold mb-4">Speech Metrics</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 rounded-xl bg-white/5">
              <span className="text-sm text-gray-400">Speaking Speed</span>
              <div className="text-right">
                <span className="text-lg font-bold text-indigo-400">{data.wpm} WPM</span>
                <div className="text-xs text-gray-500">{wpmCategory}</div>
              </div>
            </div>
            <div className="flex justify-between items-center p-3 rounded-xl bg-white/5">
              <span className="text-sm text-gray-400">Filler Words Used</span>
              <span className={`text-lg font-bold ${data.fillerWordCount <= 5 ? 'text-green-400' : data.fillerWordCount <= 10 ? 'text-amber-400' : 'text-red-400'}`}>
                {data.fillerWordCount}
              </span>
            </div>
            {data.fillerWords.length > 0 && (
              <div className="p-3 rounded-xl bg-white/5">
                <div className="text-xs text-gray-500 mb-2">Detected fillers:</div>
                <div className="flex flex-wrap gap-2">
                  {data.fillerWords.map((w) => (
                    <span key={w} className="px-2 py-0.5 bg-amber-500/10 border border-amber-500/20 rounded text-xs text-amber-400">
                      "{w}"
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Score Details */}
      <div className="glass rounded-2xl p-5">
        <h3 className="font-semibold mb-4">Detailed Scores</h3>
        <div className="space-y-3">
          {data.details.map((d) => (
            <div key={d.metric} className="flex items-start gap-4 p-3 rounded-xl bg-white/5">
              <div className="text-center min-w-[60px]">
                <div className={`text-xl font-bold ${d.score >= 70 ? 'text-green-400' : d.score >= 50 ? 'text-amber-400' : 'text-red-400'}`}>
                  {d.score}
                </div>
                <div className="text-xs text-gray-500">/100</div>
              </div>
              <div>
                <div className="font-medium text-sm">{d.metric}</div>
                <div className="text-xs text-gray-400 mt-0.5">{d.feedback}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recommendations */}
      <div className="glass rounded-2xl p-5">
        <h3 className="font-semibold mb-4">How to Improve</h3>
        <ul className="space-y-2">
          {data.recommendations.map((rec, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
              <span className="text-purple-400 font-bold mt-0.5">→</span>
              {rec}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
