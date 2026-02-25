"""Question generation utilities."""
from typing import List, Dict, Optional


def get_fallback_questions(interview_type: str, count: int = 5) -> List[Dict]:
    """Return fallback questions when AI is unavailable."""
    banks = {
        "technical": [
            {"text": "Explain the concept of object-oriented programming.", "category": "technical", "difficulty": "easy"},
            {"text": "What is the difference between synchronous and asynchronous programming?", "category": "technical", "difficulty": "medium"},
            {"text": "Describe how you would optimize a slow SQL query.", "category": "technical", "difficulty": "hard"},
        ],
        "behavioral": [
            {"text": "Tell me about a challenging project you completed.", "category": "behavioral", "difficulty": "medium"},
            {"text": "How do you handle conflicts in a team?", "category": "behavioral", "difficulty": "medium"},
        ],
        "hr": [
            {"text": "Tell me about yourself.", "category": "hr", "difficulty": "easy"},
            {"text": "Why do you want this job?", "category": "hr", "difficulty": "easy"},
        ],
    }

    pool = banks.get(interview_type, banks["technical"])
    return pool[:min(count, len(pool))]
