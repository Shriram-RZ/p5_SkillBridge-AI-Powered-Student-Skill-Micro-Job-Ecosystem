def resume_optimize_prompt(*, resume_text: str, target_role: str | None) -> str:
    return f"""Rewrite the following resume to be ATS-friendly, results-driven, and tailored toward {target_role or "the implied target role"}.

# Original resume
{resume_text}

Return JSON:
{{
  "ats_score": 0-100,
  "summary": "professional 2-3 sentence summary",
  "experience": [
    {{ "role": "...", "org": "...", "duration": "...", "bullets": ["XYZ-format bullet", ...] }}
  ],
  "projects": [
    {{ "title": "...", "stack": [...], "bullets": [...] }}
  ],
  "skills": {{ "languages": [...], "frameworks": [...], "tools": [...] }},
  "improvements": ["specific tip", ...]
}}

Use strong verbs, quantified outcomes, and avoid clichés.
"""
