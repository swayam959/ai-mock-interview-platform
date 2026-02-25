const OpenAI = require('openai');

let openaiClient = null;

const getClient = () => {
  if (!openaiClient && process.env.OPENAI_API_KEY) {
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openaiClient;
};

// Generate mock questions when no API key is available
const getMockQuestions = (settings) => {
  const questionBank = {
    technical: [
      { text: 'Explain the difference between var, let, and const in JavaScript.', category: 'technical' },
      { text: 'What is the time complexity of binary search?', category: 'technical' },
      { text: 'Describe the SOLID principles in software engineering.', category: 'technical' },
      { text: 'How does garbage collection work in modern programming languages?', category: 'technical' },
      { text: 'What is the difference between REST and GraphQL?', category: 'technical' },
    ],
    behavioral: [
      { text: 'Tell me about a time you faced a challenging technical problem and how you solved it.', category: 'behavioral' },
      { text: 'Describe a situation where you had to work with a difficult team member.', category: 'behavioral' },
      { text: 'How do you prioritize tasks when facing multiple deadlines?', category: 'behavioral' },
      { text: 'Tell me about a project you are most proud of.', category: 'behavioral' },
    ],
    hr: [
      { text: 'Tell me about yourself and your background.', category: 'hr' },
      { text: 'Why are you interested in this position?', category: 'hr' },
      { text: 'Where do you see yourself in 5 years?', category: 'hr' },
      { text: 'What are your greatest strengths and weaknesses?', category: 'hr' },
    ],
    mixed: [
      { text: 'Walk me through your most recent project.', category: 'mixed' },
      { text: 'How do you stay updated with the latest technology trends?', category: 'mixed' },
      { text: 'Describe your ideal work environment.', category: 'mixed' },
      { text: 'How do you handle code reviews and feedback?', category: 'mixed' },
    ],
  };

  const type = settings?.interviewType || 'mixed';
  const pool = questionBank[type] || questionBank.mixed;
  const count = Math.min(settings?.questionCount || 5, pool.length);

  return pool.slice(0, count).map((q, i) => ({
    questionText: q.text,
    category: q.category,
    difficulty: settings?.difficulty === 'advanced' ? 'hard' : settings?.difficulty === 'beginner' ? 'easy' : 'medium',
    timeAllotted: 120,
    expectedAnswer: '',
    answered: false,
  }));
};

const generateQuestions = async ({ settings, resumeData }) => {
  const client = getClient();

  if (!client) {
    console.log('No OpenAI API key - using mock questions');
    return getMockQuestions(settings);
  }

  try {
    const resumeContext = resumeData
      ? `Skills: ${(resumeData.skills || []).join(', ')}. Experience: ${
          (resumeData.experience || []).map((e) => `${e.role} at ${e.company}`).join(', ')
        }.`
      : '';

    const prompt = `Generate ${settings.questionCount || 5} interview questions for a ${
      settings.difficulty || 'intermediate'
    } level ${settings.interviewType || 'mixed'} interview. 
Company style: ${settings.companyStyle || 'startup'}. 
Job role: ${settings.jobRole || 'Software Engineer'}.
${resumeContext ? `Candidate background: ${resumeContext}` : ''}

Return a JSON array with objects having these fields:
- questionText: string
- category: "technical" | "behavioral" | "hr" | "situational"
- difficulty: "easy" | "medium" | "hard"
- timeAllotted: number (seconds, 60-180)
- expectedAnswer: string (brief guidance)

Only return the JSON array, no other text.`;

    const response = await client.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 2000,
    });

    const content = response.choices[0].message.content.trim();
    const questions = JSON.parse(content);

    return questions.map((q) => ({
      questionText: q.questionText,
      category: q.category || 'mixed',
      difficulty: q.difficulty || 'medium',
      timeAllotted: q.timeAllotted || 120,
      expectedAnswer: q.expectedAnswer || '',
      answered: false,
    }));
  } catch (err) {
    console.error('OpenAI generateQuestions error:', err.message);
    return getMockQuestions(settings);
  }
};

const evaluateAnswer = async ({ question, answer, category, jobRole }) => {
  const client = getClient();

  if (!client || !answer || answer.trim().length < 5) {
    return {
      score: { relevance: 5, clarity: 5, depth: 5, overall: 5 },
      feedback: 'Answer submitted. Keep practicing to improve your responses.',
      followUpQuestions: ['Can you elaborate on that point?', 'What was the outcome?'],
    };
  }

  try {
    const prompt = `Evaluate this interview answer for the role of ${jobRole || 'Software Engineer'}.

Question: ${question}
Category: ${category}
Answer: ${answer}

Provide a JSON response with:
- score: { relevance: 0-10, clarity: 0-10, depth: 0-10, overall: 0-10 }
- feedback: string (2-3 sentences of constructive feedback)
- followUpQuestions: string[] (2 follow-up questions)

Only return the JSON, no other text.`;

    const response = await client.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.5,
      max_tokens: 500,
    });

    const content = response.choices[0].message.content.trim();
    return JSON.parse(content);
  } catch (err) {
    console.error('OpenAI evaluateAnswer error:', err.message);
    const wordCount = answer.split(' ').length;
    const baseScore = Math.min(10, Math.max(3, Math.floor(wordCount / 20)));
    return {
      score: { relevance: baseScore, clarity: baseScore, depth: baseScore - 1, overall: baseScore },
      feedback: 'Good attempt! Focus on providing specific examples and quantifiable results in your answers.',
      followUpQuestions: ['Can you provide a specific example?', 'What were the measurable outcomes?'],
    };
  }
};

const generateFollowUp = async ({ question, answer, context }) => {
  const client = getClient();

  if (!client) {
    return { followUp: 'Can you tell me more about your experience with this?' };
  }

  try {
    const prompt = `Based on this interview exchange, generate one natural follow-up question:
Original Question: ${question}
Candidate Answer: ${answer}
Context: ${context || ''}

Return just the follow-up question as plain text.`;

    const response = await client.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 100,
    });

    return { followUp: response.choices[0].message.content.trim() };
  } catch (err) {
    console.error('OpenAI generateFollowUp error:', err.message);
    return { followUp: 'Can you elaborate on that point further?' };
  }
};

module.exports = { generateQuestions, evaluateAnswer, generateFollowUp };
