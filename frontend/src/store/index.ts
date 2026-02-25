import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Types
export interface User {
  _id: string;
  name: string;
  email: string;
  preferences?: {
    targetRole?: string;
    targetCompany?: string;
    experienceLevel?: string;
  };
}

export interface Resume {
  _id: string;
  originalFileName: string;
  status: 'processing' | 'completed' | 'failed';
  extractedData?: {
    name?: string;
    email?: string;
    skills?: string[];
    technicalSkills?: string[];
    experience?: Array<{ company: string; role: string; duration: string }>;
    education?: Array<{ institution: string; degree: string; year: string }>;
    projects?: Array<{ name: string; description: string; technologies: string[] }>;
    certifications?: Array<{ name: string; issuer: string }>;
    summary?: string;
    totalExperienceYears?: number;
  };
  atsScore?: {
    overall: number;
    keywordsMatch: number;
    formatScore: number;
    completenessScore: number;
    suggestions: string[];
  };
  createdAt?: string;
}

export interface Question {
  questionText: string;
  category: string;
  difficulty: string;
  timeAllotted: number;
  answered?: boolean;
}

export interface InterviewSettings {
  interviewType: 'technical' | 'hr' | 'behavioral' | 'mixed';
  companyStyle: 'google' | 'startup' | 'campus' | 'enterprise';
  duration: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  jobRole?: string;
  questionCount?: number;
}

export interface InterviewMetrics {
  bodyLanguage?: {
    postureScore: number;
    eyeContactScore: number;
    gestureScore: number;
    overallScore: number;
  };
  communication?: {
    clarityScore: number;
    paceScore: number;
    fillerWordCount: number;
    fillerWords: string[];
    wpm: number;
    vocabulary: number;
    overallScore: number;
  };
  confidence?: {
    score: number;
  };
}

export interface Interview {
  _id: string;
  settings: InterviewSettings;
  questions: Question[];
  overallScore?: number;
  readinessLevel?: string;
  status: 'setup' | 'active' | 'completed' | 'cancelled';
  createdAt?: string;
  completedAt?: string;
}

interface AppState {
  // Auth
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;

  // Resume
  resume: Resume | null;
  resumes: Resume[];

  // Interview
  currentInterview: Interview | null;
  currentQuestionIndex: number;
  interviewMetrics: InterviewMetrics;

  // Actions
  setUser: (user: User, token: string) => void;
  logout: () => void;
  setResume: (resume: Resume) => void;
  setResumes: (resumes: Resume[]) => void;
  setCurrentInterview: (interview: Interview | null) => void;
  setCurrentQuestionIndex: (index: number) => void;
  updateMetrics: (metrics: Partial<InterviewMetrics>) => void;
  resetInterview: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      token: null,
      isAuthenticated: false,
      resume: null,
      resumes: [],
      currentInterview: null,
      currentQuestionIndex: 0,
      interviewMetrics: {},

      // Auth actions
      setUser: (user, token) => {
        set({ user, token, isAuthenticated: true });
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          currentInterview: null,
          currentQuestionIndex: 0,
          interviewMetrics: {},
        });
      },

      // Resume actions
      setResume: (resume) => set({ resume }),
      setResumes: (resumes) => set({ resumes }),

      // Interview actions
      setCurrentInterview: (interview) => set({ currentInterview: interview }),
      setCurrentQuestionIndex: (index) => set({ currentQuestionIndex: index }),

      updateMetrics: (metrics) => {
        const current = get().interviewMetrics;
        set({
          interviewMetrics: {
            ...current,
            ...metrics,
            bodyLanguage: { ...current.bodyLanguage, ...metrics.bodyLanguage } as InterviewMetrics['bodyLanguage'],
            communication: { ...current.communication, ...metrics.communication } as InterviewMetrics['communication'],
            confidence: { ...current.confidence, ...metrics.confidence } as InterviewMetrics['confidence'],
          },
        });
      },

      resetInterview: () => {
        set({
          currentInterview: null,
          currentQuestionIndex: 0,
          interviewMetrics: {},
        });
      },
    }),
    {
      name: 'ai-interview-store',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
