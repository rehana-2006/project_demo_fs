# Job4Hope - Full Stack Project

## Project Overview
Job4Hope is a platform connecting parents with employment opportunities to prevent child labor. This is a full-stack application comprising a Python FastAPI backend and a static HTML/JS/CSS frontend.

## Prerequisites
- **Python 3.10+** installed.
- **PostgreSQL** installed and running.

## Deployment / Running Instructions

### 1. Database Setup
Ensure PostgreSQL is running. By default, the app connects to:
- **Database**: `job_4_hope`
- **User**: `postgres`
- **Password**: `AcademyRootPassword`
- **Host**: `localhost:5432`

**To change these credentials**, edit `backend/core/config.py` or set environment variables (recommended for production).

First time setup:
```bash
cd backend
# Create the database tables
python create_db.py
# (Optional) Seed initial data
python seed_admin.py
```

### 2. Running the Backend
You can use the provided `run_backend.bat` script (double-click it), or run manually:

```bash
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```
The server will start at `http://localhost:8000`.

### 3. Running the Frontend
The frontend consists of static files.
- Open `index.html` in your web browser.
- For a better development experience, use a local server (like Live Server in VS Code).

## Project Architecture
- **Backend**: FastAPI (Python) - Handles API requests, authentication, and database interactions.
- **Frontend**: HTML5, CSS3, JavaScript - Consumes the API.
- **Style**: Pure CSS with responsive design (Mobile-First approach).

## Responsiveness & Design
The responsive navigation logic has been refactored to use pure CSS (Media Queries), removing dependence on external JavaScript for layout changes.

## API Documentation
Once the backend is running, visit:
- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`
