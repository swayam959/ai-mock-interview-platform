from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from typing import Optional
import io
import os

router = APIRouter()


class ResumeParseResponse(BaseModel):
    name: str = ""
    email: str = ""
    phone: str = ""
    skills: list[str] = []
    technical_skills: list[str] = []
    experience: list[dict] = []
    education: list[dict] = []
    projects: list[dict] = []
    certifications: list[dict] = []
    summary: str = ""
    total_experience_years: int = 0
    ats_score: dict = {}


SKILL_KEYWORDS = [
    "python", "javascript", "typescript", "java", "c++", "c#", "go", "rust", "kotlin",
    "react", "vue", "angular", "nextjs", "nodejs", "express", "django", "fastapi", "flask",
    "mongodb", "postgresql", "mysql", "redis", "elasticsearch",
    "aws", "azure", "gcp", "docker", "kubernetes", "terraform",
    "machine learning", "deep learning", "tensorflow", "pytorch", "scikit-learn",
    "git", "linux", "graphql", "rest api", "microservices",
    "html", "css", "tailwind", "bootstrap", "sql", "nosql",
]


def extract_text_from_pdf(file_content: bytes) -> str:
    try:
        import PyPDF2
        pdf_reader = PyPDF2.PdfReader(io.BytesIO(file_content))
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() + "\n"
        return text
    except Exception as e:
        return ""


def parse_resume_text(text: str) -> dict:
    import re

    lower_text = text.lower()

    # Extract email
    email_match = re.search(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', text)
    email = email_match.group(0) if email_match else ""

    # Extract phone
    phone_match = re.search(r'(\+\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}', text)
    phone = phone_match.group(0) if phone_match else ""

    # Extract skills
    skills = [skill for skill in SKILL_KEYWORDS if skill in lower_text]

    # Calculate ATS score
    skill_score = min(100, len(skills) * 6)
    has_email = 33 if email else 0
    has_phone = 33 if phone else 0
    has_name = 34 if len(text.strip().split('\n')[0]) > 2 else 0
    format_score = has_email + has_phone + has_name

    has_summary = 15 if any(kw in lower_text for kw in ['summary', 'objective', 'profile']) else 0
    has_experience = 25 if any(kw in lower_text for kw in ['experience', 'work', 'employment']) else 0
    has_education = 20 if any(kw in lower_text for kw in ['education', 'university', 'college', 'degree']) else 0
    has_projects = 10 if 'project' in lower_text else 0
    has_certs = 10 if any(kw in lower_text for kw in ['certified', 'certification']) else 0
    skills_score = min(20, len(skills) * 4)
    completeness = has_summary + has_experience + has_education + has_projects + has_certs + skills_score

    overall_ats = min(100, round(skill_score * 0.3 + format_score * 0.3 + completeness * 0.4))

    suggestions = []
    if not email:
        suggestions.append("Add contact email address")
    if len(skills) < 8:
        suggestions.append("Add more technical skills (aim for 8-15)")
    if not has_experience:
        suggestions.append("Include work experience or internships")
    if not has_projects:
        suggestions.append("Add personal or academic projects")
    if not has_summary:
        suggestions.append("Add a professional summary section")

    lines = [l.strip() for l in text.split('\n') if l.strip()]
    name = lines[0] if lines else ""

    return {
        "name": name,
        "email": email,
        "phone": phone,
        "skills": skills,
        "technical_skills": [s for s in skills if s in [
            "python", "javascript", "typescript", "java", "react", "nodejs", "docker", "aws"
        ]],
        "experience": [],
        "education": [],
        "projects": [],
        "certifications": [],
        "summary": "",
        "total_experience_years": 0,
        "ats_score": {
            "overall": overall_ats,
            "keywords_match": skill_score,
            "format_score": format_score,
            "completeness_score": min(100, completeness),
            "suggestions": suggestions,
        }
    }


@router.post("/", response_model=ResumeParseResponse)
async def parse_resume(file: UploadFile = File(...)):
    """Parse a resume file and extract structured data."""
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")

    allowed_types = ["application/pdf", "text/plain"]
    content_type = file.content_type or ""

    content = await file.read()

    if file.filename.endswith(".pdf"):
        text = extract_text_from_pdf(content)
    else:
        try:
            text = content.decode("utf-8")
        except UnicodeDecodeError:
            text = content.decode("latin-1")

    if not text:
        raise HTTPException(status_code=422, detail="Could not extract text from file")

    parsed = parse_resume_text(text)

    return ResumeParseResponse(**parsed)


@router.post("/text")
async def parse_resume_from_text(data: dict):
    """Parse resume from raw text."""
    text = data.get("text", "")
    if not text:
        raise HTTPException(status_code=400, detail="No text provided")

    parsed = parse_resume_text(text)
    return parsed
