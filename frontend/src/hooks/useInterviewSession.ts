import { useState, useCallback, useRef } from 'react';
import { interviewAPI } from '../utils/api';
import { useAppStore } from '../store';

export type InterviewPhase =
  | 'SETUP'
  | 'READY'
  | 'QUESTION'
  | 'ANSWERING'
  | 'EVALUATING'
  | 'COMPLETED';

interface SessionState {
  phase: InterviewPhase;
  currentQuestion: {
    text: string;
    category: string;
    difficulty: string;
    timeAllotted: number;
    index: number;
    total: number;
  } | null;
  evaluation: {
    score: { relevance: number; clarity: number; depth: number; overall: number };
    feedback: string;
    followUpQuestions: string[];
  } | null;
  isLoading: boolean;
  error: string | null;
}

interface UseInterviewSession {
  state: SessionState;
  startSession: () => Promise<void>;
  loadQuestion: (index: number) => Promise<void>;
  submitAnswer: (answer: string, answerType: string, timeTaken: number) => Promise<void>;
  nextQuestion: () => Promise<void>;
  completeInterview: (finalMetrics?: object) => Promise<void>;
}

export const useInterviewSession = (): UseInterviewSession => {
  const { currentInterview, currentQuestionIndex, setCurrentQuestionIndex, interviewMetrics } = useAppStore();

  const [state, setState] = useState<SessionState>({
    phase: 'SETUP',
    currentQuestion: null,
    evaluation: null,
    isLoading: false,
    error: null,
  });

  const answerStartTime = useRef<number>(0);

  const setPhase = (phase: InterviewPhase) => {
    setState((prev) => ({ ...prev, phase }));
  };

  const startSession = useCallback(async () => {
    if (!currentInterview) return;
    setState((prev) => ({ ...prev, phase: 'READY', isLoading: false }));
  }, [currentInterview]);

  const loadQuestion = useCallback(async (index: number) => {
    if (!currentInterview) return;
    setState((prev) => ({ ...prev, isLoading: true, error: null, evaluation: null }));

    try {
      const { data } = await interviewAPI.getQuestion(currentInterview._id, index);
      setState((prev) => ({
        ...prev,
        phase: 'QUESTION',
        currentQuestion: data.question,
        isLoading: false,
      }));
      answerStartTime.current = Date.now();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load question';
      setState((prev) => ({ ...prev, isLoading: false, error: msg }));
    }
  }, [currentInterview]);

  const submitAnswer = useCallback(async (
    answer: string,
    answerType: string,
    timeTaken: number
  ) => {
    if (!currentInterview || state.currentQuestion === null) return;

    setState((prev) => ({ ...prev, phase: 'EVALUATING', isLoading: true }));

    try {
      const { data } = await interviewAPI.submitAnswer(
        currentInterview._id,
        state.currentQuestion.index,
        {
          answer,
          answerType,
          timeTaken,
          metrics: interviewMetrics,
        }
      );

      setState((prev) => ({
        ...prev,
        phase: 'ANSWERING',
        evaluation: data.evaluation,
        isLoading: false,
      }));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to submit answer';
      setState((prev) => ({ ...prev, isLoading: false, error: msg, phase: 'QUESTION' }));
    }
  }, [currentInterview, state.currentQuestion, interviewMetrics]);

  const nextQuestion = useCallback(async () => {
    if (!currentInterview || !state.currentQuestion) return;
    const nextIndex = state.currentQuestion.index + 1;

    if (nextIndex >= state.currentQuestion.total) {
      setPhase('COMPLETED');
      return;
    }

    setCurrentQuestionIndex(nextIndex);
    await loadQuestion(nextIndex);
  }, [currentInterview, state.currentQuestion, setCurrentQuestionIndex, loadQuestion]);

  const completeInterview = useCallback(async (finalMetrics?: object) => {
    if (!currentInterview) return;
    setState((prev) => ({ ...prev, isLoading: true }));

    try {
      await interviewAPI.complete(currentInterview._id, {
        finalMetrics: finalMetrics || interviewMetrics,
      });
      setState((prev) => ({ ...prev, phase: 'COMPLETED', isLoading: false }));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to complete interview';
      setState((prev) => ({ ...prev, isLoading: false, error: msg }));
    }
  }, [currentInterview, interviewMetrics]);

  return { state, startSession, loadQuestion, submitAnswer, nextQuestion, completeInterview };
};
