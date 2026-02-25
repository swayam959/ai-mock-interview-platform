const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  originalFileName: {
    type: String,
    required: true,
  },
  filePath: {
    type: String,
    required: true,
  },
  fileSize: {
    type: Number,
    default: 0,
  },
  rawText: {
    type: String,
    default: '',
  },
  extractedData: {
    name: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    location: { type: String, default: '' },
    summary: { type: String, default: '' },
    skills: [{ type: String }],
    technicalSkills: [{ type: String }],
    softSkills: [{ type: String }],
    experience: [{
      company: String,
      role: String,
      duration: String,
      description: String,
      startDate: String,
      endDate: String,
    }],
    education: [{
      institution: String,
      degree: String,
      field: String,
      year: String,
      gpa: String,
    }],
    projects: [{
      name: String,
      description: String,
      technologies: [String],
      link: String,
    }],
    certifications: [{
      name: String,
      issuer: String,
      year: String,
    }],
    languages: [{ type: String }],
    totalExperienceYears: { type: Number, default: 0 },
  },
  atsScore: {
    overall: { type: Number, default: 0, min: 0, max: 100 },
    keywordsMatch: { type: Number, default: 0, min: 0, max: 100 },
    formatScore: { type: Number, default: 0, min: 0, max: 100 },
    completenessScore: { type: Number, default: 0, min: 0, max: 100 },
    suggestions: [{ type: String }],
  },
  status: {
    type: String,
    enum: ['processing', 'completed', 'failed'],
    default: 'processing',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Resume', resumeSchema);
