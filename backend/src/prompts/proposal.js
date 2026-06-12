const proposalPrompt = ({ student, job }) => `
Write a concise, compelling proposal for this student applying to a freelance/internship opportunity.

# Student
${JSON.stringify(student)}

# Job
${JSON.stringify(job)}

Return JSON:
{
  "subject": "short subject line",
  "proposal": "300-400 word proposal in first person",
  "talking_points": ["...","..."],
  "questions_to_ask": ["smart question", ...]
}

Tone: human, specific, references real student projects, not generic.`;

module.exports = { proposalPrompt };
