import os
from typing import List

import google.generativeai as genai
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()


def get_gemini_model():
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or api_key == "your-gemini-api-key-here":
        raise HTTPException(
            status_code=503,
            detail="GEMINI_API_KEY not configured. Please add it to your .env file."
        )
    genai.configure(api_key=api_key)
    # Using 'gemini-2.5-flash' which is officially supported by the provided API key
    return genai.GenerativeModel("gemini-2.5-flash")


class QuestionRequest(BaseModel):
    job_title: str
    job_description: str = ""
    resume_skills: List[str] = []


class AnalyzeRequest(BaseModel):
    question: str
    answer: str


@router.post("/generate-questions")
async def generate_questions(request: QuestionRequest):
    model = get_gemini_model()

    skills_str = ", ".join(request.resume_skills) if request.resume_skills else "general software engineering"
    prompt = f"""You are an expert technical interviewer. Generate 5 interview questions for the following role.

Job Title: {request.job_title}
Job Description: {request.job_description[:500]}
Candidate Skills: {skills_str}

Requirements:
- Mix technical and behavioral questions
- Questions should be relevant to the job title and candidate skills
- return ONLY a JSON object with this structure:
{{"questions": ["question1", "question2", "question3", "question4", "question5"]}}"""

    try:
        response = model.generate_content(prompt)
        text = response.text.strip()
        # Extract JSON from response
        import json
        import re
        match = re.search(r'\{.*\}', text, re.DOTALL)
        if match:
            return json.loads(match.group())
        return {"questions": [text]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gemini error: {str(e)}")


@router.post("/analyze-response")
async def analyze_response(request: AnalyzeRequest):
    model = get_gemini_model()

    prompt = f"""You are an expert interview coach. Analyze this interview answer.

Question: {request.question}
Answer: {request.answer}

Return ONLY a JSON object with this exact structure:
{{
  "score": <number 0-100>,
  "sentiment": "<Positive|Neutral|Negative>",
  "confidence": "<High|Medium|Low>",
  "feedback": "<2-3 sentence constructive feedback>"
}}"""

    try:
        response = model.generate_content(prompt)
        text = response.text.strip()
        import json
        import re
        match = re.search(r'\{.*\}', text, re.DOTALL)
        if match:
            return json.loads(match.group())
        return {
            "score": 50,
            "sentiment": "Neutral",
            "confidence": "Medium",
            "feedback": text
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gemini error: {str(e)}")


# Alias endpoint matching the spec
@router.post("/evaluate-answers")
async def evaluate_answers(request: AnalyzeRequest):
    return await analyze_response(request)


class FreeInterviewRequest(BaseModel):
    role_title: str
    experience_level: str = "Mid-level"


@router.post("/generate-questions-free")
async def generate_questions_free(request: FreeInterviewRequest):
    """General interview mode - no job application required."""
    model = get_gemini_model()

    prompt = f"""You are an expert technical interviewer. Generate 5 interview questions for the following role.

Role: {request.role_title}
Experience Level: {request.experience_level}

Requirements:
- Mix technical and behavioral questions
- Relevant to the role and level
- Return ONLY a JSON object:
{{"questions": ["question1", "question2", "question3", "question4", "question5"]}}"""

    try:
        response = model.generate_content(prompt)
        text = response.text.strip()
        import json
        import re
        match = re.search(r'\{.*\}', text, re.DOTALL)
        if match:
            return json.loads(match.group())
        return {"questions": [text]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gemini error: {str(e)}")
