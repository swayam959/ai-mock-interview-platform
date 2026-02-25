interface Props {
  poseMetrics: {
    postureScore: number;
    eyeContactScore: number;
    gestureScore: number;
    overallScore: number;
    feedback: string;
  };
  voiceMetrics: {
    wpm: number;
    fillerWordCount: number;
    clarityScore: number;
    paceScore: number;
  };
}

const ScoreBar = ({ label, value, color }: { label: string; value: number; color: string }) => (
  <div>
    <div className="flex justify-between text-xs mb-1">
      <span className="text-gray-400">{label}</span>
      <span className="font-medium" style={{ color }}>{value}%</span>
    </div>
    <div className="w-full bg-white/5 rounded-full h-1.5">
      <div
        className="h-1.5 rounded-full transition-all duration-700"
        style={{ width: `${value}%`, backgroundColor: color }}
      />
    </div>
  </div>
);

const getColor = (score: number) =>
  score >= 70 ? '#10B981' : score >= 50 ? '#F59E0B' : '#EF4444';

export default function RealtimeMetrics({ poseMetrics, voiceMetrics }: Props) {
  return (
    <div className="space-y-4">
      {/* Body Language */}
      <div>
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Body Language</h3>
        <div className="space-y-2.5">
          <ScoreBar label="Posture" value={poseMetrics.postureScore} color={getColor(poseMetrics.postureScore)} />
          <ScoreBar label="Eye Contact" value={poseMetrics.eyeContactScore} color={getColor(poseMetrics.eyeContactScore)} />
          <ScoreBar label="Gestures" value={poseMetrics.gestureScore} color={getColor(poseMetrics.gestureScore)} />
        </div>
        {poseMetrics.feedback && (
          <p className="text-xs text-gray-500 mt-2 italic">{poseMetrics.feedback}</p>
        )}
      </div>

      <hr className="border-white/5" />

      {/* Voice */}
      <div>
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Voice Analysis</h3>
        <div className="space-y-2.5">
          <ScoreBar label="Clarity" value={voiceMetrics.clarityScore} color={getColor(voiceMetrics.clarityScore)} />
          <ScoreBar label="Pace" value={voiceMetrics.paceScore} color={getColor(voiceMetrics.paceScore)} />
        </div>
        <div className="grid grid-cols-2 gap-2 mt-3">
          <div className="p-2 rounded-lg bg-white/5 text-center">
            <div className="text-base font-bold text-indigo-400">{voiceMetrics.wpm}</div>
            <div className="text-xs text-gray-500">WPM</div>
          </div>
          <div className="p-2 rounded-lg bg-white/5 text-center">
            <div className={`text-base font-bold ${voiceMetrics.fillerWordCount <= 3 ? 'text-green-400' : voiceMetrics.fillerWordCount <= 7 ? 'text-amber-400' : 'text-red-400'}`}>
              {voiceMetrics.fillerWordCount}
            </div>
            <div className="text-xs text-gray-500">Fillers</div>
          </div>
        </div>
      </div>
    </div>
  );
}
