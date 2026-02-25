import { useState } from 'react';
import { Send, Keyboard, Mic } from 'lucide-react';
import { useVoiceAnalysis } from '../../hooks/useVoiceAnalysis';

interface Props {
  onSubmit: (answer: string, answerType: 'text' | 'voice', timeTaken: number) => void;
  isDisabled: boolean;
  startTime: number;
}

export default function AnswerInput({ onSubmit, isDisabled, startTime }: Props) {
  const [mode, setMode] = useState<'text' | 'voice'>('text');
  const [textAnswer, setTextAnswer] = useState('');

  const {
    isListening,
    transcript,
    wpm,
    fillerWordCount,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
  } = useVoiceAnalysis();

  const handleSubmit = () => {
    const answer = mode === 'text' ? textAnswer : transcript;
    if (!answer.trim()) return;

    const timeTaken = Math.round((Date.now() - startTime) / 1000);
    onSubmit(answer, mode, timeTaken);

    setTextAnswer('');
    if (isListening) stopListening();
    resetTranscript();
  };

  const handleVoiceToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      resetTranscript();
      startListening();
    }
  };

  return (
    <div className="space-y-3">
      {/* Mode toggle */}
      <div className="flex rounded-xl bg-white/5 p-1 gap-1">
        <button
          type="button"
          onClick={() => setMode('text')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
            mode === 'text' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
          }`}
        >
          <Keyboard className="w-4 h-4" />
          Type
        </button>
        {isSupported && (
          <button
            type="button"
            onClick={() => setMode('voice')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
              mode === 'voice' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Mic className="w-4 h-4" />
            Voice
          </button>
        )}
      </div>

      {/* Input area */}
      {mode === 'text' ? (
        <textarea
          value={textAnswer}
          onChange={(e) => setTextAnswer(e.target.value)}
          placeholder="Type your answer here... Be specific and use examples."
          disabled={isDisabled}
          rows={5}
          className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 resize-none transition-all text-sm leading-relaxed disabled:opacity-50"
        />
      ) : (
        <div className="space-y-2">
          <div className="min-h-28 p-4 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-300 leading-relaxed">
            {transcript || (
              <span className="text-gray-600">
                {isListening ? 'Listening... speak your answer' : 'Click microphone to start recording'}
              </span>
            )}
          </div>
          {transcript && (
            <div className="flex gap-3 text-xs text-gray-500">
              <span>{wpm} WPM</span>
              <span>{fillerWordCount} filler words</span>
            </div>
          )}
          <button
            type="button"
            onClick={handleVoiceToggle}
            disabled={isDisabled}
            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all disabled:opacity-50 ${
              isListening
                ? 'bg-red-500/20 border border-red-500/40 text-red-400 hover:bg-red-500/30'
                : 'bg-green-500/20 border border-green-500/40 text-green-400 hover:bg-green-500/30'
            }`}
          >
            <Mic className={`w-4 h-4 ${isListening ? 'animate-pulse' : ''}`} />
            {isListening ? 'Stop Recording' : 'Start Recording'}
          </button>
        </div>
      )}

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={isDisabled || (mode === 'text' ? !textAnswer.trim() : !transcript.trim())}
        className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-semibold transition-all"
      >
        <Send className="w-4 h-4" />
        Submit Answer
      </button>
    </div>
  );
}
