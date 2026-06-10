def portfolio_prompt(*, student: dict, projects: list[dict]) -> str:
    return f"""Generate polished portfolio content for this student.

Student: {student}
Projects: {projects}

Return JSON:
{{
  "headline": "short magnetic headline",
  "summary": "2-3 sentence about-me",
  "case_studies": [
    {{
      "project_id_or_title": "...",
      "tagline": "...",
      "problem": "...",
      "approach": "...",
      "stack": [...],
      "impact": "...",
      "highlights": [...]
    }}
  ],
  "resume_bullets": ["XYZ-format bullet", ...]
}}

Tone: confident, specific, never buzzwordy.
"""
