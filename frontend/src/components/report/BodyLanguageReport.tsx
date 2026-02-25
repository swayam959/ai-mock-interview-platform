import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts';

interface Props {
  data: {
    score: number;
    postureScore: number;
    eyeContactScore: number;
    gestureScore: number;
    details: Array<{ metric: string; score: number; feedback: string }>;
    recommendations: string[];
  };
}

export default function BodyLanguageReport({ data }: Props) {
  const radarData = [
    { subject: 'Posture', score: data.postureScore },
    { subject: 'Eye Contact', score: data.eyeContactScore },
    { subject: 'Gestures', score: data.gestureScore },
    { subject: 'Confidence', score: Math.round((data.postureScore + data.eyeContactScore) / 2) },
    { subject: 'Presence', score: data.score },
  ];

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        {/* Radar Chart */}
        <div className="glass rounded-2xl p-5">
          <h3 className="font-semibold mb-4">Body Language Radar</h3>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.05)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#9CA3AF', fontSize: 11 }} />
              <Radar
                name="Score"
                dataKey="score"
                stroke="#6366f1"
                fill="#6366f1"
                fillOpacity={0.3}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Bar Chart */}
        <div className="glass rounded-2xl p-5">
          <h3 className="font-semibold mb-4">Detailed Scores</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={[
              { name: 'Posture', score: data.postureScore },
              { name: 'Eye Contact', score: data.eyeContactScore },
              { name: 'Gestures', score: data.gestureScore },
            ]}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" tick={{ fill: '#9CA3AF', fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fill: '#9CA3AF', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
              />
              <Bar dataKey="score" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed feedback */}
      <div className="glass rounded-2xl p-5">
        <h3 className="font-semibold mb-4">Detailed Feedback</h3>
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
        <h3 className="font-semibold mb-4">Recommendations</h3>
        <ul className="space-y-2">
          {data.recommendations.map((rec, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
              <span className="text-indigo-400 font-bold mt-0.5">→</span>
              {rec}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
