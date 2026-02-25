const fs = require('fs');
const path = require('path');

// Attempt to require pdf-parse, fallback gracefully
let pdfParse;
try {
  pdfParse = require('pdf-parse');
} catch (e) {
  console.warn('pdf-parse not available, using text extraction fallback');
}

const SKILL_KEYWORDS = [
  // Programming Languages
  'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'ruby', 'go', 'rust', 'swift',
  'kotlin', 'scala', 'php', 'r', 'matlab', 'perl', 'bash', 'shell',
  // Frontend
  'react', 'vue', 'angular', 'svelte', 'nextjs', 'nuxtjs', 'html', 'css', 'sass', 'less',
  'tailwind', 'bootstrap', 'material-ui', 'styled-components', 'redux', 'zustand', 'mobx',
  // Backend
  'nodejs', 'express', 'nestjs', 'django', 'flask', 'fastapi', 'spring', 'rails', 'laravel',
  'graphql', 'rest', 'grpc', 'websocket',
  // Databases
  'mongodb', 'postgresql', 'mysql', 'sqlite', 'redis', 'elasticsearch', 'cassandra', 'dynamodb',
  'firebase', 'supabase', 'prisma', 'sequelize', 'mongoose',
  // Cloud & DevOps
  'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform', 'ansible', 'jenkins', 'github actions',
  'circleci', 'linux', 'nginx', 'apache',
  // Tools
  'git', 'github', 'gitlab', 'jira', 'confluence', 'figma', 'postman', 'swagger',
  // AI/ML
  'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'scikit-learn', 'pandas', 'numpy',
  'nlp', 'computer vision', 'openai', 'langchain',
  // Testing
  'jest', 'mocha', 'cypress', 'selenium', 'pytest', 'junit',
];

const parsePDF = async (filePath) => {
  try {
    if (!fs.existsSync(filePath)) {
      throw new Error('File not found: ' + filePath);
    }

    const ext = path.extname(filePath).toLowerCase();

    if (ext === '.pdf' && pdfParse) {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);
      return data.text || '';
    }

    if (ext === '.txt') {
      return fs.readFileSync(filePath, 'utf-8');
    }

    // For other file types, return empty or attempt to read as text
    try {
      return fs.readFileSync(filePath, 'utf-8');
    } catch {
      return '';
    }
  } catch (err) {
    console.error('parsePDF error:', err.message);
    return '';
  }
};

const extractSkills = (rawText) => {
  const text = rawText.toLowerCase();
  const lines = rawText.split('\n').map((l) => l.trim()).filter(Boolean);

  // Extract skills
  const foundSkills = SKILL_KEYWORDS.filter((skill) => text.includes(skill.toLowerCase()));

  // Extract email
  const emailMatch = rawText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0] : '';

  // Extract phone
  const phoneMatch = rawText.match(/(\+\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
  const phone = phoneMatch ? phoneMatch[0] : '';

  // Extract name (usually first non-empty line)
  const name = lines[0] || '';

  // Extract experience sections
  const experience = extractExperience(rawText);

  // Extract education sections
  const education = extractEducation(rawText);

  // Extract projects
  const projects = extractProjects(rawText);

  // Extract certifications
  const certifications = extractCertifications(rawText);

  // Calculate total experience years
  const totalExperienceYears = calculateExperienceYears(experience);

  // Categorize skills
  const technicalSkills = foundSkills.filter((s) =>
    ['javascript', 'python', 'java', 'react', 'nodejs', 'docker', 'aws', 'mongodb', 'postgresql'].includes(s)
  );
  const softSkills = extractSoftSkills(rawText);

  return {
    name,
    email,
    phone,
    location: extractLocation(rawText),
    summary: extractSummary(rawText),
    skills: foundSkills,
    technicalSkills,
    softSkills,
    experience,
    education,
    projects,
    certifications,
    languages: ['English'],
    totalExperienceYears,
  };
};

const extractExperience = (text) => {
  const experience = [];
  const expSectionMatch = text.match(
    /(?:experience|work history|employment|professional background)([\s\S]*?)(?:education|projects|skills|certifications|$)/i
  );

  if (!expSectionMatch) return experience;

  const expText = expSectionMatch[1];
  const companyPatterns = expText.match(/([A-Z][a-zA-Z\s&,.-]{2,50})\s*[\|•|-]?\s*([A-Z][a-zA-Z\s]{2,40})\s*[\|•|-]?\s*(\d{4})/g);

  if (companyPatterns) {
    companyPatterns.slice(0, 5).forEach((match) => {
      experience.push({
        company: match.split(/[\|•|-]/)[0].trim(),
        role: 'Software Engineer',
        duration: '1 year',
        description: '',
        startDate: '',
        endDate: '',
      });
    });
  }

  return experience;
};

const extractEducation = (text) => {
  const education = [];
  const eduKeywords = ['bachelor', 'master', 'phd', 'b.tech', 'm.tech', 'b.e', 'm.e', 'bsc', 'msc', 'university', 'college', 'institute'];
  const lines = text.split('\n');

  lines.forEach((line) => {
    const lower = line.toLowerCase();
    if (eduKeywords.some((kw) => lower.includes(kw))) {
      education.push({
        institution: line.trim(),
        degree: extractDegree(line),
        field: extractField(line),
        year: extractYear(line),
        gpa: extractGPA(line),
      });
    }
  });

  return education.slice(0, 3);
};

const extractProjects = (text) => {
  const projects = [];
  const projectSection = text.match(/projects?([\s\S]*?)(?:experience|education|skills|certifications|$)/i);
  if (!projectSection) return projects;

  const projectText = projectSection[1];
  const projectLines = projectText.split('\n').filter((l) => l.trim().length > 10);

  projectLines.slice(0, 5).forEach((line) => {
    if (line.trim()) {
      projects.push({
        name: line.trim().split(':')[0] || line.trim(),
        description: line.trim(),
        technologies: SKILL_KEYWORDS.filter((s) => line.toLowerCase().includes(s)),
        link: '',
      });
    }
  });

  return projects.slice(0, 4);
};

const extractCertifications = (text) => {
  const certs = [];
  const certKeywords = ['certified', 'certification', 'certificate', 'aws', 'google', 'microsoft', 'oracle'];
  const lines = text.split('\n');

  lines.forEach((line) => {
    const lower = line.toLowerCase();
    if (certKeywords.some((kw) => lower.includes(kw))) {
      certs.push({
        name: line.trim(),
        issuer: '',
        year: extractYear(line),
      });
    }
  });

  return certs.slice(0, 5);
};

const extractSoftSkills = (text) => {
  const softSkillKeywords = ['leadership', 'communication', 'teamwork', 'problem-solving', 'analytical',
    'creative', 'adaptable', 'organized', 'detail-oriented', 'collaborative'];
  const lower = text.toLowerCase();
  return softSkillKeywords.filter((s) => lower.includes(s));
};

const extractLocation = (text) => {
  const locationMatch = text.match(
    /(?:location|address|city)[\s:]*([A-Za-z\s,]+(?:USA|UK|India|Canada|Australia)?)/i
  );
  return locationMatch ? locationMatch[1].trim() : '';
};

const extractSummary = (text) => {
  const summaryMatch = text.match(
    /(?:summary|profile|objective|about)([\s\S]{50,300}?)(?:\n\n|\n[A-Z])/i
  );
  return summaryMatch ? summaryMatch[1].trim() : '';
};

const extractDegree = (text) => {
  const degrees = ["Bachelor's", "Master's", "PhD", "B.Tech", "M.Tech", "BSc", "MSc", "MBA"];
  return degrees.find((d) => text.toLowerCase().includes(d.toLowerCase())) || '';
};

const extractField = (text) => {
  const fields = ['Computer Science', 'Software Engineering', 'Information Technology', 'Electronics', 'Electrical'];
  return fields.find((f) => text.toLowerCase().includes(f.toLowerCase())) || '';
};

const extractYear = (text) => {
  const match = text.match(/\b(19|20)\d{2}\b/);
  return match ? match[0] : '';
};

const extractGPA = (text) => {
  const match = text.match(/(?:gpa|cgpa|grade)[\s:]*(\d+\.?\d*)/i);
  return match ? match[1] : '';
};

const calculateExperienceYears = (experience) => {
  return experience.length > 0 ? experience.length : 0;
};

module.exports = { parsePDF, extractSkills };
