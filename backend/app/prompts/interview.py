def interview_question_prompt(*, role: str, kind: str, level: str) -> str:
    return f"""Generate a realistic {kind} interview question for a {level} candidate applying for a {role} role.

Return JSON:
{{
  "question": "the interview question",
  "kind": "{kind}",
  "expected_signals": ["what a strong answer should demonstrate", ...],
  "follow_ups": ["follow-up question 1", "follow-up question 2"]
}}
"""


def interview_feedback_prompt(*, question: str, answer: str) -> str:
    return f"""Evaluate this candidate's interview answer.

# Question
{question}

# Candidate's answer
{answer}

Return JSON:
{{
  "score": 0-100,
  "structure_score": 0-100,
  "depth_score": 0-100,
  "communication_score": 0-100,
  "what_worked": ["...", ...],
  "what_to_improve": ["...", ...],
  "ideal_answer_outline": ["bullet", ...],
  "encouragement": "1 line motivating note"
}}
"""
