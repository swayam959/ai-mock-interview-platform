const calculateOverallScore = (interview) => {
  const questions = interview.questions || [];
  const answeredQuestions = questions.filter((q) => q.answered);

  let technicalScore = 0;
  let communicationScore = 0;
  let bodyLanguageScore = 0;
  let confidenceScore = 0;

  // Calculate technical score from question scores
  if (answeredQuestions.length > 0) {
    const avgQuestionScore = answeredQuestions.reduce((sum, q) => {
      return sum + (q.score?.overall || 0);
    }, 0) / answeredQuestions.length;
    technicalScore = (avgQuestionScore / 10) * 100;
  }

  // Get metrics scores
  const metrics = interview.metrics || {};
  if (metrics.communication) {
    communicationScore = metrics.communication.overallScore || 65;
  } else {
    communicationScore = 65;
  }

  if (metrics.bodyLanguage) {
    bodyLanguageScore = metrics.bodyLanguage.overallScore || 70;
  } else {
    bodyLanguageScore = 70;
  }

  if (metrics.confidence) {
    confidenceScore = metrics.confidence.score || 65;
  } else {
    confidenceScore = 65;
  }

  // Weighted average
  const weights = {
    technical: 0.40,
    communication: 0.25,
    bodyLanguage: 0.20,
    confidence: 0.15,
  };

  let overallScore = Math.round(
    technicalScore * weights.technical +
    communicationScore * weights.communication +
    bodyLanguageScore * weights.bodyLanguage +
    confidenceScore * weights.confidence
  );

  overallScore = Math.max(0, Math.min(100, overallScore));

  const readinessLevel = calculateReadinessLevel(overallScore);

  return { overallScore, readinessLevel };
};

const calculateReadinessLevel = (score) => {
  if (score >= 85) return 'Excellent';
  if (score >= 70) return 'Interview Ready';
  if (score >= 55) return 'Almost Ready';
  if (score >= 40) return 'Needs Improvement';
  return 'Not Ready';
};

const calculateATSScore = (extractedData, rawText) => {
  let keywordsMatch = 0;
  let formatScore = 0;
  let completenessScore = 0;
  const suggestions = [];

  // Keywords match score
  const skillCount = (extractedData.skills || []).length;
  keywordsMatch = Math.min(100, skillCount * 6);

  // Format score
  const hasEmail = !!extractedData.email;
  const hasPhone = !!extractedData.phone;
  const hasName = !!extractedData.name;
  formatScore = (hasEmail ? 33 : 0) + (hasPhone ? 33 : 0) + (hasName ? 34 : 0);

  // Completeness score
  const sections = {
    summary: extractedData.summary ? 15 : 0,
    skills: skillCount >= 5 ? 20 : skillCount * 4,
    experience: (extractedData.experience || []).length > 0 ? 25 : 0,
    education: (extractedData.education || []).length > 0 ? 20 : 0,
    projects: (extractedData.projects || []).length > 0 ? 10 : 0,
    certifications: (extractedData.certifications || []).length > 0 ? 10 : 0,
  };
  completenessScore = Object.values(sections).reduce((a, b) => a + b, 0);

  // Suggestions
  if (!extractedData.summary) suggestions.push('Add a professional summary section');
  if (skillCount < 8) suggestions.push('Add more technical skills (aim for 8-15 skills)');
  if ((extractedData.experience || []).length === 0) suggestions.push('Include work experience or internships');
  if ((extractedData.projects || []).length === 0) suggestions.push('Add personal or academic projects');
  if (!extractedData.email) suggestions.push('Add contact email');
  if ((extractedData.certifications || []).length === 0) suggestions.push('Consider adding certifications');
  if (rawText.length < 500) suggestions.push('Resume appears too short, add more details');

  const overall = Math.round((keywordsMatch * 0.3 + formatScore * 0.3 + completenessScore * 0.4));

  return {
    overall: Math.min(100, overall),
    keywordsMatch: Math.min(100, keywordsMatch),
    formatScore,
    completenessScore: Math.min(100, completenessScore),
    suggestions,
  };
};

const mergeMetrics = (existing, incoming) => {
  return {
    bodyLanguage: { ...existing.bodyLanguage, ...incoming.bodyLanguage },
    communication: { ...existing.communication, ...incoming.communication },
    technical: { ...existing.technical, ...incoming.technical },
    confidence: { ...existing.confidence, ...incoming.confidence },
  };
};

const generateDetailedReport = (interview) => {
  const { overallScore, readinessLevel } = calculateOverallScore(interview);
  const questions = interview.questions || [];
  const answeredQuestions = questions.filter((q) => q.answered);
  const metrics = interview.metrics || {};

  const avgAnswerScore = answeredQuestions.length > 0
    ? Math.round(answeredQuestions.reduce((sum, q) => sum + (q.score?.overall || 0), 0) / answeredQuestions.length * 10)
    : 0;

  // Body language section
  const bodyLanguage = {
    score: metrics.bodyLanguage?.overallScore || 70,
    postureScore: metrics.bodyLanguage?.postureScore || 72,
    eyeContactScore: metrics.bodyLanguage?.eyeContactScore || 68,
    gestureScore: metrics.bodyLanguage?.gestureScore || 65,
    details: [
      { metric: 'Posture', score: metrics.bodyLanguage?.postureScore || 72, feedback: 'Maintain upright posture throughout' },
      { metric: 'Eye Contact', score: metrics.bodyLanguage?.eyeContactScore || 68, feedback: 'Maintain consistent eye contact with camera' },
      { metric: 'Gestures', score: metrics.bodyLanguage?.gestureScore || 65, feedback: 'Use purposeful hand gestures to emphasize points' },
    ],
    recommendations: [
      'Sit up straight and maintain good posture',
      'Look directly at the camera, not the screen',
      'Use natural hand gestures while speaking',
      'Avoid fidgeting or excessive movements',
    ],
  };

  // Communication section
  const communication = {
    score: metrics.communication?.overallScore || 68,
    clarityScore: metrics.communication?.clarityScore || 70,
    paceScore: metrics.communication?.paceScore || 65,
    vocabularyScore: metrics.communication?.vocabulary || 72,
    fillerWordCount: metrics.communication?.fillerWordCount || 8,
    wpm: metrics.communication?.wpm || 145,
    fillerWords: metrics.communication?.fillerWords || ['um', 'uh', 'like'],
    details: [
      { metric: 'Clarity', score: metrics.communication?.clarityScore || 70, feedback: 'Speak clearly and enunciate words' },
      { metric: 'Pace', score: metrics.communication?.paceScore || 65, feedback: 'Maintain a conversational pace (120-150 WPM)' },
      { metric: 'Vocabulary', score: metrics.communication?.vocabulary || 72, feedback: 'Use professional and technical vocabulary' },
    ],
    recommendations: [
      'Practice reducing filler words (um, uh, like)',
      'Speak at a moderate pace for clarity',
      'Use the STAR method for behavioral questions',
      'Pause briefly before answering to collect thoughts',
    ],
  };

  // Technical section
  const questionBreakdown = answeredQuestions.map((q) => ({
    question: q.questionText,
    score: (q.score?.overall || 0) * 10,
    feedback: q.feedback || 'Good effort, continue practicing',
    category: q.category,
  }));

  const technical = {
    score: metrics.technical?.overallScore || (avgAnswerScore),
    accuracyScore: metrics.technical?.accuracyScore || avgAnswerScore,
    depthScore: metrics.technical?.depthScore || Math.max(0, avgAnswerScore - 5),
    problemSolvingScore: metrics.technical?.problemSolvingScore || avgAnswerScore,
    questionBreakdown,
    recommendations: [
      'Practice coding problems on LeetCode and HackerRank',
      'Review system design fundamentals',
      'Study common algorithms and data structures',
      'Prepare concrete examples for behavioral questions',
    ],
  };

  const strengths = [];
  const improvements = [];

  if (overallScore >= 70) strengths.push('Strong overall performance');
  if (bodyLanguage.score >= 70) strengths.push('Good body language and professional presence');
  if (communication.score >= 70) strengths.push('Clear and articulate communication');
  if (technical.score >= 70) strengths.push('Solid technical knowledge');
  if (communication.fillerWordCount < 5) strengths.push('Minimal use of filler words');

  if (bodyLanguage.score < 70) improvements.push('Work on maintaining better posture and eye contact');
  if (communication.score < 70) improvements.push('Reduce filler words and improve speaking pace');
  if (technical.score < 70) improvements.push('Deepen technical knowledge and practice more problems');
  if (answeredQuestions.length < questions.length) improvements.push('Aim to answer all questions within the time limit');

  return {
    sections: {
      overview: {
        overallScore,
        readinessLevel,
        totalQuestions: questions.length,
        answeredQuestions: answeredQuestions.length,
        averageAnswerScore: avgAnswerScore,
        strengths,
        improvements,
        summary: `You scored ${overallScore}/100 in this interview session. ${readinessLevel === 'Excellent' ? 'Outstanding performance!' : readinessLevel === 'Interview Ready' ? 'You are ready for real interviews.' : 'Keep practicing to improve your readiness.'}`,
      },
      bodyLanguage,
      communication,
      technical,
    },
  };
};

module.exports = {
  calculateOverallScore,
  calculateReadinessLevel,
  calculateATSScore,
  mergeMetrics,
  generateDetailedReport,
};
