#!/bin/bash
# Start FastAPI Server
echo "Starting FastAPI Server..."
cd "$(dirname "$0")"
python -m uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
