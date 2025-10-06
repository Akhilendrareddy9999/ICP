# AI ICP (Ideal Customer Profile) Generator

An AI-powered system that learns from user-uploaded lead data and automatically generates an Ideal Customer Persona (ICP) with insights and recommendations for similar companies.

## Current Status

✅ **Fully functional MVP with React frontend and FastAPI backend**

The application currently provides:
- File upload interface for CSV/JSON lead data
- Data analysis and pattern recognition
- ICP generation with visual dashboard
- Responsive UI with animations

## Features

- Upload CSV or JSON files containing lead data
- Analyze lead data to extract patterns and common attributes
- Generate Ideal Customer Profiles with structured insights
- Modern, responsive UI with animations and visualizations
- Tab-based navigation for detailed insights

## Tech Stack

### Frontend
- React.js (Vite)
- Tailwind CSS
- Framer Motion (animations)
- Axios (API requests)

### Backend
- FastAPI (Python)
- Pandas (data analysis)
- Uvicorn (ASGI server)

## Project Structure

```
.
├── backend/
│   ├── main.py              # FastAPI application
│   ├── requirements.txt     # Python dependencies
│   ├── test_api.py          # API testing script
│   └── README.md            # Backend documentation
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── FileUpload.jsx          # File upload component
│   │   │   └── EnhancedICPDisplay.jsx  # ICP visualization component
│   │   ├── App.jsx                     # Main application component
│   │   ├── index.css                   # Global styles
│   │   └── main.jsx                    # Application entry point
│   ├── public/                         # Static assets
│   ├── index.html                      # HTML template
│   ├── package.json                    # Frontend dependencies
│   ├── tailwind.config.js              # Tailwind CSS configuration
│   └── README.md                       # Frontend documentation
├── sample_leads.csv                    # Sample data for testing
├── README.md                           # Project overview
├── AI_INTEGRATION.md                   # AI enhancement guide
└── PROJECT_SUMMARY.md                  # Detailed project documentation
```

## Setup Instructions

### Prerequisites
- Node.js (v16+)
- Python (3.8+)
- npm package manager

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Run the FastAPI server:
   ```bash
   uvicorn main:app --reload
   ```

   The backend will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

   The frontend will be available at `http://localhost:5173`

## Usage

1. Start both the backend and frontend servers
2. Open the frontend in your browser (`http://localhost:5173`)
3. Upload a CSV or JSON file with lead data using the interface
4. Click "Generate ICP" to create your Ideal Customer Profile
5. View the generated ICP with insights and recommendations

## Sample Data Format

The application expects lead data with the following fields:
- Company Name
- Industry
- Employee Count
- Revenue
- Headquarters
- Website URL

See `sample_leads.csv` for an example data format.

## API Endpoints

### Backend

- `GET /` - Health check endpoint
- `POST /api/upload_leads` - Upload lead data (CSV or JSON)
- `POST /api/generate_icp` - Generate ICP based on uploaded leads

## AI Integration (Planned)

The application is designed to be enhanced with AI capabilities:

- **LangChain Integration**: For advanced LLM orchestration
- **OpenAI/Groq API**: For natural language processing and reasoning
- **Company Data APIs**: Integration with Clearbit/Crunchbase for recommendations
- **Vector Similarity**: Using FAISS/Chroma for company matching

See `AI_INTEGRATION.md` for detailed implementation guidance.

## Documentation

- `README.md` - This document
- `PROJECT_SUMMARY.md` - Comprehensive project overview
- `AI_INTEGRATION.md` - Guide for AI enhancements
- `backend/README.md` - Backend-specific documentation
- `frontend/README.md` - Frontend-specific documentation

## Future Enhancements

- Integration with Company Data APIs (Clearbit, Crunchbase)
- Advanced AI reasoning with LangChain
- User authentication for multi-user support
- Enhanced data visualization with charts
- Export functionality (PDF/CSV)
- Team collaboration features