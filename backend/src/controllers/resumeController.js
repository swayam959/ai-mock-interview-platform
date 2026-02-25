const path = require('path');
const fs = require('fs');
const Resume = require('../models/Resume');
const User = require('../models/User');
const resumeParser = require('../services/resumeParser');
const scoreCalculator = require('../services/scoreCalculator');

// POST /api/resume/upload
const upload = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const resume = await Resume.create({
      userId: req.user._id,
      originalFileName: req.file.originalname,
      filePath: req.file.path,
      fileSize: req.file.size,
      status: 'processing',
    });

    // Add resume to user's list
    await User.findByIdAndUpdate(req.user._id, {
      $push: { resumes: resume._id },
    });

    // Parse resume asynchronously
    (async () => {
      try {
        const rawText = await resumeParser.parsePDF(req.file.path);
        const extractedData = resumeParser.extractSkills(rawText);
        const atsScore = scoreCalculator.calculateATSScore(extractedData, rawText);

        await Resume.findByIdAndUpdate(resume._id, {
          rawText,
          extractedData,
          atsScore,
          status: 'completed',
        });

        if (req.io) {
          req.io.to(`user-${req.user._id}`).emit('resume-parsed', {
            resumeId: resume._id,
            extractedData,
            atsScore,
          });
        }
      } catch (parseErr) {
        console.error('Resume parse error:', parseErr);
        await Resume.findByIdAndUpdate(resume._id, { status: 'failed' });
      }
    })();

    res.status(201).json({
      success: true,
      message: 'Resume uploaded and being processed',
      resume: {
        _id: resume._id,
        originalFileName: resume.originalFileName,
        status: resume.status,
        createdAt: resume.createdAt,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/resume/:id
const getResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    res.json({ success: true, resume });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/resume
const getAllResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user._id })
      .select('originalFileName atsScore status createdAt fileSize extractedData.skills')
      .sort({ createdAt: -1 });

    res.json({ success: true, resumes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/resume/:id/suggestions
const getSuggestions = async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    const suggestions = resume.atsScore.suggestions || [];
    const improvements = [];

    if (!resume.extractedData.summary) {
      improvements.push('Add a professional summary to increase ATS score');
    }
    if (resume.extractedData.skills.length < 5) {
      improvements.push('Add more skills relevant to your target role');
    }
    if (!resume.extractedData.certifications || resume.extractedData.certifications.length === 0) {
      improvements.push('Consider adding relevant certifications');
    }
    if (resume.extractedData.experience.length === 0) {
      improvements.push('Add work experience or internship details');
    }

    res.json({
      success: true,
      suggestions: [...suggestions, ...improvements],
      atsScore: resume.atsScore,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/resume/:id
const deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    if (resume.filePath && fs.existsSync(resume.filePath)) {
      fs.unlinkSync(resume.filePath);
    }

    await Resume.findByIdAndDelete(req.params.id);
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { resumes: req.params.id },
    });

    res.json({ success: true, message: 'Resume deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { upload, getResume, getAllResumes, getSuggestions, deleteResume };
