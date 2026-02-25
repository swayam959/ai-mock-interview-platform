const Interview = require('../models/Interview');
const Report = require('../models/Report');
const scoreCalculator = require('../services/scoreCalculator');

// POST /api/report/generate/:interviewId
const generate = async (req, res) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.interviewId,
      userId: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    if (interview.status !== 'completed') {
      return res.status(400).json({ success: false, message: 'Interview not completed yet' });
    }

    const reportData = scoreCalculator.generateDetailedReport(interview);

    const report = await Report.findOneAndUpdate(
      { interviewId: interview._id, userId: req.user._id },
      { ...reportData, interviewId: interview._id, userId: req.user._id, generatedAt: new Date() },
      { upsert: true, new: true }
    );

    res.json({ success: true, report });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/report/:interviewId
const get = async (req, res) => {
  try {
    let report = await Report.findOne({
      interviewId: req.params.interviewId,
      userId: req.user._id,
    });

    if (!report) {
      // Auto-generate if not exists
      const interview = await Interview.findOne({
        _id: req.params.interviewId,
        userId: req.user._id,
        status: 'completed',
      });

      if (!interview) {
        return res.status(404).json({ success: false, message: 'Report not found' });
      }

      const reportData = scoreCalculator.generateDetailedReport(interview);
      report = await Report.create({
        ...reportData,
        interviewId: interview._id,
        userId: req.user._id,
      });
    }

    res.json({ success: true, report });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { generate, get };
