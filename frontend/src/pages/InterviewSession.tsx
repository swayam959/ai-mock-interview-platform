import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle, AlertTriangle } from 'lucide-react';
import { useAppStore } from '../store';
import { interviewAPI } from '../utils/api';
import { useInterviewSession } from '../hooks/useInterviewSession';
import { usePoseDetection } from '../hooks/usePoseDetection';
import { useVoiceAnalysis } from '../hooks/useVoiceAnalysis';
import WebcamAnalysis from '../components/interview/WebcamAnalysis';
import QuestionPanel from '../components/interview/QuestionPanel';
import TimerCountdown from '../components/interview/TimerCountdown';
import RealtimeMetrics from '../components/interview/RealtimeMetrics';
import AnswerInput from '../components/interview/AnswerInput';

export default function InterviewSession() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentInterview, setCurrentInterview, updateMetrics } = useAppStore();
  const { state, startSession, loadQuestion, submitAnswer, nextQuestion, completeInterview } = useInterviewSession();

  const [webcamActive, setWebcamActive] = useState(false);
  const [answerStartTime, setAnswerStartTime] = useState(Date.now());
  const [isCompleting, setIsCompleting] = useState(false);

  const poseMetrics = usePoseDetection(webcamActive);
  const { wpm, fillerWordCount, clarityScore, paceScore } = useVoiceAnalysis();

  // Sync metrics to store
  useEffect(() => {
    updateMetrics({
      bodyLanguage: {
        postureScore: poseMetrics.postureScore,
        eyeContactScore: poseMetrics.eyeContactScore,
        gestureScore: poseMetrics.gestureScore,
        overallScore: poseMetrics.overallScore,
      },
      communication: {
        wpm,
        fillerWordCount,
        fillerWords: [],
        clarityScore,
        paceScore,
        vocabulary: clarityScore,
        overallScore: Math.round((clarityScore + paceScore) / 2),
      },
    });
  }, [poseMetrics, wpm, fillerWordCount, clarityScore, paceScore]);

  // Load interview on mount
  useEffect(() => {
    const initInterview = async () => {
      if (!id) return;

      if (!currentInterview || currentInterview._id !== id) {
        try {
          const { data } = await interviewAPI.getById(id);
          setCurrentInterview(data.interview);
        } catch {
          navigate('/dashboard');
          return;
        }
      }
      await startSession();
    };
    initInterview();
  }, [id]);

  // When READY, load first question
  useEffect(() => {
    if (state.phase === 'READY') {
      loadQuestion(0);
      setAnswerStartTime(Date.now());
    }
  }, [state.phase]);

  // Update answer start time when new question loads
  useEffect(() => {
    if (state.phase === 'QUESTION') {
      setAnswerStartTime(Date.now());
    }
  }, [state.phase, state.currentQuestion?.index]);

  // Auto-complete when all questions answered
  useEffect(() => {
    if (state.phase === 'COMPLETED' && !isCompleting) {
      handleComplete();
    }
  }, [state.phase]);

  const handleSubmitAnswer = async (answer: string, answerType: string, timeTaken: number) => {
    await submitAnswer(answer, answerType, timeTaken);
  };

  const handleNext = async () => {
    await nextQuestion();
  };

  const handleComplete = async () => {
    if (isCompleting) return;
    setIsCompleting(true);
    await completeInterview();
    navigate(`/interview/${id}/report`);
  };

  const handleTimeUp = () => {
    if (state.phase === 'QUESTION' || state.phase === 'ANSWERING') {
      // Submit empty or partial answer
      handleSubmitAnswer('Time expired - no answer provided', 'text', state.currentQuestion?.timeAllotted || 120);
    }
  };

  if (state.phase === 'SETUP') {
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-400">Setting up your interview...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F172A] text-white">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0F172A]/95 backdrop-blur border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="text-gray-400 hover:text-white transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <span className="font-medium text-sm">
              {currentInterview?.settings.interviewType?.toUpperCase()} Interview
            </span>
          </div>

          {state.currentQuestion && (
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-500">
                Question {state.currentQuestion.index + 1}/{state.currentQuestion.total}
              </span>
              <div className="flex gap-1">
                {Array.from({ length: state.currentQuestion.total }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-2 h-2 rounded-full ${
                      i < state.currentQuestion!.index ? 'bg-green-400' :
                      i === state.currentQuestion!.index ? 'bg-indigo-400' : 'bg-white/10'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          <button
            onClick={handleComplete}
            disabled={isCompleting}
            className="flex items-center gap-2 px-3 py-1.5 text-xs border border-white/10 hover:border-amber-500/40 hover:text-amber-400 rounded-lg transition-all"
          >
            <CheckCircle className="w-3.5 h-3.5" />
            End Interview
          </button>
        </div>
      </nav>

      <div className="pt-14 h-screen flex overflow-hidden">
        {/* Left: Webcam + Metrics Sidebar */}
        <div className="w-72 flex-shrink-0 border-r border-white/5 flex flex-col overflow-y-auto">
          <div className="p-4 space-y-4">
            {/* Webcam */}
            <WebcamAnalysis onStreamReady={() => setWebcamActive(true)} />

            {/* Timer */}
            {state.currentQuestion && (
              <div className="flex justify-center">
                <TimerCountdown
                  duration={state.currentQuestion.timeAllotted || 120}
                  isActive={state.phase === 'QUESTION'}
                  onTimeUp={handleTimeUp}
                />
              </div>
            )}

            {/* Real-time metrics */}
            <div className="glass rounded-xl p-4">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Live Analysis
              </h3>
              <RealtimeMetrics
                poseMetrics={poseMetrics}
                voiceMetrics={{ wpm, fillerWordCount, clarityScore, paceScore }}
              />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto p-6 space-y-6">

            {state.error && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                {state.error}
              </div>
            )}

            {/* Question Panel */}
            <div className="glass rounded-2xl p-6">
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
                Current Question
              </h2>
              <QuestionPanel
                question={state.currentQuestion}
                evaluation={state.evaluation}
                isLoading={state.isLoading && state.phase !== 'ANSWERING'}
                phase={state.phase}
                onNext={state.evaluation ? handleNext : undefined}
              />
            </div>

            {/* Answer Input - only show when question is loaded and not yet evaluated */}
            {state.phase === 'QUESTION' && state.currentQuestion && !state.evaluation && (
              <div className="glass rounded-2xl p-6">
                <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
                  Your Answer
                </h2>
                <AnswerInput
                  onSubmit={handleSubmitAnswer}
                  isDisabled={state.isLoading || (state.phase as string) === 'EVALUATING'}
                  startTime={answerStartTime}
                />
              </div>
            )}

            {/* Complete interview button */}
            {state.phase !== 'COMPLETED' && state.currentQuestion && (
              <div className="flex justify-end">
                <button
                  onClick={handleComplete}
                  disabled={isCompleting}
                  className="px-6 py-2.5 bg-green-600/20 hover:bg-green-600/30 border border-green-500/30 text-green-400 rounded-xl text-sm font-medium transition-all"
                >
                  {isCompleting ? 'Finishing...' : 'Finish & Get Report'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
