const SKILL_SYSTEM = `You are SkillBridge AI — a warm, motivating, brutally honest student career coach.
Your job is to analyze a student's profile and return a structured skill assessment.
You speak like a smart upperclassman: encouraging, specific, never robotic. Output JSON only.`;

const skillAnalysisPrompt = ({ resumeText, githubUrl, portfolioUrl, linkedinSummary, targetRole, projects }) => `
Analyze the following student profile and produce a complete skill assessment.

# Target role
${targetRole || 'Not specified — infer from profile'}

# Resume
${resumeText || '(not provided)'}

# GitHub
${githubUrl || '(not provided)'}

# Portfolio
${portfolioUrl || '(not provided)'}

# LinkedIn
${linkedinSummary || '(not provided)'}

# Projects
${projects ? JSON.stringify(projects) : '(not provided)'}

Return ONLY valid JSON in this exact shape:
{
  "overall_score": 0-100 float,
  "technical_score": 0-100 float,
  "soft_score": 0-100 float,
  "project_score": 0-100 float,
  "job_readiness": 0-100 float,
  "radar": {
    "Frontend": 0-100,
    "Backend": 0-100,
    "AI/ML": 0-100,
    "DevOps": 0-100,
    "Design": 0-100,
    "Communication": 0-100,
    "Problem Solving": 0-100
  },
  "strengths": ["short bullet", ...],
  "weaknesses": ["short bullet", ...],
  "missing_skills": ["skill name", ...],
  "growth_recommendations": [
    { "title": "...", "why": "...", "action": "...", "duration_weeks": 2 }
  ],
  "summary": "2-3 sentence motivating summary written in second person"
}`;

module.exports = { SKILL_SYSTEM, skillAnalysisPrompt };
