"""
Detailed example showing how the system implements the query logic:

Find companies in DBpedia that:
- Have industry "SaaS" or "Productivity"
- Based in "USA" or "Europe"
- Employ 100-2000 people
- Mention "collaboration" or "remote work" in description
"""

from main import fetch_company_data, find_similar_companies

def demonstrate_query_logic():
    print("=== Detailed Query Logic Implementation ===")
    print()
    
    # Example 1: Show how we fetch data for a specific company
    print("1. Fetching data for a specific company (Slack):")
    company_data = fetch_company_data("Slack")
    print(f"   Name: {company_data['name']}")
    print(f"   Industry: {company_data['dbpedia_industry']}")
    print(f"   Location: {company_data['dbpedia_location']}")
    print(f"   Employees: {company_data['dbpedia_employees']}")
    print(f"   Description: {company_data['wikipedia_summary'][:100]}...")
    print()
    
    # Example 2: Show how we find companies matching ICP criteria
    print("2. Finding companies matching ICP criteria:")
    icp_data = {
        "target_industries": ["SaaS", "Productivity"],
        "company_size_range": "100-2000 employees",
        "location_preferences": ["USA", "Europe"],
        "keywords": ["collaboration", "remote work"]
    }
    
    print("   ICP Criteria:")
    print("   - Industries: SaaS, Productivity")
    print("   - Company size: 100-2000 employees")
    print("   - Location: USA or Europe")
    print("   - Keywords: collaboration, remote work")
    print()
    
    # Find similar companies
    recommended_companies = find_similar_companies(icp_data)
    
    print(f"   Found {len(recommended_companies)} companies matching criteria:")
    for i, company in enumerate(recommended_companies, 1):
        print(f"   {i}. {company['name']}")
        print(f"      Industry: {company['industry']}")
        print(f"      Employee Count: {company['employee_count']}")
        print(f"      Description: {company['description'][:80]}...")
        
        # Check which criteria this company matches
        matches = []
        if company['employee_count']:
            try:
                # Try to extract employee count
                emp_str = str(company['employee_count'])
                import re
                numbers = re.findall(r'\d+', emp_str)
                if numbers:
                    emp_count = int(numbers[0])
                    if 100 <= emp_count <= 2000:
                        matches.append("Employee count")
            except:
                pass
        
        # Check keywords in description
        desc = company['description'].lower()
        keywords_found = []
        for keyword in ["collaboration", "remote work", "productivity"]:
            if keyword in desc:
                keywords_found.append(keyword)
        
        if keywords_found:
            matches.append(f"Keywords: {', '.join(keywords_found)}")
        
        if matches:
            print(f"      Matches: {', '.join(matches)}")
        print()

def show_sparql_query_example():
    print("3. Example SPARQL Query used to fetch structured data from DBpedia:")
    print("""
    PREFIX dbo: <http://dbpedia.org/ontology/>
    PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
    
    SELECT ?industry ?location ?numEmployees ?revenue ?abstract WHERE {
        ?company a dbo:Company ;
                 rdfs:label ?name ;
                 dbo:abstract ?abstract .
        FILTER (lang(?name) = 'en')
        FILTER (lang(?abstract) = 'en')
        FILTER (regex(?name, 'Company Name', 'i'))
        OPTIONAL { ?company dbo:industry ?industry . }
        OPTIONAL { ?company dbo:location ?location . }
        OPTIONAL { ?company dbo:numberOfEmployees ?numEmployees . }
        OPTIONAL { ?company dbo:revenue ?revenue . }
    } LIMIT 1
    """)
    print("This query fetches structured company data including industry, location,")
    print("employee count, revenue, and description from DBpedia.")
    print()

if __name__ == "__main__":
    demonstrate_query_logic()
    show_sparql_query_example()
    print("=== End of Demonstration ===")