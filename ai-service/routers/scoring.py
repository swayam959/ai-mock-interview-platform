from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
import os
import json
import re

router = APIRouter()


class EvaluationRequest(BaseModel):
    question: str
    answer: str
    category: str = "mixed"
    job_role: str = "Software Engineer"


class ScoreBreakdown(BaseModel):
    relevance: int
    clarity: int
    depth: int
    overall: int


class EvaluationResponse(BaseModel):
    score: ScoreBreakdown
    feedback: str
    follow_up_questions: List[str] = []
    strengths: List[str] = []
    improvements: List[str] = []


def basic_evaluate(question: str, answer: str, category: str) -> dict:
    """Basic rule-based evaluation when AI is not available."""
    if not answer or len(answer.strip()) < 10:
        return {
            "score": {"relevance": 2, "clarity": 2, "depth": 1, "overall": 2},
            "feedback": "Answer too short. Please provide a detailed response using the STAR method.",
            "follow_up_questions": ["Can you elaborate on your answer?"],
            "strengths": [],
            "improvements": ["Provide more detailed answers", "Use specific examples"],
        }

    words = answer.strip().split()
    word_count = len(words)

    # Base score on length (more words = more detail, but diminishing returns)
    length_score = min(8, max(2, word_count // 15))

    # Check for keywords that indicate good answers
    good_keywords = ['because', 'therefore', 'result', 'impact', 'achieved', 'implemented',
                     'improved', 'resolved', 'team', 'stakeholder', 'learned', 'solution']
    keyword_bonus = min(2, sum(1 for kw in good_keywords if kw in answer.lower()) // 3)

    relevance = min(10, length_score + keyword_bonus)
    clarity = min(10, length_score)
    depth = min(10, max(1, length_score - 1 + keyword_bonus))
    overall = round((relevance + clarity + depth) / 3)

    strengths = []
    improvements = []

    if word_count >= 50:
        strengths.append("Provided a detailed response")
    if any(kw in answer.lower() for kw in ['example', 'specifically', 'instance']):
        strengths.append("Used specific examples")
    if word_count < 30:
        improvements.append("Expand your answer with more details")
    if not any(kw in answer.lower() for kw in ['because', 'reason', 'therefore']):
        improvements.append("Explain the reasoning behind your decisions")
    if category == 'behavioral' and not any(kw in answer.lower() for kw in ['i', 'my', 'me']):
        improvements.append("Make the answer more personal - use 'I' statements")

    feedback_parts = []
    if overall >= 7:
        feedback_parts.append("Good answer! ")
    elif overall >= 5:
        feedback_parts.append("Decent response. ")
    else:
        feedback_parts.append("Your answer needs more detail. ")

    if word_count < 50:
        feedback_parts.append("Try to elaborate more with specific examples. ")
    if category == 'behavioral':
        feedback_parts.append("For behavioral questions, use the STAR method (Situation, Task, Action, Result).")
    elif category == 'technical':
        feedback_parts.append("Include technical details and consider edge cases.")

    return {
        "score": {
            "relevance": relevance,
            "clarity": clarity,
            "depth": depth,
            "overall": overall,
        },
        "feedback": "".join(feedback_parts),
        "follow_up_questions": [
            "Can you provide a specific example?",
            "What was the measurable outcome or impact?",
        ],
        "strengths": strengths or ["Attempted to answer the question"],
        "improvements": improvements or ["Continue practicing for more polished answers"],
    }


async def evaluate_with_openai(request: EvaluationRequest) -> Optional[dict]:
    """Evaluate answer using OpenAI."""
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        return None

    try:
        from openai import AsyncOpenAI
        client = AsyncOpenAI(api_key=api_key)

        prompt = f"""Evaluate this interview answer for a {request.job_role} position.

Question: {request.question}
Category: {request.category}
Answer: {request.answer}

Provide a JSON response with:
- score: {{ relevance: 0-10, clarity: 0-10, depth: 0-10, overall: 0-10 }}
- feedback: string (2-3 sentences of constructive feedback)
- follow_up_questions: string[] (2 natural follow-up questions)
- strengths: string[] (1-2 things done well)
- improvements: string[] (1-2 areas to improve)

Only return the JSON."""

        response = await client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.5,
            max_tokens=600,
        )

        content = response.choices[0].message.content or ""
        return json.loads(content.strip())
    except Exception as e:
        print(f"OpenAI evaluation error: {e}")
        return None


@router.post("/", response_model=EvaluationResponse)
async def evaluate_answer(request: EvaluationRequest):
    """Evaluate an interview answer and provide detailed feedback."""
    if not request.answer or len(request.answer.strip()) < 3:
        raise HTTPException(status_code=400, detail="Answer cannot be empty")

    # Try OpenAI first
    ai_result = await evaluate_with_openai(request)
    if ai_result:
        score = ai_result.get("score", {})
        return EvaluationResponse(
            score=ScoreBreakdown(
                relevance=score.get("relevance", 5),
                clarity=score.get("clarity", 5),
                depth=score.get("depth", 5),
                overall=score.get("overall", 5),
            ),
            feedback=ai_result.get("feedback", "Good attempt!"),
            follow_up_questions=ai_result.get("follow_up_questions", []),
            strengths=ai_result.get("strengths", []),
            improvements=ai_result.get("improvements", []),
        )

    # Fallback to basic evaluation
    result = basic_evaluate(request.question, request.answer, request.category)
    return EvaluationResponse(
        score=ScoreBreakdown(**result["score"]),
        feedback=result["feedback"],
        follow_up_questions=result["follow_up_questions"],
        strengths=result["strengths"],
        improvements=result["improvements"],
    )


@router.post("/batch")
async def evaluate_batch(requests: List[EvaluationRequest]):
    """Evaluate multiple answers at once."""
    results = []
    for req in requests:
        try:
            result = await evaluate_answer(req)
            results.append(result)
        except Exception as e:
            results.append({
                "error": str(e),
                "score": {"relevance": 0, "clarity": 0, "depth": 0, "overall": 0}
            })
    return {"evaluations": results}
