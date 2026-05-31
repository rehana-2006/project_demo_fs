
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.core.config import settings
from backend.routers import (
    auth_router, 
    profiles_router, 
    jobs_router, 
    education_router, 
    incidents_router, 
    communications_router,
    admin_router
)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.PROJECT_VERSION
)

# CORS Configuration
origins = [
    "http://localhost",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
    # Add frontend URL if different (e.g., Live Server port 5500)
    "http://127.0.0.1:5500",
    "http://localhost:5500"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins, # Use the defined origins list
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth_router, prefix="/auth", tags=["Authentication"])
app.include_router(profiles_router, tags=["Profiles"])
app.include_router(jobs_router, prefix="/jobs", tags=["Jobs"])
app.include_router(education_router, prefix="/programs", tags=["Education"])
app.include_router(incidents_router, prefix="/reports", tags=["Incidents"])
app.include_router(communications_router, tags=["Communications"])
app.include_router(admin_router, prefix="/admin", tags=["Admin"])

@app.get("/")
def root():
    return {"message": "Welcome to Job4Hope API"}
