const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  category: {
    type: String,
    enum: ['technical', 'behavioral', 'hr', 'situational', 'mixed'],
    default: 'mixed',
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium',
  },
  expectedAnswer: { type: String, default: '' },
  userAnswer: { type: String, default: '' },
  answerType: {
    type: String,
    enum: ['text', 'voice'],
    default: 'text',
  },
  timeAllotted: { type: Number, default: 120 },
  timeTaken: { type: Number, default: 0 },
  score: {
    relevance: { type: Number, default: 0, min: 0, max: 10 },
    clarity: { type: Number, default: 0, min: 0, max: 10 },
    depth: { type: Number, default: 0, min: 0, max: 10 },
    overall: { type: Number, default: 0, min: 0, max: 10 },
  },
  feedback: { type: String, default: '' },
  followUpQuestions: [{ type: String }],
  answered: { type: Boolean, default: false },
});

const metricsSchema = new mongoose.Schema({
  bodyLanguage: {
    postureScore: { type: Number, default: 0, min: 0, max: 100 },
    eyeContactScore: { type: Number, default: 0, min: 0, max: 100 },
    gestureScore: { type: Number, default: 0, min: 0, max: 100 },
    overallScore: { type: Number, default: 0, min: 0, max: 100 },
    feedback: { type: String, default: '' },
  },
  communication: {
    clarityScore: { type: Number, default: 0, min: 0, max: 100 },
    paceScore: { type: Number, default: 0, min: 0, max: 100 },
    fillerWordCount: { type: Number, default: 0 },
    fillerWords: [{ type: String }],
    wpm: { type: Number, default: 0 },
    vocabulary: { type: Number, default: 0, min: 0, max: 100 },
    overallScore: { type: Number, default: 0, min: 0, max: 100 },
    feedback: { type: String, default: '' },
  },
  technical: {
    accuracyScore: { type: Number, default: 0, min: 0, max: 100 },
    depthScore: { type: Number, default: 0, min: 0, max: 100 },
    problemSolvingScore: { type: Number, default: 0, min: 0, max: 100 },
    overallScore: { type: Number, default: 0, min: 0, max: 100 },
    feedback: { type: String, default: '' },
  },
  confidence: {
    score: { type: Number, default: 0, min: 0, max: 100 },
    feedback: { type: String, default: '' },
  },
});

const interviewSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  resumeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Resume',
    default: null,
  },
  settings: {
    interviewType: {
      type: String,
      enum: ['technical', 'hr', 'behavioral', 'mixed'],
      default: 'mixed',
    },
    companyStyle: {
      type: String,
      enum: ['google', 'startup', 'campus', 'enterprise'],
      default: 'startup',
    },
    duration: { type: Number, default: 15 },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'intermediate',
    },
    jobRole: { type: String, default: '' },
    focusAreas: [{ type: String }],
  },
  questions: [questionSchema],
  metrics: metricsSchema,
  overallScore: { type: Number, default: 0, min: 0, max: 100 },
  readinessLevel: {
    type: String,
    enum: ['Not Ready', 'Needs Improvement', 'Almost Ready', 'Interview Ready', 'Excellent'],
    default: 'Needs Improvement',
  },
  status: {
    type: String,
    enum: ['setup', 'active', 'completed', 'cancelled'],
    default: 'setup',
  },
  startedAt: { type: Date, default: null },
  completedAt: { type: Date, default: null },
  duration: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Interview', interviewSchema);
