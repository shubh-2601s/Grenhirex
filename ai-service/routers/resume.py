import io
import re
from typing import List

import spacy
from fastapi import APIRouter, File, HTTPException, UploadFile
from pdfminer.high_level import extract_text

router = APIRouter()

# Load spaCy model on startup
try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    raise RuntimeError(
        "spaCy model not found. Run: python -m spacy download en_core_web_sm"
    )

# Common tech skills keyword list for improved skill detection
TECH_SKILLS = {
    "python", "java", "javascript", "typescript", "c++", "c#", "golang", "rust",
    "react", "angular", "vue", "nextjs", "nodejs", "express", "fastapi", "spring",
    "django", "flask", "sql", "mysql", "postgresql", "mongodb", "redis", "elasticsearch",
    "docker", "kubernetes", "aws", "azure", "gcp", "terraform", "ansible",
    "git", "linux", "bash", "rest", "graphql", "grpc", "kafka", "rabbitmq",
    "machine learning", "deep learning", "nlp", "tensorflow", "pytorch", "scikit-learn",
    "html", "css", "scss", "tailwind", "bootstrap",
    "agile", "scrum", "devops", "ci/cd", "jenkins", "github actions",
    "jira", "figma", "photoshop", "excel", "tableau", "power bi",
}


def extract_text_from_pdf(file_bytes: bytes) -> str:
    return extract_text(io.BytesIO(file_bytes))


def extract_skills(text: str) -> List[str]:
    text_lower = text.lower()
    found_skills = set()

    # 1. Match tech skills keyword list
    for skill in TECH_SKILLS:
        if re.search(r'\b' + re.escape(skill) + r'\b', text_lower):
            found_skills.add(skill.title() if " " not in skill else skill.title())

    # 2. spaCy NER — extract PRODUCT / ORG / SKILL entities
    doc = nlp(text[:50000])  # limit text size for performance
    for ent in doc.ents:
        if ent.label_ in ("PRODUCT", "ORG") and len(ent.text) <= 30:
            cleaned = ent.text.strip()
            if cleaned.lower() in TECH_SKILLS:
                found_skills.add(cleaned)

    # 3. Extract noun chunks that look like skills
    for chunk in doc.noun_chunks:
        chunk_lower = chunk.text.lower().strip()
        if chunk_lower in TECH_SKILLS:
            found_skills.add(chunk.text.strip().title())

    return sorted(list(found_skills))


@router.post("/parse-resume")
async def parse_resume(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")

    file_bytes = await file.read()
    try:
        text = extract_text_from_pdf(file_bytes)
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Failed to parse PDF: {str(e)}")

    skills = extract_skills(text)
    return {
        "skills": skills,
        "raw_text_preview": text[:500].strip(),
        "total_skills_found": len(skills),
    }


@router.post("/extract-skills")
async def extract_skills_from_text(payload: dict):
    text = payload.get("text", "")
    if not text:
        raise HTTPException(status_code=400, detail="No text provided")
    
    skills = extract_skills(text)
    return {
        "skills": skills,
        "total_skills_found": len(skills)
    }
