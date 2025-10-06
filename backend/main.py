from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import json
from typing import List, Dict
import os
from collections import Counter
import statistics
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain.prompts import PromptTemplate
from langchain.chains import LLMChain
import asyncio
import warnings
import wikipedia
from SPARQLWrapper import SPARQLWrapper, JSON
import requests

# Suppress BeautifulSoup warning from Wikipedia library
warnings.filterwarnings("ignore", module="wikipedia")
warnings.filterwarnings("ignore", message="No parser was explicitly specified")

# Function to fetch company data from Wikipedia and DBpedia
def fetch_company_data(company_name):
    """
    Fetch company data using Wikipedia and DBpedia
    """
    try:
        # Fetch Wikipedia summary with better error handling
        summary = "Data not found"
        try:
            import requests
            from requests.adapters import HTTPAdapter
            from urllib3.util.retry import Retry
            
            # Set up retry strategy for Wikipedia requests
            session = requests.Session()
            retry_strategy = Retry(
                total=2,  # Reduced retries
                backoff_factor=0.5,
                status_forcelist=[429, 500, 502, 503, 504],
            )
            adapter = HTTPAdapter(max_retries=retry_strategy)
            session.mount("http://", adapter)
            session.mount("https://", adapter)
            
            wikipedia.set_lang("en")
            # Try different search terms for better matching
            search_terms = [
                company_name,
                f"{company_name} Inc",
                f"{company_name} Corporation",
                f"{company_name} Company"
            ]
            
            for term in search_terms:
                try:
                    # Temporarily suppress BeautifulSoup warnings
                    with warnings.catch_warnings():
                        warnings.simplefilter("ignore")
                        summary = wikipedia.summary(term, sentences=3)
                    if summary and summary != "Data not found":
                        break
                except:
                    continue
                    
            # If still not found, try search
            if summary == "Data not found" or not summary:
                try:
                    # Temporarily suppress BeautifulSoup warnings
                    with warnings.catch_warnings():
                        warnings.simplefilter("ignore")
                        search_results = wikipedia.search(company_name, results=3)
                    if search_results:
                        with warnings.catch_warnings():
                            warnings.simplefilter("ignore")
                            summary = wikipedia.summary(search_results[0], sentences=3)
                except:
                    pass
                    
        except Exception as e:
            print(f"Error fetching Wikipedia summary for {company_name}: {str(e)}")
            summary = "Data not found"
        
        # Fetch structured data from DBpedia
        industry = "Data not found"
        location = "Data not found"
        num_employees = "Data not found"
        revenue = "Data not found"
        abstract = "Data not found"
        
        try:
            sparql = SPARQLWrapper("https://dbpedia.org/sparql")
            # Use a more robust query with multiple search terms
            query = f"""
            SELECT ?industry ?location ?numEmployees ?revenue ?abstract WHERE {{
                ?company a dbo:Company ;
                         rdfs:label ?name ;
                         dbo:abstract ?abstract .
                FILTER (lang(?name) = 'en')
                FILTER (lang(?abstract) = 'en')
                FILTER (regex(?name, '{company_name}', 'i'))
                OPTIONAL {{ ?company dbo:industry ?industry . }}
                OPTIONAL {{ ?company dbo:location ?location . }}
                OPTIONAL {{ ?company dbo:numberOfEmployees ?numEmployees . }}
                OPTIONAL {{ ?company dbo:revenue ?revenue . }}
            }} LIMIT 1
            """
            
            sparql.setQuery(query)
            sparql.setReturnFormat(JSON)
            results = sparql.query().convert()
            
            # Safely extract data from results
            if isinstance(results, dict):
                results_data = results.get("results", {})
                if isinstance(results_data, dict):
                    bindings = results_data.get("bindings", [])
                    if isinstance(bindings, list) and len(bindings) > 0:
                        binding = bindings[0]
                        if isinstance(binding, dict):
                            industry = binding.get("industry", {}).get("value", "Data not found")
                            location = binding.get("location", {}).get("value", "Data not found")
                            num_employees = binding.get("numEmployees", {}).get("value", "Data not found")
                            revenue = binding.get("revenue", {}).get("value", "Data not found")
                            abstract = binding.get("abstract", {}).get("value", "Data not found")
        except Exception as e:
            print(f"Error fetching DBpedia data for {company_name}: {str(e)}")
        
        # Combine Wikipedia and DBpedia data
        company_data = {
            "name": company_name,
            "wikipedia_summary": summary,
            "dbpedia_industry": industry,
            "dbpedia_location": location,
            "dbpedia_employees": num_employees,
            "dbpedia_revenue": revenue,
            "dbpedia_abstract": abstract
        }
        
        return company_data
        
    except Exception as e:
        print(f"Error fetching data for {company_name}: {str(e)}")
        return {
            "name": company_name,
            "wikipedia_summary": "Data not found",
            "dbpedia_industry": "Data not found",
            "dbpedia_location": "Data not found",
            "dbpedia_employees": "Data not found",
            "dbpedia_revenue": "Data not found",
            "dbpedia_abstract": "Data not found"
        }

# Function to find similar companies using Wikipedia and DBpedia with enhanced filtering
def find_similar_companies(icp_data):
    """
    Find similar companies using Wikipedia and DBpedia based on ICP data
    """
    try:
        # Get target industries from ICP data
        industries = icp_data.get("target_industries", [])
        if not industries:
            return []
        
        # Companies to search for based on industries
        industry_keywords = {
            "Software": ["Microsoft", "Apple", "Google", "Amazon", "Meta"],
            "Technology": ["IBM", "Oracle", "Salesforce", "SAP", "Adobe"],
            "Healthcare": ["Johnson & Johnson", "Pfizer", "Roche", "Novartis", "Merck"],
            "Financial Services": ["JPMorgan Chase", "Bank of America", "Goldman Sachs", "Visa", "Mastercard"],
            "E-commerce": ["Amazon", "eBay", "Shopify", "Alibaba", "Walmart"],
            "AI/ML": ["NVIDIA", "Tesla", "Google", "Microsoft", "IBM"],
            "SaaS": ["Salesforce", "Shopify", "Slack", "Zoom", "HubSpot"],
            "Productivity": ["Microsoft", "Google", "Slack", "Notion", "Asana"]
        }
        
        # Select companies based on target industries
        companies_to_search = []
        for industry in industries:
            # Look for industry in our keywords mapping
            found_match = False
            for key, companies in industry_keywords.items():
                if key.lower() in industry.lower() or industry.lower() in key.lower():
                    companies_to_search.extend(companies)
                    found_match = True
                    break
            # If no match found, add some general tech companies
            if not found_match:
                companies_to_search.extend(["Microsoft", "Apple", "Google", "Amazon"])
        
        # Remove duplicates and limit to 10 companies
        companies_to_search = list(set(companies_to_search))[:10]
        
        # Fetch data for each company
        similar_companies = []
        for company_name in companies_to_search:
            try:
                company_data = fetch_company_data(company_name)
                
                # Create a simplified company object for the ICP
                company = {
                    "name": company_data["name"],
                    "industry": company_data["dbpedia_industry"] if company_data["dbpedia_industry"] != "Data not found" else industries[0] if industries else "Technology",
                    "website": f"https://www.{company_name.lower().replace(' ', '').replace('&', '').replace(',', '')}.com",
                    "employee_count": company_data["dbpedia_employees"] if company_data["dbpedia_employees"] != "Data not found" else None,
                    "revenue": company_data["dbpedia_revenue"] if company_data["dbpedia_revenue"] != "Data not found" else None,
                    "description": company_data["wikipedia_summary"] if company_data["wikipedia_summary"] != "Data not found" else company_data["dbpedia_abstract"]
                }
                
                # Only add companies with valid names
                if company["name"] and company["name"] != "Data not found":
                    similar_companies.append(company)
            except Exception as e:
                print(f"Error processing company {company_name}: {str(e)}")
                continue
        
        # Enhanced filtering based on ICP criteria
        # Filter by employee count if specified in ICP
        company_size_range = icp_data.get("company_size_range", "")
        if "100-2000" in company_size_range or "100–2000" in company_size_range:
            # Try to filter companies by employee count
            filtered_companies = []
            for company in similar_companies:
                try:
                    # Extract employee count from string
                    emp_count = company.get("employee_count")
                    if emp_count and emp_count != "Data not found":
                        # Handle different formats of employee count
                        if isinstance(emp_count, str):
                            # Extract numbers from string
                            import re
                            numbers = re.findall(r'\d+', emp_count)
                            if numbers:
                                emp_num = int(numbers[0])
                                if 100 <= emp_num <= 2000:
                                    filtered_companies.append(company)
                        elif isinstance(emp_count, (int, float)):
                            if 100 <= emp_count <= 2000:
                                filtered_companies.append(company)
                except:
                    # If we can't parse, include the company
                    filtered_companies.append(company)
            
            # If we have filtered results, use them; otherwise keep original list
            if filtered_companies:
                similar_companies = filtered_companies
        
        # Filter by keywords in description
        keywords = ["collaboration", "remote work", "productivity", "team", "workplace"]
        if any(keyword in " ".join(industries).lower() for keyword in ["collaboration", "remote", "productivity"]):
            # Try to filter companies by keywords in description
            keyword_filtered = []
            for company in similar_companies:
                desc = company.get("description", "").lower()
                if any(keyword in desc for keyword in keywords):
                    keyword_filtered.append(company)
            
            # If we have keyword-filtered results, use them; otherwise keep original list
            if keyword_filtered:
                similar_companies = keyword_filtered
        
        return similar_companies[:5]  # Return top 5 companies
        
    except Exception as e:
        print(f"Error finding similar companies: {str(e)}")
        return []

# Load environment variables
load_dotenv()

app = FastAPI(title="AI ICP Generator")

# Initialize LLM with Groq
try:
    llm = ChatGroq(
        model="llama-3.3-70b-versatile",
        temperature=0.7
    )
    print("LLM initialized successfully")
except Exception as e:
    print(f"Error initializing LLM: {e}")
    llm = None

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage for demo purposes (in production, use a database)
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
            "preview": uploaded_leads[:5]  # Return first 5 for preview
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
        # Determine company size category
        if avg_employee_count < 50:
            company_size_desc = "Small businesses"
        elif avg_employee_count < 500:
            company_size_desc = "Mid-sized companies"
        else:
            company_size_desc = "Large enterprises"
        
        # Format revenue range
        revenue_values = list(revenues.keys())[:3] if revenues else ["Varies"]
        
        # Enhanced ICP with AI-like enhancements (simulated)
        summary = {
            "persona_summary": f"{company_size_desc} ({min_employee_count}-{max_employee_count} employees) focusing on {', '.join(list(industries.keys())[:2])} solutions.",
            "target_industries": list(industries.keys())[:3],
            "company_size_range": f"{min_employee_count}-{max_employee_count} employees",
            "revenue_range": ", ".join(revenue_values),
            "key_roles": ["CTO", "Head of Data", "VP of Product"],
            "buying_signals": ["Recently raised funding", "Hiring for technical roles", "Investing in digital transformation"],
            "recommended_companies": []
        }
        
        # Try to enhance with AI reasoning if Groq API key is available
        groq_api_key = os.getenv("GROQ_API_KEY")
        if groq_api_key and groq_api_key != "your_groq_api_key_here" and llm is not None:
            try:
                # Use LangChain with Groq
                prompt_template = """
                You are a B2B growth strategist and sales expert. Analyze the following company data and identify the Ideal Customer Persona (ICP) with detailed insights.
                
                Data: {lead_data}
                
                Provide a comprehensive analysis with the following detailed information:
                
                1. Persona Summary: A brief 1-sentence summary of the ideal customer
                
                2. Target Industries: Array of up to 5 industries with brief explanations of why they're a good fit
                
                3. Company Size Range: Company size range (e.g., "100-500 employees") with reasoning
                
                4. Revenue Range: Revenue range (e.g., "$10M-$50M") with reasoning
                
                5. Key Roles: Array of 5 key decision maker roles with their responsibilities and influence level
                
                6. Buying Signals: Array of 5 buying signals that indicate readiness to purchase with explanations
                
                7. Pain Points: Array of 5 key challenges these companies face that our solution can address
                
                8. Goals & Objectives: Array of 5 business goals these companies typically have
                
                9. Outreach Strategy: Detailed 3-step outreach strategy including:
                   - Personalization approach
                   - Value proposition framing
                   - Follow-up sequence timing
                    
                10. Communication Channels: Array of recommended channels (email, LinkedIn, phone, etc.) with usage priority
                
                11. Content Themes: Array of 5 content themes that would resonate with these prospects
                
                12. Objection Handling: Array of 3 common objections and suggested responses
                
                IMPORTANT: Output ONLY valid JSON format with exactly these keys:
                persona_summary: A brief 1-sentence summary of the ideal customer
                target_industries: Array of up to 5 industries with brief explanations
                company_size_range: Company size range with reasoning
                revenue_range: Revenue range with reasoning
                key_roles: Array of 5 key decision maker roles with responsibilities
                buying_signals: Array of 5 buying signals with explanations
                pain_points: Array of 5 key challenges
                goals_objectives: Array of 5 business goals
                outreach_strategy: Detailed 3-step outreach strategy
                communication_channels: Array of recommended channels with priority
                content_themes: Array of 5 content themes
                objection_handling: Array of 3 common objections and responses
                recommended_companies: Empty array for now
                
                Example format:
                {{
                    "persona_summary": "Mid-sized SaaS companies focusing on AI solutions",
                    "target_industries": [
                        "Software - High demand for AI integration",
                        "Healthcare - Need for data analytics and compliance",
                        "Financial Services - Require fraud detection and risk management"
                    ],
                    "company_size_range": "100-500 employees - Large enough to afford enterprise solutions but small enough to need scalable platforms",
                    "revenue_range": "$10M-$50M - Sufficient budget for technology investments",
                    "key_roles": [
                        {{"role": "CTO", "responsibilities": "Technology strategy and implementation", "influence_level": "High"}},
                        {{"role": "Head of Data", "responsibilities": "Data infrastructure and analytics", "influence_level": "High"}}
                    ],
                    "buying_signals": [
                        "Recently raised Series A/B - Increased budget for scaling",
                        "Hiring for data roles - Investment in data capabilities"
                    ],
                    "pain_points": [
                        "Data silos preventing unified insights",
                        "High customer acquisition costs"
                    ],
                    "goals_objectives": [
                        "Improve operational efficiency by 20%",
                        "Increase customer retention rates"
                    ],
                    "outreach_strategy": {{
                        "step_1": "Personalize outreach by referencing their recent funding round and specific growth challenges",
                        "step_2": "Frame value proposition around reducing time-to-insight and improving ROI",
                        "step_3": "Follow up with case study relevant to their industry after 3 days, then product demo offer after 1 week"
                    }},
                    "communication_channels": [
                        "LinkedIn - High professional engagement",
                        "Email - Formal communication preferred"
                    ],
                    "content_themes": [
                        "AI-driven efficiency improvements",
                        "Data integration best practices"
                    ],
                    "objection_handling": [
                        {{"objection": "We don't have budget for this right now", "response": "Focus on the ROI and quick wins possible within 90 days"}}
                    ],
                    "recommended_companies": []
                }}
                """

                # Prepare data for AI analysis
                lead_summary = {
                    "total_leads": len(uploaded_leads),
                    "industries": industries,
                    "avg_employee_count": avg_employee_count,
                    "company_size_range": f"{min_employee_count}-{max_employee_count}",
                    "revenue_ranges": revenues,
                    "headquarters": headquarters
                }
                
                # Create prompt
                prompt = PromptTemplate(
                    input_variables=["lead_data"],
                    template=prompt_template
                )
                
                # Create chain using newer syntax
                chain = prompt | llm
                
                # Get AI response
                ai_response = chain.invoke({"lead_data": json.dumps(lead_summary)})
                
                # Log the AI response for verification
                print(f"AI Response: {ai_response}")
                
                try:
                    # Parse the JSON response from AI
                    if ai_response:
                        # Extract content from the response
                        if hasattr(ai_response, 'content'):
                            response_text = ai_response.content
                        else:
                            response_text = str(ai_response)
                        
                        # Ensure response_text is a string
                        if not isinstance(response_text, str):
                            response_text = str(response_text)
                        
                        # Remove markdown code block formatting if present
                        if response_text.startswith("```"):
                            # Find the end of the code block
                            end_index = response_text.find("```", 3)
                            if end_index != -1:
                                response_text = response_text[3:end_index].strip()
                                # Remove 'json' if it's at the beginning
                                if response_text.startswith("json"):
                                    response_text = response_text[4:].strip()
                        
                        # Try to parse as JSON
                        if isinstance(response_text, str):
                            ai_data = json.loads(response_text)
                        else:
                            raise ValueError("Response is not a string")
                        
                        # Update the summary with AI-generated insights
                        summary.update({
                            "persona_summary": ai_data.get("persona_summary", summary["persona_summary"]),
                            "target_industries": ai_data.get("target_industries", summary["target_industries"]),
                            "company_size_range": ai_data.get("company_size_range", summary["company_size_range"]),
                            "revenue_range": ai_data.get("revenue_range", summary["revenue_range"]),
                            "key_roles": ai_data.get("key_roles", summary["key_roles"]),
                            "buying_signals": ai_data.get("buying_signals", summary["buying_signals"]),
                            "pain_points": ai_data.get("pain_points", summary.get("pain_points", [])),
                            "goals_objectives": ai_data.get("goals_objectives", summary.get("goals_objectives", [])),
                            "outreach_strategy": ai_data.get("outreach_strategy", summary.get("outreach_strategy", {})),
                            "communication_channels": ai_data.get("communication_channels", summary.get("communication_channels", [])),
                            "content_themes": ai_data.get("content_themes", summary.get("content_themes", [])),
                            "objection_handling": ai_data.get("objection_handling", summary.get("objection_handling", [])),
                            "recommended_companies": ai_data.get("recommended_companies", summary["recommended_companies"])
                        })
                        
                        # Log the final summary for debugging
                        print(f"Final ICP Summary: {json.dumps(summary, indent=2)}")
                except (json.JSONDecodeError, TypeError) as json_error:
                    # If JSON parsing fails, continue with basic analysis
                    print(f"Failed to parse AI JSON response: {str(json_error)}")
                    pass
                except Exception as parse_error:
                    # If any other parsing error occurs, continue with basic analysis
                    print(f"Error parsing AI response: {str(parse_error)}")
                    pass
                
            except Exception as ai_error:
                # If AI processing fails, continue with basic analysis
                print(f"AI processing failed: {str(ai_error)}")
                pass
        
        # Find similar companies using Wikipedia and DBpedia
        summary["recommended_companies"] = find_similar_companies(summary)
        
        # Store the generated ICP
        generated_icps.append(summary)
        
        return summary
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating ICP: {str(e)}")