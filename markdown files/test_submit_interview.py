"""
Test script to diagnose interview submission issues
"""
import requests
import json

BASE_URL = "http://localhost:8000"

def test_submit_interview():
    """Test the submit interview endpoint"""
    
    # You need to replace these with actual values from your database
    interview_id = 1  # Replace with actual interview ID
    access_token = "your_token_here"  # Replace with actual token
    
    url = f"{BASE_URL}/auth/api/interview/{interview_id}/submit/"
    
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {access_token}"
    }
    
    data = {
        "answers": {
            "1": "This is a test answer for question 1",
            "2": "This is a test answer for question 2"
        },
        "codeAnswers": {
            "3": "function test() {\n  return 'hello';\n}"
        },
        "violationsCount": 2,
        "timeTaken": 1200
    }
    
    print(f"Testing URL: {url}")
    print(f"Request data: {json.dumps(data, indent=2)}")
    print("\n" + "="*50 + "\n")
    
    try:
        response = requests.post(url, json=data, headers=headers)
        print(f"Status Code: {response.status_code}")
        print(f"Response Headers: {dict(response.headers)}")
        print(f"\nResponse Body:")
        
        try:
            result = response.json()
            print(json.dumps(result, indent=2))
        except:
            print(response.text)
            
    except requests.exceptions.ConnectionError:
        print("ERROR: Cannot connect to backend server!")
        print("Make sure Django is running on http://localhost:8000")
    except Exception as e:
        print(f"ERROR: {str(e)}")


def test_backend_health():
    """Check if backend is running"""
    try:
        response = requests.get(f"{BASE_URL}/auth/api/")
        print("✅ Backend is running!")
        return True
    except:
        print("❌ Backend is NOT running!")
        print("\nTo start the backend, run:")
        print("  cd d:\\Interview\\backend\\django-auth-project-main")
        print("  python manage.py runserver")
        return False


if __name__ == "__main__":
    print("="*60)
    print("INTERVIEW SUBMISSION DIAGNOSTIC TEST")
    print("="*60)
    print()
    
    print("Step 1: Checking backend health...")
    if test_backend_health():
        print("\nStep 2: Testing submit endpoint...")
        print("\n⚠️ NOTE: Update the interview_id and access_token in the script!")
        print()
        # Uncomment the line below after updating the values
        # test_submit_interview()
    else:
        print("\nPlease start the backend server first.")
