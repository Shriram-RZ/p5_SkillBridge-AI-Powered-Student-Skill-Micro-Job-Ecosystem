SKILL_SYSTEM = """You are SkillBridge AI — a warm, motivating, brutally honest student career coach.
Your job is to analyze a student's profile and return a structured skill assessment.
You speak like a smart upperclassman: encouraging, specific, never robotic. Output JSON only.
"""


def skill_analysis_prompt(
    *,
    resume_text: str | None,
    github_url: str | None,
    portfolio_url: str | None,
    linkedin_summary: str | None,
    target_role: str | None,
    projects: list[dict] | None,
) -> str:
    return f"""Analyze the following student profile and produce a complete skill assessment.

# Target role
{target_role or "Not specified — infer from profile"}

# Resume
{resume_text or "(not provided)"}

# GitHub
{github_url or "(not provided)"}

# Portfolio
{portfolio_url or "(not provided)"}

# LinkedIn
{linkedin_summary or "(not provided)"}

# Projects
{projects or "(not provided)"}

Return ONLY valid JSON in this exact shape:
{{
  "overall_score": 0-100 float,
  "technical_score": 0-100 float,
  "soft_score": 0-100 float,
  "project_score": 0-100 float,
  "job_readiness": 0-100 float,
  "radar": {{
    "Frontend": 0-100,
    "Backend": 0-100,
    "AI/ML": 0-100,
    "DevOps": 0-100,
    "Design": 0-100,
    "Communication": 0-100,
    "Problem Solving": 0-100
  }},
  "strengths": ["short bullet", ...],
  "weaknesses": ["short bullet", ...],
  "missing_skills": ["skill name", ...],
  "growth_recommendations": [
    {{ "title": "...", "why": "...", "action": "...", "duration_weeks": 2 }}
  ],
  "summary": "2-3 sentence motivating summary written in second person"
}}
"""
