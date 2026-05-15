from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from routers import resume, interview

load_dotenv()

app = FastAPI(
    title="Job Portal AI Service",
    description="Resume parsing and AI interview service",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:8080"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(resume.router)
app.include_router(interview.router)


@app.get("/")
def root():
    return {"message": "Job Portal AI Service is running"}
