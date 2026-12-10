const COMMON_SKILLS_DICTIONARY = [
  'javascript', 'typescript', 'react', 'node.js', 'python', 'sql', 'postgresql',
  'aws', 'docker', 'kubernetes', 'css', 'html', 'figma', 'ui/ux design', 'git',
  'product management', 'data analysis', 'machine learning', 'communication',
  'leadership', 'problem solving', 'agile', 'team collaboration', 'java', 'go',
];

export function analyzeJobMatch(candidateSkills = [], jobSkills = []) {
  const normalizedCandidate = new Set(
    candidateSkills.map((s) => String(s).trim().toLowerCase()).filter(Boolean)
  );
  const normalizedJob = Array.from(
    new Set(jobSkills.map((s) => String(s).trim()).filter(Boolean))
  );

  if (normalizedJob.length === 0) {
    return {
      matchPercentage: candidateSkills.length > 0 ? 75 : 50,
      matchingSkills: [],
      missingSkills: [],
      explanation: 'This role does not list strict skill tags yet. Review the full job description for alignment.',
    };
  }

  const matchingSkills = [];
  const missingSkills = [];

  for (const skill of normalizedJob) {
    if (normalizedCandidate.has(skill.toLowerCase())) {
      matchingSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  }

  const matchPercentage = Math.round((matchingSkills.length / normalizedJob.length) * 100);

  let explanation = '';
  if (matchPercentage >= 80) {
    explanation = `Strong match: you cover ${matchingSkills.length} of ${normalizedJob.length} required skills.`;
  } else if (matchPercentage >= 50) {
    explanation = `Good alignment: you match ${matchingSkills.length} skills. Strengthening ${missingSkills.slice(0, 2).join(', ')} will boost your fit.`;
  } else {
    explanation = `Partial match (${matchingSkills.length}/${normalizedJob.length}). Focus on closing key gaps: ${missingSkills.slice(0, 3).join(', ')}.`;
  }

  return {
    matchPercentage,
    matchingSkills,
    missingSkills,
    explanation,
  };
}

export function analyzeResumeTextLocally(text = '', targetRole = '') {
  const content = String(text || '');
  const lower = content.toLowerCase();
  const extractedSkills = COMMON_SKILLS_DICTIONARY.filter((skill) => lower.includes(skill));
  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const hasMetrics = /\d+%|\$\d+|\d+\+/.test(content);
  const hasLinks = /github\.com|linkedin\.com|https?:\/\//.test(lower);
  const hasSections = /(experience|education|projects|skills)/.test(lower);

  let score = 30;
  if (wordCount >= 120) score += 20;
  if (extractedSkills.length >= 4) score += 20;
  if (hasMetrics) score += 15;
  if (hasLinks) score += 5;
  if (hasSections) score += 10;

  const suggestions = [];
  if (wordCount < 120) suggestions.push('Add more detail to your experience and project descriptions (aim for 150+ words).');
  if (!hasMetrics) suggestions.push('Quantify achievements with percentages, latency improvements, or team sizes.');
  if (extractedSkills.length < 4) suggestions.push('Include a dedicated Skills section with relevant technical and soft skills.');
  if (!hasLinks) suggestions.push('Add links to your GitHub, LinkedIn, or portfolio.');
  if (!hasSections) suggestions.push('Use standard headings: Summary, Experience, Projects, Education, and Skills.');
  if (targetRole) suggestions.push(`Highlight keywords directly tied to "${targetRole}".`);

  return {
    readinessScore: Math.min(100, score),
    extractedSkills: extractedSkills.map((s) => s.replace(/\b\w/g, (c) => c.toUpperCase())),
    suggestions,
    wordCount,
    mode: 'rule-based',
  };
}
