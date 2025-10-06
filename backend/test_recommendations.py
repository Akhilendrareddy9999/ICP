from main import find_similar_companies

# Test the recommendation system
icp_data = {
    "target_industries": ["Software", "Technology"]
}

print("Testing recommendation system...")
recommended_companies = find_similar_companies(icp_data)
print(f"Found {len(recommended_companies)} companies:")
for company in recommended_companies:
    print(f"  - {company['name']}: {company['industry']}")