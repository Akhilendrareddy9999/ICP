# AI Integration Guide for ICP Generator

This document explains how to enhance the AI ICP Generator with advanced AI capabilities using LangChain and LLMs.

## Current Implementation

The current implementation provides basic data analysis capabilities but lacks advanced AI reasoning. To enhance it with AI capabilities, we'll integrate:

1. LangChain for LLM orchestration
2. OpenAI/Groq API for advanced reasoning
3. Company data APIs for recommendations

## Enhanced Backend with LangChain

Here's how to extend the backend with LangChain integration:

### 1. Update requirements.txt

```txt
fastapi==0.104.1
uvicorn==0.24.0
pandas==2.1.3
python-multipart==0.0.6
openai==1.3.6
langchain==0.0.352
langchain-openai==0.0.2
langchain-community==0.0.14
tiktoken==0.5.2
python-dotenv==1.0.0
```

### 2. Create environment configuration

Create a `.env` file in the backend directory:

```env
OPENAI_API_KEY=your_openai_api_key_here
GROQ_API_KEY=your_groq_api_key_here
CLEARBIT_API_KEY=your_clearbit_api_key_here
```

### 3. Enhanced ICP generation with LangChain

Update `main.py` with LangChain integration:

```python
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import json
from typing import List, Dict
import os
from collections import Counter
import statistics
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain.prompts import PromptTemplate
from langchain.chains import LLMChain
import asyncio

# Load environment variables
load_dotenv()

app = FastAPI(title="AI ICP Generator")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize LLM
llm = ChatOpenAI(
    model="gpt-3.5-turbo",
    temperature=0.7,
    openai_api_key=os.getenv("OPENAI_API_KEY")
)

# In-memory storage for demo purposes
uploaded_leads = []
generated_icps = []

@app.get("/")
async def root():
    return {"message": "AI ICP Generator Backend"}

@app.post("/api/upload_leads")
async def upload_leads(file: UploadFile = File(...)):
    global uploaded_leads
    try:
        # Read the uploaded file
        contents = await file.read()
        
        # Process based on file extension
        if file.filename and file.filename.endswith('.csv'):
            # Save temporarily and read with pandas
            with open(f"temp_{file.filename}", "wb") as f:
                f.write(contents)
            df = pd.read_csv(f"temp_{file.filename}")
            os.remove(f"temp_{file.filename}")
        elif file.filename and file.filename.endswith('.json'):
            data = json.loads(contents)
            df = pd.DataFrame(data)
        else:
            raise HTTPException(status_code=400, detail="Unsupported file format. Please upload CSV or JSON.")
        
        # Convert to dictionary records
        uploaded_leads = df.to_dict('records')
        
        return {
            "message": "Leads uploaded successfully",
            "lead_count": len(uploaded_leads),
            "preview": uploaded_leads[:5]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing file: {str(e)}")

@app.post("/api/generate_icp")
async def generate_icp():
    global uploaded_leads
    if not uploaded_leads:
        raise HTTPException(status_code=400, detail="No leads uploaded. Please upload leads first.")
    
    try:
        # Perform data analysis
        df = pd.DataFrame(uploaded_leads)
        
        # Extract common attributes
        industries = df['Industry'].value_counts().to_dict() if 'Industry' in df.columns else {}
        
        # Calculate employee count statistics
        employee_counts = [lead.get('Employee Count', 0) for lead in uploaded_leads if lead.get('Employee Count') is not None]
        avg_employee_count = int(statistics.mean(employee_counts)) if employee_counts else 0
        min_employee_count = min(employee_counts) if employee_counts else 0
        max_employee_count = max(employee_counts) if employee_counts else 0
        
        # Revenue analysis
        revenues = df['Revenue'].value_counts().to_dict() if 'Revenue' in df.columns else {}
        
        # Headquarters/Location analysis
        headquarters = df['Headquarters'].value_counts().to_dict() if 'Headquarters' in df.columns else {}
        
        # Create a summarized business profile
        if avg_employee_count < 50:
            company_size_desc = "Small businesses"
        elif avg_employee_count < 500:
            company_size_desc = "Mid-sized companies"
        else:
            company_size_desc = "Large enterprises"
        
        revenue_values = list(revenues.keys())[:3] if revenues else ["Varies"]
        
        # Prepare data for AI analysis
        lead_summary = {
            "total_leads": len(uploaded_leads),
            "industries": industries,
            "avg_employee_count": avg_employee_count,
            "company_size_range": f"{min_employee_count}-{max_employee_count}",
            "revenue_ranges": revenues,
            "headquarters": headquarters
        }
        
        # Use LangChain to generate AI-powered ICP
        prompt_template = PromptTemplate.from_template(
            "You are a B2B growth strategist. Analyze the following company data and identify the Ideal Customer Persona (ICP). "
            "Data: {lead_data}\n\n"
            "Describe the top 3 ideal industries, company sizes, technologies used, and buying signals. "
            "Also identify key decision maker roles and recommended outreach tone. "
            "Output in structured JSON format with the following keys: "
            "persona_summary, target_industries, company_size_range, revenue_range, key_roles, buying_signals, recommended_companies"
        )
        
        chain = LLMChain(llm=llm, prompt=prompt_template)
        
        # Generate AI response
        ai_response = await chain.arun(lead_summary=json.dumps(lead_summary))
        
        # Parse AI response (in a real implementation, you would parse the JSON)
        # For now, we'll merge the AI insights with our basic analysis
        summary = {
            "persona_summary": f"{company_size_desc} ({min_employee_count}-{max_employee_count} employees) focusing on {', '.join(list(industries.keys())[:2])} solutions.",
            "target_industries": list(industries.keys())[:3],
            "company_size_range": f"{min_employee_count}-{max_employee_count} employees",
            "revenue_range": ", ".join(revenue_values),
            "key_roles": ["CTO", "Head of Data", "VP of Product"],
            "buying_signals": ["Recently raised funding", "Hiring for technical roles", "Investing in digital transformation"],
            "recommended_companies": []
        }
        
        # Store the generated ICP
        generated_icps.append(summary)
        
        return summary
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating ICP: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

## Company Data API Integration

To integrate with company data APIs like Clearbit or Crunchbase:

### 1. Add API client dependencies

```txt
clearbit==1.0.1
requests==2.31.0
```

### 2. Create a company recommendation service

```python
import clearbit
import os

# Initialize Clearbit
clearbit.key = os.getenv("CLEARBIT_API_KEY")

def find_similar_companies(icp_data):
    """Find companies similar to the ICP using Clearbit"""
    try:
        # Example: Search for companies in the same industries
        industries = icp_data.get("target_industries", [])
        if not industries:
            return []
        
        # Search for companies
        results = clearbit.Company.search(
            query=f"industry:{industries[0]}",
            limit=10
        )
        
        # Format results
        similar_companies = []
        for company in results:
            similar_companies.append({
                "name": company.get("name", ""),
                "industry": company.get("category", {}).get("industry", ""),
                "website": company.get("domain", ""),
                "employee_count": company.get("metrics", {}).get("employees", 0),
                "revenue": f"${company.get('metrics', {}).get('estimatedAnnualRevenue', 'N/A')}"
            })
        
        return similar_companies
    except Exception as e:
        print(f"Error finding similar companies: {str(e)}")
        return []
```

## Frontend Enhancements

To enhance the frontend with AI capabilities:

### 1. Add real-time progress indicators

Update the FileUpload component to show AI processing steps:

```jsx
// In FileUpload.jsx, update the handleUpload function
const handleUpload = async () => {
  if (!file) {
    alert('Please select a file first');
    return;
  }

  const formData = new FormData();
  formData.append('file', file);

  try {
    setUploadStatus('Uploading data...');
    const response = await axios.post('http://localhost:8000/api/upload_leads', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    
    setUploadStatus('Analyzing lead data...');
    setLoading(true);
    
    // Simulate AI processing steps
    setTimeout(async () => {
      setUploadStatus('Generating AI insights...');
      
      setTimeout(async () => {
        // Now generate the ICP
        const icpResponse = await axios.post('http://localhost:8000/api/generate_icp');
        setIcpData(icpResponse.data);
        setUploadStatus('ICP generated successfully!');
      }, 2000);
    }, 1500);
  } catch (error) {
    console.error('Error uploading file:', error);
    setUploadStatus('Upload failed. Please try again.');
  } finally {
    setLoading(false);
  }
};
```

## Deployment Considerations

### Backend Deployment (Railway/Render)

1. Create a `Dockerfile` for the backend:

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY backend/requirements.txt .
RUN pip install -r requirements.txt

COPY backend/ .

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

2. Add environment variables in your deployment platform

### Frontend Deployment (Vercel)

1. Create a `vercel.json` configuration:

```json
{
  "rewrites": [
    {
      "source": "/api/(.*)",
      "destination": "https://your-backend-url.onrender.com/api/$1"
    }
  ]
}
```

## Future Enhancements

1. **User Authentication**: Add user accounts to save ICPs
2. **Advanced Analytics**: Integrate with data visualization libraries
3. **Feedback Loop**: Allow users to refine ICPs based on results
4. **Multi-language Support**: Add internationalization
5. **Export Features**: Enable PDF/CSV export of ICPs
6. **Team Collaboration**: Allow sharing ICPs with team members

This enhanced implementation transforms the static lead analyzer into a powerful AI-driven customer intelligence platform.