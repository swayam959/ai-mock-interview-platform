"""Resume parsing utilities."""
import re
from typing import Optional

SKILL_KEYWORDS = [
    "python", "javascript", "typescript", "java", "c++", "c#", "go", "rust", "kotlin",
    "react", "vue", "angular", "nextjs", "nodejs", "express", "django", "fastapi", "flask",
    "mongodb", "postgresql", "mysql", "redis", "docker", "kubernetes", "aws", "azure", "gcp",
    "machine learning", "tensorflow", "pytorch", "git", "linux", "html", "css", "tailwind",
]


def extract_email(text: str) -> str:
    match = re.search(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', text)
    return match.group(0) if match else ""


def extract_phone(text: str) -> str:
    match = re.search(r'(\+\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}', text)
    return match.group(0) if match else ""


def extract_skills(text: str) -> list:
    lower_text = text.lower()
    return [skill for skill in SKILL_KEYWORDS if skill in lower_text]
