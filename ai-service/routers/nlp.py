from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
import os
import json

router = APIRouter()


class QuestionRequest(BaseModel):
    interview_type: str = "mixed"
    difficulty: str = "intermediate"
    company_style: str = "startup"
    job_role: str = "Software Engineer"
    question_count: int = 7
    skills: Optional[List[str]] = None
    experience: Optional[str] = None


class Question(BaseModel):
    question_text: str
    category: str
    difficulty: str
    time_allotted: int
    expected_answer: str = ""


QUESTION_BANK = {
    "technical": [
        {"text": "Explain the difference between var, let, and const in JavaScript.", "category": "technical", "difficulty": "easy"},
        {"text": "What is the time complexity of binary search and when would you use it?", "category": "technical", "difficulty": "medium"},
        {"text": "Describe the SOLID principles in software engineering with examples.", "category": "technical", "difficulty": "medium"},
        {"text": "How does garbage collection work in Java/Python?", "category": "technical", "difficulty": "medium"},
        {"text": "What is the difference between REST and GraphQL? When would you use each?", "category": "technical", "difficulty": "medium"},
        {"text": "Explain the concept of microservices architecture and its advantages/disadvantages.", "category": "technical", "difficulty": "hard"},
        {"text": "What is a database index and how does it improve query performance?", "category": "technical", "difficulty": "medium"},
        {"text": "Describe how you would design a URL shortener system.", "category": "technical", "difficulty": "hard"},
        {"text": "What is the difference between process and thread?", "category": "technical", "difficulty": "easy"},
        {"text": "Explain CAP theorem in distributed systems.", "category": "technical", "difficulty": "hard"},
    ],
    "behavioral": [
        {"text": "Tell me about a time you faced a challenging technical problem. How did you solve it?", "category": "behavioral", "difficulty": "medium"},
        {"text": "Describe a situation where you had to work with a difficult team member.", "category": "behavioral", "difficulty": "medium"},
        {"text": "How do you prioritize tasks when facing multiple deadlines?", "category": "behavioral", "difficulty": "easy"},
        {"text": "Tell me about a project you are most proud of and why.", "category": "behavioral", "difficulty": "easy"},
        {"text": "Describe a time you made a significant mistake at work. What did you learn?", "category": "behavioral", "difficulty": "medium"},
        {"text": "How do you handle disagreements with your manager or senior developers?", "category": "behavioral", "difficulty": "medium"},
    ],
    "hr": [
        {"text": "Tell me about yourself and your professional background.", "category": "hr", "difficulty": "easy"},
        {"text": "Why are you interested in this position and our company?", "category": "hr", "difficulty": "easy"},
        {"text": "Where do you see yourself in 5 years?", "category": "hr", "difficulty": "easy"},
        {"text": "What are your greatest strengths and how do they make you a good fit?", "category": "hr", "difficulty": "easy"},
        {"text": "What is your biggest weakness and how are you working to improve it?", "category": "hr", "difficulty": "medium"},
        {"text": "Why are you leaving your current/previous job?", "category": "hr", "difficulty": "medium"},
    ],
    "mixed": [
        {"text": "Walk me through your most recent project from start to finish.", "category": "mixed", "difficulty": "medium"},
        {"text": "How do you stay updated with the latest technology trends?", "category": "mixed", "difficulty": "easy"},
        {"text": "Describe your ideal work environment and team culture.", "category": "mixed", "difficulty": "easy"},
        {"text": "How do you approach code reviews? What do you look for?", "category": "mixed", "difficulty": "medium"},
        {"text": "What is your approach to writing clean, maintainable code?", "category": "mixed", "difficulty": "medium"},
        {"text": "How do you handle tight deadlines without compromising code quality?", "category": "mixed", "difficulty": "medium"},
        {"text": "Tell me about a time you had to learn a new technology quickly.", "category": "mixed", "difficulty": "medium"},
    ],
}


async def generate_with_openai(request: QuestionRequest) -> List[dict]:
    """Try to use OpenAI to generate questions."""
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        return []

    try:
        from openai import AsyncOpenAI
        client = AsyncOpenAI(api_key=api_key)

        skills_context = f"Skills: {', '.join(request.skills)}" if request.skills else ""
        prompt = f"""Generate {request.question_count} interview questions for a {request.difficulty} level 
{request.interview_type} interview for a {request.job_role} position.
Company style: {request.company_style}. {skills_context}

Return a JSON array with objects:
- question_text: string
- category: "technical" | "behavioral" | "hr" | "situational"
- difficulty: "easy" | "medium" | "hard"
- time_allotted: number (60-180 seconds)

Only return the JSON array."""

        response = await client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=2000,
        )

        content = response.choices[0].message.content or ""
        return json.loads(content.strip())
    except Exception as e:
        print(f"OpenAI error: {e}")
        return []


@router.post("/")
async def generate_questions(request: QuestionRequest):
    """Generate interview questions based on settings."""
    # Try OpenAI first
    ai_questions = await generate_with_openai(request)
    if ai_questions:
        return {
            "questions": [
                {
                    "question_text": q.get("question_text", q.get("questionText", "")),
                    "category": q.get("category", "mixed"),
                    "difficulty": q.get("difficulty", "medium"),
                    "time_allotted": q.get("time_allotted", q.get("timeAllotted", 120)),
                    "expected_answer": "",
                }
                for q in ai_questions[:request.question_count]
            ]
        }

    # Fallback to question bank
    interview_type = request.interview_type if request.interview_type in QUESTION_BANK else "mixed"
    pool = QUESTION_BANK[interview_type]

    # Filter by difficulty if specified
    diff_map = {"beginner": "easy", "intermediate": "medium", "advanced": "hard"}
    target_diff = diff_map.get(request.difficulty, "medium")
    filtered = [q for q in pool if q["difficulty"] == target_diff]
    if not filtered:
        filtered = pool

    count = min(request.question_count, len(filtered))
    selected = filtered[:count]

    return {
        "questions": [
            {
                "question_text": q["text"],
                "category": q["category"],
                "difficulty": q["difficulty"],
                "time_allotted": 120,
                "expected_answer": "",
            }
            for q in selected
        ]
    }
