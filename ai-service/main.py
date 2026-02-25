from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import resume, nlp, scoring

app = FastAPI(
    title="AI Mock Interview Service",
    description="AI-powered analysis service for mock interviews",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(resume.router, prefix="/parse-resume", tags=["Resume"])
app.include_router(nlp.router, prefix="/generate-questions", tags=["NLP"])
app.include_router(scoring.router, prefix="/evaluate-answer", tags=["Scoring"])


@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "AI Mock Interview Service"}


@app.get("/")
async def root():
    return {"message": "AI Mock Interview Service is running"}
