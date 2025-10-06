import requests
import json

# Test the backend API endpoints

# Base URL
BASE_URL = "http://localhost:8000"

def test_root():
    """Test the root endpoint"""
    response = requests.get(f"{BASE_URL}/")
    print("Root endpoint response:", response.json())

def test_upload_leads():
    """Test uploading leads"""
    # Read the sample CSV file
    with open("../sample_leads.csv", "rb") as f:
        files = {"file": ("sample_leads.csv", f, "text/csv")}
        response = requests.post(f"{BASE_URL}/api/upload_leads", files=files)
    
    print("Upload leads response:", response.json())
    return response.status_code == 200

def test_generate_icp():
    """Test generating ICP"""
    response = requests.post(f"{BASE_URL}/api/generate_icp")
    print("Generate ICP response:", response.json())

if __name__ == "__main__":
    print("Testing AI ICP Generator API")
    print("=" * 40)
    
    # Test root endpoint
    test_root()
    
    # Test upload leads
    print("\nTesting lead upload...")
    if test_upload_leads():
        print("Lead upload successful")
        
        # Test ICP generation
        print("\nTesting ICP generation...")
        test_generate_icp()
    else:
        print("Lead upload failed")