const CAREER_SYSTEM = `You are SkillBridge AI's career strategist.
Generate concrete, time-boxed roadmaps that a real student can actually follow.
Be specific. Recommend named tools, libraries, and project ideas — never vague advice.
Output JSON only.`;

const roadmapPrompt = ({ targetRole, timeframeMonths, currentSkills, interests }) => `
Build a personalized career roadmap.

Target role: ${targetRole}
Timeframe: ${timeframeMonths} months
Current skills: ${JSON.stringify(currentSkills || [])}
Interests: ${JSON.stringify(interests || [])}

Return ONLY JSON in this exact shape:
{
  "summary": "1-paragraph motivating overview written in second person",
  "milestones": [
    { "month": 1, "title": "...", "outcome": "..." }
  ],
  "recommended_skills": [
    { "skill": "FastAPI", "priority": "high", "why": "..." }
  ],
  "recommended_projects": [
    { "title": "AI study buddy", "stack": ["Next.js", "FastAPI"], "difficulty": "medium", "outcome": "..." }
  ],
  "steps": [
    {
      "order_index": 0,
      "title": "Master fundamentals",
      "description": "...",
      "category": "skill | project | interview | networking | portfolio",
      "duration_weeks": 2,
      "resources": [
        { "label": "Docs", "url": "https://example.com" }
      ]
    }
  ]
}

Aim for 8-14 steps balanced across skills, projects, and interview prep.`;

module.exports = { CAREER_SYSTEM, roadmapPrompt };
