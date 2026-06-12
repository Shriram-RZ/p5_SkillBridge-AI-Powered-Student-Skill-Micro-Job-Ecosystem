const portfolioPrompt = ({ student, projects }) => `
Generate polished portfolio content for this student.

Student: ${JSON.stringify(student)}
Projects: ${JSON.stringify(projects)}

Return JSON:
{
  "headline": "short magnetic headline",
  "summary": "2-3 sentence about-me",
  "case_studies": [
    {
      "project_id_or_title": "...",
      "tagline": "...",
      "problem": "...",
      "approach": "...",
      "stack": [...],
      "impact": "...",
      "highlights": [...]
    }
  ],
  "resume_bullets": ["XYZ-format bullet", ...]
}

Tone: confident, specific, never buzzwordy.`;

module.exports = { portfolioPrompt };
