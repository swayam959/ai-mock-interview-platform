const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  interviewId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Interview',
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  sections: {
    overview: {
      overallScore: { type: Number, default: 0 },
      readinessLevel: { type: String, default: 'Needs Improvement' },
      totalQuestions: { type: Number, default: 0 },
      answeredQuestions: { type: Number, default: 0 },
      averageAnswerScore: { type: Number, default: 0 },
      strengths: [{ type: String }],
      improvements: [{ type: String }],
      summary: { type: String, default: '' },
    },
    bodyLanguage: {
      score: { type: Number, default: 0 },
      postureScore: { type: Number, default: 0 },
      eyeContactScore: { type: Number, default: 0 },
      gestureScore: { type: Number, default: 0 },
      details: [{ metric: String, score: Number, feedback: String }],
      recommendations: [{ type: String }],
    },
    communication: {
      score: { type: Number, default: 0 },
      clarityScore: { type: Number, default: 0 },
      paceScore: { type: Number, default: 0 },
      vocabularyScore: { type: Number, default: 0 },
      fillerWordCount: { type: Number, default: 0 },
      wpm: { type: Number, default: 0 },
      fillerWords: [{ type: String }],
      details: [{ metric: String, score: Number, feedback: String }],
      recommendations: [{ type: String }],
    },
    technical: {
      score: { type: Number, default: 0 },
      accuracyScore: { type: Number, default: 0 },
      depthScore: { type: Number, default: 0 },
      problemSolvingScore: { type: Number, default: 0 },
      questionBreakdown: [{
        question: String,
        score: Number,
        feedback: String,
        category: String,
      }],
      recommendations: [{ type: String }],
    },
  },
  generatedAt: { type: Date, default: Date.now },
  pdfPath: { type: String, default: null },
});

module.exports = mongoose.model('Report', reportSchema);
