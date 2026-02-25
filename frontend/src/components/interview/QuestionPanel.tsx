import { Brain, ChevronRight } from 'lucide-react';

interface Question {
  text: string;
  category: string;
  difficulty: string;
  index: number;
  total: number;
}

interface Evaluation {
  score: { relevance: number; clarity: number; depth: number; overall: number };
  feedback: string;
  followUpQuestions: string[];
}

interface Props {
  question: Question | null;
  evaluation: Evaluation | null;
  isLoading: boolean;
  phase: string;
  onNext?: () => void;
}

const categoryColors: Record<string, string> = {
  technical: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  behavioral: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  hr: 'bg-green-500/10 text-green-400 border-green-500/20',
  situational: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  mixed: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
};

const difficultyColors: Record<string, string> = {
  easy: 'text-green-400',
  medium: 'text-amber-400',
  hard: 'text-red-400',
};

export default function QuestionPanel({ question, evaluation, isLoading, phase, onNext }: Props) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-48 gap-3">
        <div className="animate-spin w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full" />
        <p className="text-gray-400 text-sm">
          {phase === 'EVALUATING' ? 'AI is evaluating your answer...' : 'Loading question...'}
        </p>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="flex flex-col items-center justify-center h-48 text-gray-500">
        <Brain className="w-12 h-12 mb-3 opacity-30" />
        <p>Waiting for question...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Question header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`text-xs px-2 py-1 rounded-full border capitalize ${categoryColors[question.category] || categoryColors.mixed}`}>
            {question.category}
          </span>
          <span className={`text-xs font-medium capitalize ${difficultyColors[question.difficulty] || 'text-gray-400'}`}>
            {question.difficulty}
          </span>
        </div>
        <span className="text-xs text-gray-500">
          Q{question.index + 1} of {question.total}
        </span>
      </div>

      {/* Question text */}
      <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20">
        <p className="text-white leading-relaxed font-medium">{question.text}</p>
      </div>

      {/* Evaluation result */}
      {evaluation && (
        <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3 animate-fade-in">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-300">Answer Score</span>
            <span className={`text-lg font-bold ${
              evaluation.score.overall >= 7 ? 'text-green-400' :
              evaluation.score.overall >= 5 ? 'text-amber-400' : 'text-red-400'
            }`}>
              {evaluation.score.overall}/10
            </span>
          </div>

          {/* Score breakdown */}
          <div className="grid grid-cols-3 gap-2">
            {['relevance', 'clarity', 'depth'].map((key) => (
              <div key={key} className="text-center">
                <div className="text-sm font-semibold">{evaluation.score[key as keyof typeof evaluation.score]}/10</div>
                <div className="text-xs text-gray-500 capitalize">{key}</div>
              </div>
            ))}
          </div>

          <p className="text-sm text-gray-300 leading-relaxed">{evaluation.feedback}</p>

          {onNext && (
            <button
              onClick={onNext}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 hover:bg-indigo-700 rounded-xl text-sm font-medium transition-colors"
            >
              Next Question <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
