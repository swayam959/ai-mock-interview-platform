const express = require('express');
const router = express.Router();
const Interview = require('../models/Interview');
const Resume = require('../models/Resume');
const auth = require('../middleware/auth');

// GET /api/dashboard/stats
router.get('/stats', auth, async (req, res) => {
  try {
    const userId = req.user._id;

    const [totalInterviews, completedInterviews, resumes] = await Promise.all([
      Interview.countDocuments({ userId }),
      Interview.find({ userId, status: 'completed' }).select('overallScore createdAt').sort({ createdAt: 1 }),
      Resume.countDocuments({ userId }),
    ]);

    const avgScore = completedInterviews.length > 0
      ? Math.round(completedInterviews.reduce((sum, i) => sum + (i.overallScore || 0), 0) / completedInterviews.length)
      : 0;

    // Calculate improvement trend (compare last 3 vs previous 3)
    let trend = 0;
    if (completedInterviews.length >= 2) {
      const recent = completedInterviews.slice(-3);
      const previous = completedInterviews.slice(-6, -3);
      if (previous.length > 0) {
        const recentAvg = recent.reduce((s, i) => s + i.overallScore, 0) / recent.length;
        const prevAvg = previous.reduce((s, i) => s + i.overallScore, 0) / previous.length;
        trend = Math.round(recentAvg - prevAvg);
      }
    }

    // Score history for chart
    const scoreHistory = completedInterviews.slice(-10).map((i) => ({
      date: i.createdAt.toISOString().split('T')[0],
      score: i.overallScore || 0,
    }));

    res.json({
      success: true,
      stats: {
        totalInterviews,
        completedInterviews: completedInterviews.length,
        averageScore: avgScore,
        improvementTrend: trend,
        totalResumes: resumes,
        scoreHistory,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/dashboard/recent
router.get('/recent', auth, async (req, res) => {
  try {
    const interviews = await Interview.find({ userId: req.user._id })
      .select('settings overallScore readinessLevel status createdAt completedAt duration')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({ success: true, interviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
