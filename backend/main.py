from fastapi import HTTPException
import re
import uuid
from sqlalchemy.orm import Session
from fastapi import Depends, HTTPException
from database import SessionLocal
from database import engine, Base
import models
from fastapi.responses import StreamingResponse
from services.resume_export import generate_pdf, generate_docx
from pydantic import BaseModel
from typing import List, Optional
from services.gemini_service import generate_ai_response
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="ResumeAI API",
    description="AI-Powered ATS Resume Builder",
    version="1.0.0"
)


# Create database tables
Base.metadata.create_all(bind=engine)

# Allow React frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Welcome to ResumeAI Backend!",
        "status": "Running successfully"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "ResumeAI"
    }


# Gemini request model
class GeminiRequest(BaseModel):
    prompt: str


# Fresher resume request model
class ResumeRequest(BaseModel):
    personalDetails: dict
    education: dict
    skills: List[str]
    projects: List[dict] = []
    internships: List[dict] = []
    certifications: List[dict] = []
    jobTitle: str
    companyName: Optional[str] = None
    jobDescription: str

# Resume export request model
class ExportRequest(BaseModel):
    resume: dict

# Portfolio request model
class PortfolioRequest(BaseModel):
    name: str
    portfolio_data: dict
    template: str = "modern"

# Test Gemini API
@app.post("/test-gemini")
def test_gemini(request: GeminiRequest):
    result = generate_ai_response(request.prompt)

    return {
        "status": "success",
        "response": result
    }


# Generate AI Resume
@app.post("/generate-resume")
def generate_resume(request: ResumeRequest):

    prompt = f"""
You are an expert professional resume writer and ATS optimization specialist.

Your task is to generate a professional, ATS-friendly resume for a job applicant.

APPLICANT INFORMATION:

Personal Details:
{request.personalDetails}

Education:
{request.education}

Skills:
{request.skills}

Projects:
{request.projects}

Internships:
{request.internships}

Certifications:
{request.certifications}

TARGET JOB:
{request.jobTitle}

COMPANY:
{request.companyName or "Not specified"}

JOB DESCRIPTION:
{request.jobDescription}


INSTRUCTIONS:

1. Use ONLY the information explicitly provided by the applicant.

2. Never invent companies, internships, employment history, job titles,
   durations, achievements, or qualifications.

3. Never assume that a degree has been completed.

4. Use the exact education status and details provided by the applicant.

5. Do not create fictional projects or certifications.

6. If experience or internship information is empty,
   do not generate any experience.

7. If company name is not provided, do not invent one.

8. Improve grammar and professional wording without changing factual meaning.

9. Tailor the resume to the target job description using only relevant,
   genuine information.

10. Extract ATS keywords from the job description, but do not claim
    the applicant has skills they have not provided.

11. Keep the resume professional and ATS-friendly.

12. Return only valid JSON without Markdown code fences.

13. TECHNICAL SKILLS FORMATTING:

    DO NOT display all technical skills as one long comma-separated list.

    Organize technical skills into meaningful categories.

    Use categories such as:

    - Programming Languages
    - Data Science & Analytics
    - Machine Learning
    - Deep Learning & Computer Vision
    - Generative AI & NLP
    - Web Development & Frameworks
    - Databases
    - Cloud & DevOps
    - Tools & Platforms

14. Each category must contain relevant skills separated by commas.

15. Category names should be displayed in bold in the final resume.

16. Do not use individual bullet points for every technical skill.

17. Only include skills explicitly provided by the applicant.

18. Do not create empty skill categories.

19. Organize the skills according to their relevance to the target job.

20. PROFESSIONAL SUMMARY:

    Write a concise professional summary based on the applicant's
    actual education, skills, projects and experience.

21. PROJECTS:

    Include project names, descriptions and technologies used.
    Use professional action-oriented language without inventing achievements.

22. EXPERIENCE:

    Clearly distinguish internships from full-time employment.

23. ATS KEYWORDS:

    Extract relevant keywords from the job description.
    Keep them in the ats_keywords JSON field for internal ATS analysis.
    Do not include a separate Relevant Keywords section in the resume.


USE THIS EXACT JSON STRUCTURE:

{{
    "full_name": "",
    "contact_information": "",
    "professional_summary": "",

    "technical_skills": [
        {{
            "category": "Programming Languages",
            "skills": ["Python", "Java", "SQL"]
        }},
        {{
            "category": "Data Science & Analytics",
            "skills": ["Pandas", "NumPy", "Matplotlib"]
        }},
        {{
            "category": "Machine Learning",
            "skills": ["Scikit-learn", "Random Forest"]
        }}
    ],

    "education": [],

    "projects": [],

    "internships": [],

    "certifications": [],

    "ats_keywords": []
}}

IMPORTANT:

- Return only valid JSON.
- Do not include Markdown code fences.
- Do not add explanations outside JSON.
- Ensure all JSON keys are present.
- Do not invent applicant information.
"""

    result = generate_ai_response(prompt)

    return {
        "status": "success",
        "message": "Resume generated successfully",
        "resume": result
    }


# Download Resume as PDF
@app.post("/download-pdf")
def download_pdf(request: ExportRequest):

    pdf_file = generate_pdf(request.resume)

    return StreamingResponse(
        pdf_file,
        media_type="application/pdf",
        headers={
            "Content-Disposition": 'attachment; filename="ResumeAI_Resume.pdf"'
        }
    )


# Download Resume as DOCX
@app.post("/download-docx")
def download_docx(request: ExportRequest):

    docx_file = generate_docx(request.resume)

    return StreamingResponse(
        docx_file,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={
            "Content-Disposition": 'attachment; filename="ResumeAI_Resume.docx"'
        }
    )



# Create a new portfolio
@app.post("/portfolios")
def create_portfolio(
    request: PortfolioRequest,
    db: Session = Depends(lambda: SessionLocal())
):
    from models import Portfolio

    if not request.name.strip():
        raise HTTPException(status_code=400, detail="Name is required")

    base_slug = re.sub(
        r"[^a-z0-9]+",
        "-",
        request.name.lower()
    ).strip("-")

    slug = f"{base_slug}-{uuid.uuid4().hex[:6]}"

    portfolio = Portfolio(
        slug=slug,
        name=request.name,
        portfolio_data=__import__("json").dumps(request.portfolio_data),
        template=request.template,
        is_published=0
    )

    db.add(portfolio)
    db.commit()
    db.refresh(portfolio)

    return {
        "message": "Portfolio saved successfully",
        "slug": portfolio.slug,
        "published": False
    }


# Publish a portfolio
@app.post("/portfolios/{slug}/publish")
def publish_portfolio(
    slug: str,
    db: Session = Depends(lambda: SessionLocal())
):
    from models import Portfolio

    portfolio = db.query(Portfolio).filter(
        Portfolio.slug == slug
    ).first()

    if not portfolio:
        raise HTTPException(status_code=404, detail="Portfolio not found")

    portfolio.is_published = 1

    db.commit()

    return {
        "message": "Portfolio published successfully",
        "public_url": f"/portfolio/{portfolio.slug}"
    }


# Get a published portfolio
@app.get("/public/portfolios/{slug}")
def get_public_portfolio(
    slug: str,
    db: Session = Depends(lambda: SessionLocal())
):
    import json
    from models import Portfolio

    portfolio = db.query(Portfolio).filter(
        Portfolio.slug == slug,
        Portfolio.is_published == 1
    ).first()

    if not portfolio:
        raise HTTPException(status_code=404, detail="Portfolio not found")

    return {
        "name": portfolio.name,
        "portfolio_data": json.loads(portfolio.portfolio_data),
        "template": portfolio.template
    }

@app.put("/portfolios/{slug}")
def update_portfolio(
    slug: str,
    request: PortfolioRequest,
    db: Session = Depends(lambda: SessionLocal())
):
    import json
    from models import Portfolio

    portfolio = db.query(Portfolio).filter(
        Portfolio.slug == slug
    ).first()

    if not portfolio:
        raise HTTPException(
            status_code=404,
            detail="Portfolio not found"
        )

    portfolio.name = request.name
    portfolio.portfolio_data = json.dumps(request.portfolio_data)
    portfolio.template = request.template

    db.commit()

    return {
        "message": "Portfolio updated successfully",
        "slug": portfolio.slug
    }



from pydantic import BaseModel
import json
import re

class InterviewRequest(BaseModel):
    jobRole: str
    experienceLevel: str
    interviewType: str
    difficulty: str
    duration: str


@app.post("/generate-interview-questions")
def generate_interview_questions(request: InterviewRequest):

    prompt = f"""
    You are an experienced technical interviewer.

    Generate exactly 5 interview questions for:

    Job Role: {request.jobRole}
    Experience Level: {request.experienceLevel}
    Interview Type: {request.interviewType}
    Difficulty: {request.difficulty}

    Requirements:
    - Questions must match the selected job role.
    - Adjust complexity to the experience level.
    - Include technical and HR questions according to interview type.
    - Return ONLY valid JSON.

    Format:
    {{
        "questions": [
            "Question 1",
            "Question 2",
            "Question 3",
            "Question 4",
            "Question 5"
        ]
    }}
    """

    try:
        result = generate_ai_response(prompt)

        if isinstance(result, dict):
            data = result
        else:
            text = str(result)
            match = re.search(r"\{.*\}", text, re.DOTALL)

            if not match:
                raise ValueError("Gemini did not return valid JSON")

            data = json.loads(match.group())

        questions = data.get("questions", [])

        if not questions:
            raise ValueError("No questions were generated")

        return {"questions": questions}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))



class InterviewEvaluationRequest(BaseModel):
    jobRole: str
    experienceLevel: str
    questions: list
    answers: list


@app.post("/evaluate-interview")
def evaluate_interview(request: InterviewEvaluationRequest):

    interview_data = []

    for i, question in enumerate(request.questions):
        answer = request.answers[i] if i < len(request.answers) else "No answer provided"

        interview_data.append({
            "question": question,
            "answer": answer
        })

    prompt = f"""
    You are an expert technical interviewer.

    Evaluate this candidate's mock interview.

    Job Role: {request.jobRole}
    Experience Level: {request.experienceLevel}

    Questions and Answers:
    {json.dumps(interview_data, indent=2)}

    Evaluate each answer based on:
    1. Technical knowledge
    2. Relevance to the question
    3. Communication clarity
    4. Problem-solving ability

    Give each category a score from 0 to 100.

    Be fair and constructive.
    Do not give high scores to incorrect or incomplete answers.
    Consider the candidate's experience level.

    Return ONLY valid JSON in this format:

    {{
      "overall_score": 75,
      "technical_knowledge": 80,
      "relevance": 75,
      "communication": 70,
      "problem_solving": 75,
      "strengths": [
        "Good understanding of basic concepts"
      ],
      "improvements": [
        "Provide more detailed explanations"
      ],
      "question_feedback": [
        {{
          "question": "Question text",
          "score": 75,
          "feedback": "Explanation of the answer quality",
          "suggested_answer": "A better example answer"
        }}
      ]
    }}
    """

    try:
        result = generate_ai_response(prompt)

        if isinstance(result, dict):
            evaluation = result
        else:
            result_text = str(result)
            match = re.search(
                r"\{.*\}",
                result_text,
                re.DOTALL
            )

            if not match:
                raise ValueError("Invalid AI evaluation response")

            evaluation = json.loads(match.group())

        return evaluation

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
# ==========================================
# AI ATS RESUME ANALYZER
# ==========================================

from fastapi import UploadFile, File, Form
from pypdf import PdfReader
from docx import Document
from io import BytesIO


def extract_resume_text(uploaded_file: UploadFile) -> str:
    """Extract readable text from a PDF or DOCX resume."""
    filename = (uploaded_file.filename or "").lower()
    file_bytes = uploaded_file.file.read()

    if filename.endswith(".pdf"):
        try:
            pdf_reader = PdfReader(BytesIO(file_bytes))
            extracted_text = "\n".join(
                page.extract_text() or "" for page in pdf_reader.pages
            )
            return extracted_text
        except Exception as exc:
            raise HTTPException(
                status_code=400,
                detail=f"Could not read the PDF file: {str(exc)}"
            )

    if filename.endswith(".docx"):
        try:
            document = Document(BytesIO(file_bytes))
            paragraph_text = [p.text for p in document.paragraphs if p.text.strip()]

            # Also extract text from tables, which are common in resumes.
            table_text = []
            for table in document.tables:
                for row in table.rows:
                    table_text.append(" | ".join(cell.text for cell in row.cells))

            return "\n".join(paragraph_text + table_text)
        except Exception as exc:
            raise HTTPException(
                status_code=400,
                detail=f"Could not read the DOCX file: {str(exc)}"
            )

    raise HTTPException(
        status_code=400,
        detail="Only PDF and DOCX files are supported."
    )


def parse_gemini_json(result):
    """Convert Gemini's dict/string response into a Python dictionary."""
    if isinstance(result, dict):
        return result

    result_text = str(result).strip()

    # Remove optional Markdown code fences.
    result_text = re.sub(r"^```(?:json)?\s*", "", result_text, flags=re.IGNORECASE)
    result_text = re.sub(r"\s*```$", "", result_text)
    result_text = result_text.strip()

    # Find the first complete JSON object without relying on a greedy regex.
    start = result_text.find("{")
    if start == -1:
        raise ValueError(
            f"Gemini did not return a JSON object. Response: {result_text[:500]}"
        )

    depth = 0
    in_string = False
    escaped = False
    end = None

    for index in range(start, len(result_text)):
        char = result_text[index]

        if in_string:
            if escaped:
                escaped = False
            elif char == "\\":
                escaped = True
            elif char == '"':
                in_string = False
            continue

        if char == '"':
            in_string = True
        elif char == "{":
            depth += 1
        elif char == "}":
            depth -= 1
            if depth == 0:
                end = index + 1
                break

    if end is None:
        raise ValueError(
            f"Gemini returned incomplete JSON. Response: {result_text[:500]}"
        )

    parsed = json.loads(result_text[start:end])
    if not isinstance(parsed, dict):
        raise ValueError("Gemini JSON response must be an object.")
    return parsed


@app.post("/analyze-resume")
async def analyze_resume(
    resume_file: UploadFile = File(...),
    job_description: str = Form(...)
):
    """Compare an uploaded resume with a job description using Gemini."""

    filename = (resume_file.filename or "").lower()
    if not filename.endswith((".pdf", ".docx")):
        raise HTTPException(
            status_code=400,
            detail="Upload your resume as a PDF or DOCX file."
        )

    if not job_description or not job_description.strip():
        raise HTTPException(
            status_code=400,
            detail="Please provide the target job description."
        )

    resume_text = extract_resume_text(resume_file)
    if not resume_text.strip():
        raise HTTPException(
            status_code=400,
            detail=(
                "No readable text was found in this file. "
                "If it is a scanned PDF, use a text-based PDF or DOCX for now."
            )
        )

    prompt = f"""
You are an expert Applicant Tracking System (ATS) resume analyst and career coach.
Compare the candidate's resume with the target job description.

CANDIDATE RESUME:
{resume_text[:25000]}

TARGET JOB DESCRIPTION:
{job_description[:15000]}

Return ONLY one valid JSON object. Do not use Markdown fences or add commentary.
Use this exact structure:
{{
  "ats_score": 0,
  "matched_keywords": [],
  "missing_keywords": [],
  "matched_skills": [],
  "missing_skills": [],
  "formatting_issues": [],
  "improvement_suggestions": [],
  "overall_feedback": ""
}}

Rules:
- ats_score must be an integer from 0 to 100.
- Assess relevance, skills, keywords, experience/projects evidence, and readability.
- List only genuinely supported matches in matched_keywords and matched_skills.
- A missing keyword is not proof that the candidate has that skill.
- Never claim the candidate has a missing skill, qualification, certification, or experience.
- Keep suggestions practical and specific to this job description.
- Identify formatting issues only when supported by the extracted resume text.
- Do not penalize the candidate merely for being a fresher when the job accepts freshers.
"""

    try:
        result = generate_ai_response(prompt)
        analysis = parse_gemini_json(result)

        # Validate and normalize the score before returning it to the frontend.
        score = analysis.get("ats_score", 0)
        try:
            score = max(0, min(100, int(score)))
        except (TypeError, ValueError):
            score = 0
        analysis["ats_score"] = score

        return {
            "status": "success",
            "analysis": analysis
        }

    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"ATS analysis failed: {str(exc)}"
        )



# ==========================================
# AI RESUME IMPROVEMENT
# ==========================================


class ResumeImprovementRequest(BaseModel):
    resume_text: str
    job_description: str
    candidate_confirmed_skills: List[str] = []


@app.post("/improve-resume")
def improve_resume(request: ResumeImprovementRequest):

    if not request.resume_text.strip():
        raise HTTPException(
            status_code=400,
            detail="Resume content is required"
        )

    if not request.job_description.strip():
        raise HTTPException(
            status_code=400,
            detail="Job description is required"
        )

    prompt = f"""
You are an expert ATS resume optimization specialist.

Your task is to improve the candidate's resume for the target job.

ORIGINAL RESUME:
{request.resume_text}

TARGET JOB DESCRIPTION:
{request.job_description}

SKILLS EXPLICITLY CONFIRMED BY THE CANDIDATE:
{request.candidate_confirmed_skills}

INSTRUCTIONS:

1. Improve the professional summary for the target job.
2. Improve project descriptions using professional language.
3. Preserve the candidate's original skills.
4. Add missing skills ONLY when explicitly confirmed by the candidate.
5. Never invent qualifications, experience, projects or certifications.
6. Preserve actual education details.
7. Improve grammar and professional wording.
8. Use relevant ATS keywords naturally.
9. Do not claim unconfirmed skills.
10. Keep the resume ATS-friendly.

TECHNICAL SKILLS FORMATTING — VERY IMPORTANT:

Do NOT return all technical skills as one long list.

Organize technical skills into the following categories
where applicable:

- Programming Languages
- Data Science & Analytics
- Machine Learning
- Deep Learning
- Generative AI & NLP
- Computer Vision
- Web Development & Frameworks
- Databases
- Cloud & DevOps
- Developer Tools

Requirements:

- Every category must have a category name.
- Each category must contain a list of skills.
- Group related skills together.
- Preserve existing genuine skills.
- Include candidate-confirmed skills in their appropriate categories.
- Do not create empty categories.
- Do not repeat skills unnecessarily.
- Do not add skills that the candidate has not confirmed.
- Return technical_skills as an array of category objects.

EXAMPLE:

"technical_skills": [
    {{
        "category": "Programming Languages",
        "skills": ["Python", "SQL"]
    }},
    {{
        "category": "Data Science & Analytics",
        "skills": ["Pandas", "NumPy", "Power BI"]
    }},
    {{
        "category": "Machine Learning",
        "skills": ["Scikit-learn", "Random Forest"]
    }},
    {{
        "category": "Deep Learning",
        "skills": ["TensorFlow", "PyTorch"]
    }},
    {{
        "category": "Generative AI & NLP",
        "skills": ["Generative AI", "LLMs", "Hugging Face"]
    }}
]

Return ONLY valid JSON using this structure:

{{
    "improved_resume": {{
        "full_name": "",
        "contact_information": "",
        "professional_summary": "",
        "technical_skills": [
            {{
                "category": "Programming Languages",
                "skills": ["Python", "SQL"]
            }}
        ],
        "education": [],
        "projects": [],
        "experience": [],
        "certifications": []
    }},
    "changes_made": [],
    "confirmed_skills_added": [],
    "skills_to_learn": [],
    "remaining_gaps": [],
    "improvement_summary": ""
}}

IMPORTANT:
- Return only valid JSON.
- Do not use Markdown code fences.
- Do not add explanations outside JSON.
- Keep all resume information truthful.
"""

    try:
        result = generate_ai_response(prompt)

        improved_data = parse_gemini_json(result)

        if not isinstance(improved_data, dict):
            raise ValueError("Invalid improvement response")

        improved_resume = improved_data.get("improved_resume")

        if not isinstance(improved_resume, dict):
            raise ValueError("Improved resume is missing")

        # Ensure technical skills use the categorized structure.
        skills = improved_resume.get("technical_skills", [])

        if isinstance(skills, list):

            categorized_skills = []

            for item in skills:

                if isinstance(item, dict):

                    category = item.get("category", "Other Skills")
                    skill_values = item.get("skills", [])

                    if isinstance(skill_values, str):
                        skill_values = [
                            s.strip()
                            for s in skill_values.split(",")
                            if s.strip()
                        ]

                    if isinstance(skill_values, list) and skill_values:

                        categorized_skills.append({
                            "category": category,
                            "skills": skill_values
                        })

                elif isinstance(item, str) and item.strip():

                    categorized_skills.append({
                        "category": "Additional Skills",
                        "skills": [item.strip()]
                    })

            improved_resume["technical_skills"] = categorized_skills

        return {
            "status": "success",
            "message": "Resume improved successfully",
            "result": improved_data
        }

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )



# ==========================================
# IMPROVE UPLOADED RESUME
# ==========================================

@app.post("/improve-uploaded-resume")
async def improve_uploaded_resume(
    resume_file: UploadFile = File(...),
    job_description: str = Form(...),
    candidate_confirmed_skills: str = Form("[]")
):

    # Validate file type
    filename = (resume_file.filename or "").lower()

    if not filename.endswith((".pdf", ".docx")):
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are supported."
        )

    # Validate job description
    if not job_description.strip():
        raise HTTPException(
            status_code=400,
            detail="Job description is required."
        )

    # Extract resume text
    resume_text = extract_resume_text(resume_file)

    if not resume_text.strip():
        raise HTTPException(
            status_code=400,
            detail="Could not extract text from the uploaded resume."
        )

    # Parse candidate-confirmed skills
    try:
        confirmed_skills = json.loads(candidate_confirmed_skills)

        if not isinstance(confirmed_skills, list):
            raise ValueError("Skills must be a JSON list.")

    except (json.JSONDecodeError, ValueError):
        raise HTTPException(
            status_code=400,
            detail="Invalid confirmed skills format."
        )

    # Reuse the existing AI improvement function
    request = ResumeImprovementRequest(
        resume_text=resume_text,
        job_description=job_description,
        candidate_confirmed_skills=confirmed_skills
    )

    return improve_resume(request)