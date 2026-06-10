def proposal_prompt(*, student: dict, job: dict) -> str:
    return f"""Write a concise, compelling proposal for this student applying to a freelance/internship opportunity.

# Student
{student}

# Job
{job}

Return JSON:
{{
  "subject": "short subject line",
  "proposal": "300-400 word proposal in first person",
  "talking_points": ["...","..."],
  "questions_to_ask": ["smart question", ...]
}}

Tone: human, specific, references real student projects, not generic.
"""
