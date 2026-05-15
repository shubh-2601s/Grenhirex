# 🚀 GrenHirex — AI-Powered Job Portal

A production-ready full-stack job portal with resume analysis, custom ATS scoring, and an AI-powered interview system.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, React Router, Axios |
| Backend | Spring Boot 3, Spring Security (JWT), Spring Data JPA |
| AI Service | Python FastAPI, spaCy NLP, Google Gemini API |
| Database | MySQL |

## Architecture

```
React (3000) → Spring Boot (8080) → FastAPI AI Service (8000) → MySQL (3306)
                                  → Gemini API (Interview only)
```

## Folder Structure

```
GrenHirex/
├── frontend/          # React.js application
├── backend/           # Spring Boot REST API
├── ai-service/        # FastAPI AI microservice
├── .env.example       # Environment variable template
├── .gitignore
└── README.md
```

## Prerequisites

- **Java** 17+
- **Maven** 3.8+
- **Node.js** 18+ & npm
- **Python** 3.10+
- **MySQL** 8.0+ (running locally)

## Local Development Guide

### Prerequisite: MySQL Setup
Ensure MySQL is running and create the database:
```sql
CREATE DATABASE jobportal;
```

### Terminal 1: AI Service (FastAPI)
1. `cd ai-service`
2. `python -m venv venv`
3. `.\venv\Scripts\Activate` (Windows) or `source venv/bin/activate` (Mac/Linux)
4. `pip install -r requirements.txt`
5. `python -m spacy download en_core_web_sm`
6. `uvicorn main:app --reload --port 8000`

### Terminal 2: Backend (Spring Boot)
1. `cd backend`
2. `mkdir uploads\resumes` (Create folder for locally stored resumes)
3. `mvn spring-boot:run`

### Terminal 3: Frontend (React)
1. `cd frontend`
2. `npm install`
3. `npm start`

## Environment Variables

See `.env.example` at the root for all required variables.

| Variable | Service | Description |
|---|---|---|
| `REACT_APP_API_URL` | Frontend | Spring Boot base URL |
| `DB_URL` | Backend | MySQL JDBC URL |
| `DB_USERNAME` | Backend | MySQL username |
| `DB_PASSWORD` | Backend | MySQL password |
| `JWT_SECRET` | Backend | HS256 signing secret (min 32 chars) |
| `AI_SERVICE_URL` | Backend | FastAPI base URL |
| `GEMINI_API_KEY` | AI Service | Google Gemini API key |

## Features

### Job Seeker
- Sign up / Login (JWT)
- Profile: skills, education, experience, resume upload
- Browse & filter job listings
- Apply to jobs with one click
- **ATS Resume Analyzer** — custom skill-match scoring (no AI)
- **AI Interview** — Gemini-powered questions + feedback
- Application tracking (Applied / Shortlisted / Rejected)
- Messaging / mentorship

### Employer
- Post, edit, delete jobs
- View applicants with ATS score & interview score
- Shortlist or reject applicants
- Send messages

## ATS Scoring (Custom Logic)

```
ATS Score = (Matched Skills ∩ Required Skills) / Required Skills × 100
```
Implemented in pure Java — no external AI APIs used.

## API Endpoints

### Auth
- `POST /api/auth/signup`
- `POST /api/auth/login`

### Users
- `GET /api/users/profile`
- `PUT /api/users/profile`
- `POST /api/users/resume`

### Jobs
- `GET /api/jobs` — All jobs (public)
- `GET /api/jobs/recommended` — Skill-matched jobs *(SEEKER)*
- `GET /api/jobs/employer/mine` — Employer's posted jobs *(EMPLOYER)*
- `POST /api/jobs` *(EMPLOYER)*
- `PUT /api/jobs/{id}` *(EMPLOYER)*
- `DELETE /api/jobs/{id}` *(EMPLOYER)*

### Applications
- `POST /api/applications`
- `GET /api/applications/mine` *(SEEKER)*
- `GET /api/applications/job/{jobId}` *(EMPLOYER)*
- `PATCH /api/applications/{id}/status` *(EMPLOYER)*

### AI Interview
- `POST /api/interviews/start`
- `POST /api/interviews/submit`
- `GET /api/interviews/mine`

### Messages
- `GET /api/messages` — All my messages
- `GET /api/messages/{userId}` — Conversation with user
- `POST /api/messages`

### AI Service (FastAPI on port 8000)
- `POST /parse-resume`
- `POST /generate-questions`
- `POST /analyze-response`

## Troubleshooting

| Symptom | Fix |
|---|---|
| 400 on `/api/jobs` | Check DB role values match enum (SEEKER/EMPLOYER/ADMIN/USER) |
| 403 Forbidden | Restart backend to reload JWT role mapping |
| Jobs not showing | Click Search or check backend logs |
| AI Interview fails | Add GEMINI_API_KEY to `ai-service/.env` |
| Resume not parsed | Ensure FastAPI service is running on port 8000 |
