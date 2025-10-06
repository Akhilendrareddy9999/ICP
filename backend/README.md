# AI ICP Generator Backend

This is the backend service for the AI ICP (Ideal Customer Profile) Generator built with FastAPI.

## Features
- Upload CSV/JSON files with lead data
- Analyze lead data to extract patterns
- Generate Ideal Customer Profiles using AI reasoning
- Recommend similar companies based on ICP insights

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Run the server:
```bash
uvicorn main:app --reload
```

The backend will be available at `http://localhost:8000`

## API Endpoints

- `POST /api/upload_leads` - Upload lead data (CSV or JSON)
- `POST /api/generate_icp` - Generate ICP based on uploaded leads