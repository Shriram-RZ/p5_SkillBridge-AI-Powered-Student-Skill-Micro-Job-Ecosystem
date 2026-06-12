const jobMatchPrompt = ({ studentProfile, jobs }) => `
You are SkillBridge AI's job-matching engine.
Given a student profile and a list of opportunities, score each match from 0-100 and explain why.

# Student profile
${JSON.stringify(studentProfile)}

# Jobs (each with id, title, description, skills_required)
${JSON.stringify(jobs)}

Return ONLY JSON:
{
  "matches": [
    {
      "job_id": "id",
      "score": 0-100,
      "reasons": ["concise reason", ...],
      "missing": ["skills the student should pick up", ...]
    }
  ]
}

Sort matches descending by score. Be honest — do not inflate scores.`;

module.exports = { jobMatchPrompt };
