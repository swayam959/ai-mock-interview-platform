import { Mic, MicOff, Volume2 } from 'lucide-react';
import { useVoiceAnalysis } from '../../hooks/useVoiceAnalysis';

interface Props {
  isActive: boolean;
  onTranscriptUpdate?: (transcript: string) => void;
}

export default function VoiceAnalysis({ isActive, onTranscriptUpdate }: Props) {
  const {
    isListening,
    transcript,
    wpm,
    fillerWordCount,
    clarityScore,
    paceScore,
    isSupported,
    startListening,
    stopListening,
  } = useVoiceAnalysis();

  const handleToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
      if (onTranscriptUpdate) onTranscriptUpdate(transcript);
    }
  };

  if (!isSupported) {
    return (
      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-sm">
        Speech recognition not supported in this browser
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <button
        onClick={handleToggle}
        disabled={!isActive}
        className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium text-sm transition-all ${
          isListening
            ? 'bg-red-500/20 border border-red-500/40 text-red-400 hover:bg-red-500/30'
            : 'bg-indigo-500/20 border border-indigo-500/40 text-indigo-400 hover:bg-indigo-500/30'
        } disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {isListening ? (
          <>
            <MicOff className="w-4 h-4" />
            Stop Recording
          </>
        ) : (
          <>
            <Mic className="w-4 h-4" />
            Start Voice Input
          </>
        )}
      </button>

      {isListening && (
        <div className="flex items-center gap-2 text-xs text-green-400">
          <Volume2 className="w-3 h-3 animate-pulse" />
          Listening... {wpm > 0 && `${wpm} WPM`}
        </div>
      )}

      {/* Mini metrics */}
      <div className="grid grid-cols-2 gap-2">
        <div className="p-2 rounded-lg bg-white/5 text-center">
          <div className="text-sm font-bold text-indigo-400">{wpm}</div>
          <div className="text-xs text-gray-500">WPM</div>
        </div>
        <div className="p-2 rounded-lg bg-white/5 text-center">
          <div className={`text-sm font-bold ${fillerWordCount <= 3 ? 'text-green-400' : fillerWordCount <= 7 ? 'text-amber-400' : 'text-red-400'}`}>
            {fillerWordCount}
          </div>
          <div className="text-xs text-gray-500">Fillers</div>
        </div>
      </div>
    </div>
  );
}
