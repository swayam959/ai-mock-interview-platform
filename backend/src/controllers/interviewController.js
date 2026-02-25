const Interview = require('../models/Interview');
const Resume = require('../models/Resume');
const User = require('../models/User');
const openaiService = require('../services/openaiService');
const scoreCalculator = require('../services/scoreCalculator');

// POST /api/interview/create
const create = async (req, res) => {
  try {
    const { resumeId, settings } = req.body;

    let resumeData = null;
    if (resumeId) {
      resumeData = await Resume.findOne({ _id: resumeId, userId: req.user._id });
    }

    // Generate questions based on settings and resume
    const questions = await openaiService.generateQuestions({
      settings,
      resumeData: resumeData ? resumeData.extractedData : null,
    });

    const interview = await Interview.create({
      userId: req.user._id,
      resumeId: resumeId || null,
      settings,
      questions,
      status: 'setup',
    });

    await User.findByIdAndUpdate(req.user._id, {
      $push: { interviewHistory: interview._id },
    });

    res.status(201).json({ success: true, interview });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/interview/:id/question/:index
const getQuestion = async (req, res) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    const questionIndex = parseInt(req.params.index) || 0;
    if (questionIndex >= interview.questions.length) {
      return res.status(400).json({ success: false, message: 'Question index out of range' });
    }

    // Start interview if first question
    if (questionIndex === 0 && interview.status === 'setup') {
      interview.status = 'active';
      interview.startedAt = new Date();
      await interview.save();
    }

    const question = interview.questions[questionIndex];
    res.json({
      success: true,
      question: {
        index: questionIndex,
        total: interview.questions.length,
        text: question.questionText,
        category: question.category,
        difficulty: question.difficulty,
        timeAllotted: question.timeAllotted,
        answered: question.answered,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/interview/:id/answer/:index
const submitAnswer = async (req, res) => {
  try {
    const { answer, answerType, timeTaken, metrics } = req.body;

    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    const questionIndex = parseInt(req.params.index);
    if (questionIndex >= interview.questions.length) {
      return res.status(400).json({ success: false, message: 'Invalid question index' });
    }

    // Evaluate answer using AI
    const question = interview.questions[questionIndex];
    const evaluation = await openaiService.evaluateAnswer({
      question: question.questionText,
      answer,
      category: question.category,
      jobRole: interview.settings.jobRole || 'Software Engineer',
    });

    // Update question
    interview.questions[questionIndex].userAnswer = answer;
    interview.questions[questionIndex].answerType = answerType || 'text';
    interview.questions[questionIndex].timeTaken = timeTaken || 0;
    interview.questions[questionIndex].score = evaluation.score;
    interview.questions[questionIndex].feedback = evaluation.feedback;
    interview.questions[questionIndex].followUpQuestions = evaluation.followUpQuestions || [];
    interview.questions[questionIndex].answered = true;

    // Update real-time metrics if provided
    if (metrics) {
      interview.metrics = scoreCalculator.mergeMetrics(interview.metrics || {}, metrics);
    }

    await interview.save();

    // Emit real-time update
    if (req.io) {
      req.io.to(`interview-${interview._id}`).emit('answer-evaluated', {
        questionIndex,
        score: evaluation.score,
        feedback: evaluation.feedback,
      });
    }

    res.json({
      success: true,
      evaluation: {
        score: evaluation.score,
        feedback: evaluation.feedback,
        followUpQuestions: evaluation.followUpQuestions,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/interview/:id/complete
const complete = async (req, res) => {
  try {
    const { finalMetrics } = req.body;

    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    if (finalMetrics) {
      interview.metrics = finalMetrics;
    }

    // Calculate overall score
    const { overallScore, readinessLevel } = scoreCalculator.calculateOverallScore(interview);
    interview.overallScore = overallScore;
    interview.readinessLevel = readinessLevel;
    interview.status = 'completed';
    interview.completedAt = new Date();

    if (interview.startedAt) {
      interview.duration = Math.round((interview.completedAt - interview.startedAt) / 1000 / 60);
    }

    await interview.save();

    res.json({
      success: true,
      interview: {
        _id: interview._id,
        overallScore,
        readinessLevel,
        status: interview.status,
        completedAt: interview.completedAt,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/interview/:id
const getInterview = async (req, res) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).populate('resumeId', 'originalFileName extractedData');

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    res.json({ success: true, interview });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/interview
const getAll = async (req, res) => {
  try {
    const interviews = await Interview.find({ userId: req.user._id })
      .select('settings overallScore readinessLevel status createdAt completedAt duration')
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({ success: true, interviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/interview/:id/report
const getReport = async (req, res) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).populate('resumeId', 'originalFileName extractedData');

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    const report = scoreCalculator.generateDetailedReport(interview);
    res.json({ success: true, report });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { create, getQuestion, submitAnswer, complete, getInterview, getAll, getReport };
