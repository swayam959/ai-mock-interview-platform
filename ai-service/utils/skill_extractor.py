"""Skill extraction utilities."""


def extract_tech_skills(text: str) -> list:
    tech_keywords = [
        "python", "javascript", "typescript", "java", "react", "nodejs",
        "docker", "kubernetes", "aws", "tensorflow", "pytorch",
    ]
    lower = text.lower()
    return [s for s in tech_keywords if s in lower]


def extract_soft_skills(text: str) -> list:
    soft_keywords = [
        "leadership", "communication", "teamwork", "problem-solving",
        "analytical", "creative", "adaptable", "organized",
    ]
    lower = text.lower()
    return [s for s in soft_keywords if s in lower]
