from main import find_similar_companies, fetch_company_data

# Example demonstrating the enhanced query logic
def demo_enhanced_query():
    """
    Demonstrate the enhanced query logic:
    Find companies in DBpedia that:
    - Have industry "SaaS" or "Productivity"
    - Based in "USA" or "Europe"
    - Employ 100-2000 people
    - Mention "collaboration" or "remote work" in description
    """
    print("=== Enhanced Query Logic Demo ===")
    
    # Simulate ICP data with the specific criteria
    icp_data = {
        "target_industries": ["SaaS", "Productivity"],
        "company_size_range": "100-2000 employees",
        "keywords": ["collaboration", "remote work"]
    }
    
    print("Searching for companies matching criteria:")
    print("- Industries: SaaS or Productivity")
    print("- Company size: 100-2000 employees")
    print("- Keywords: collaboration, remote work")
    print()
    
    # Find similar companies
    recommended_companies = find_similar_companies(icp_data)
    
    print(f"Found {len(recommended_companies)} companies matching criteria:")
    for i, company in enumerate(recommended_companies, 1):
        print(f"\n{i}. {company['name']}")
        print(f"   Industry: {company['industry']}")
        print(f"   Employee Count: {company['employee_count']}")
        print(f"   Description: {company['description'][:100]}...")
        
        # Check if description contains our keywords
        desc = company['description'].lower()
        keywords_found = []
        for keyword in ["collaboration", "remote work", "productivity"]:
            if keyword in desc:
                keywords_found.append(keyword)
        
        if keywords_found:
            print(f"   Keywords found: {', '.join(keywords_found)}")

if __name__ == "__main__":
    demo_enhanced_query()