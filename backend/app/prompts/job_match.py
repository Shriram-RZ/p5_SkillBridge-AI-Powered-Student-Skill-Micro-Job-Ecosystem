def job_match_prompt(*, student_profile: dict, jobs: list[dict]) -> str:
    return f"""You are SkillBridge AI's job-matching engine.
Given a student profile and a list of opportunities, score each match from 0-100 and explain why.

# Student profile
{student_profile}

# Jobs (each with id, title, description, skills_required)
{jobs}

Return ONLY JSON:
{{
  "matches": [
    {{
      "job_id": "uuid",
      "score": 0-100,
      "reasons": ["concise reason", ...],
      "missing": ["skills the student should pick up", ...]
    }}
  ]
}}

Sort matches descending by score. Be honest — do not inflate scores.
"""
