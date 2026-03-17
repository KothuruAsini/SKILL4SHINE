"""
Resume Builder API Testing Script
Tests all 6 resume API endpoints to verify backend connections
"""

import requests
import json
from datetime import datetime

BASE_URL = "http://localhost:8000"
TEST_USER_ID = 1

# Sample resume data for testing
SAMPLE_RESUME_DATA = {
    "personalInfo": {
        "fullName": "John Doe",
        "email": "john.doe@example.com",
        "phone": "+1-555-0123",
        "location": "San Francisco, CA",
        "website": "https://johndoe.dev"
    },
    "summary": "Experienced software engineer with 5+ years in full-stack development",
    "experience": [
        {
            "id": "exp1",
            "company": "Tech Corp",
            "role": "Senior Software Engineer",
            "location": "San Francisco, CA",
            "startDate": "2020-01",
            "endDate": "Present",
            "current": True,
            "description": "Led development of microservices architecture"
        }
    ],
    "education": [
        {
            "id": "edu1",
            "school": "University of California",
            "degree": "Bachelor of Science in Computer Science",
            "location": "Berkeley, CA",
            "graduationDate": "2019-05",
            "gpa": "3.8"
        }
    ],
    "skills": ["Python", "JavaScript", "React", "Django"],
    "toolsAndTech": ["Docker", "AWS", "PostgreSQL"],
    "languages": ["English", "Spanish"],
    "projects": [],
    "certifications": [],
    "achievements": [],
    "internships": []
}

def print_test_header(test_name):
    """Print formatted test header"""
    print(f"\n{'='*60}")
    print(f"TEST: {test_name}")
    print(f"{'='*60}")

def print_result(success, message):
    """Print formatted test result"""
    status = "✅ PASS" if success else "❌ FAIL"
    print(f"{status} - {message}")

def test_save_resume():
    """Test POST /api/resume/save/ - Save a new resume"""
    print_test_header("Save Resume")
    
    url = f"{BASE_URL}/api/resume/save/"
    payload = {
        "user_id": TEST_USER_ID,
        "resume_data": json.dumps(SAMPLE_RESUME_DATA),
        "template": "Classic"
    }
    
    try:
        response = requests.post(url, json=payload)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code == 200:
            data = response.json()
            if data.get('success'):
                print_result(True, "Resume saved successfully")
                return True
            else:
                print_result(False, f"Save failed: {data.get('message')}")
                return False
        else:
            print_result(False, f"HTTP {response.status_code}")
            return False
    except Exception as e:
        print_result(False, f"Exception: {str(e)}")
        return False

def test_load_resume():
    """Test GET /api/resume/<user_id>/ - Load user's resume"""
    print_test_header("Load Resume")
    
    url = f"{BASE_URL}/api/resume/{TEST_USER_ID}/"
    
    try:
        response = requests.get(url)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code == 200:
            data = response.json()
            if 'resume_data' in data:
                print_result(True, "Resume loaded successfully")
                return True
            else:
                print_result(False, "Response missing resume_data")
                return False
        else:
            print_result(False, f"HTTP {response.status_code}")
            return False
    except Exception as e:
        print_result(False, f"Exception: {str(e)}")
        return False

def test_enhance_content():
    """Test POST /api/resume/enhance/ - AI content enhancement"""
    print_test_header("Enhance Content")
    
    url = f"{BASE_URL}/api/resume/enhance/"
    payload = {
        "section": "Professional Summary",
        "content": "I am a software developer with experience in web development"
    }
    
    try:
        response = requests.post(url, json=payload)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code == 200:
            data = response.json()
            if data.get('success') and 'enhanced_content' in data:
                print_result(True, "Content enhanced successfully")
                print(f"Original Length: {data.get('original_length')}")
                print(f"Enhanced Length: {data.get('enhanced_length')}")
                return True
            else:
                print_result(False, f"Enhancement failed: {data.get('message')}")
                return False
        else:
            print_result(False, f"HTTP {response.status_code}")
            return False
    except Exception as e:
        print_result(False, f"Exception: {str(e)}")
        return False

def test_parse_resume():
    """Test POST /api/resume/parse/ - Parse resume text"""
    print_test_header("Parse Resume Text")
    
    url = f"{BASE_URL}/api/resume/parse/"
    sample_text = """
    JOHN DOE
    john.doe@example.com | +1-555-0123
    San Francisco, CA
    
    PROFESSIONAL SUMMARY
    Experienced software engineer with expertise in full-stack development
    
    EXPERIENCE
    Senior Software Engineer at Tech Corp
    San Francisco, CA | 2020 - Present
    - Led development of microservices architecture
    - Mentored junior developers
    
    EDUCATION
    Bachelor of Science in Computer Science
    University of California, Berkeley | 2019
    GPA: 3.8
    
    SKILLS
    Python, JavaScript, React, Django, Docker, AWS
    """
    
    payload = {"text": sample_text}
    
    try:
        response = requests.post(url, json=payload)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code == 200:
            data = response.json()
            if data.get('success') and 'parsed_data' in data:
                print_result(True, "Resume parsed successfully")
                parsed = data.get('parsed_data', {})
                print(f"Found Email: {parsed.get('personalInfo', {}).get('email')}")
                print(f"Found Phone: {parsed.get('personalInfo', {}).get('phone')}")
                return True
            else:
                print_result(False, f"Parsing failed: {data.get('message')}")
                return False
        else:
            print_result(False, f"HTTP {response.status_code}")
            return False
    except Exception as e:
        print_result(False, f"Exception: {str(e)}")
        return False

def test_list_resumes():
    """Test GET /api/resume/list/<user_id>/ - List all user's resumes"""
    print_test_header("List All Resumes")
    
    url = f"{BASE_URL}/api/resume/list/{TEST_USER_ID}/"
    
    try:
        response = requests.get(url)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code == 200:
            data = response.json()
            if data.get('success') and 'resumes' in data:
                count = data.get('count', 0)
                print_result(True, f"Found {count} resume(s)")
                return True
            else:
                print_result(False, "Response missing resumes list")
                return False
        else:
            print_result(False, f"HTTP {response.status_code}")
            return False
    except Exception as e:
        print_result(False, f"Exception: {str(e)}")
        return False

def test_delete_resume():
    """Test DELETE /api/resume/delete/<resume_id>/ - Delete a resume"""
    print_test_header("Delete Resume")
    
    # First, get the resume ID from list
    list_url = f"{BASE_URL}/api/resume/list/{TEST_USER_ID}/"
    try:
        list_response = requests.get(list_url)
        if list_response.status_code == 200:
            resumes = list_response.json().get('resumes', [])
            if resumes:
                resume_id = resumes[0]['id']
                print(f"Testing delete on Resume ID: {resume_id}")
                
                # Delete the resume
                delete_url = f"{BASE_URL}/api/resume/delete/{resume_id}/"
                response = requests.delete(delete_url)
                print(f"Status Code: {response.status_code}")
                print(f"Response: {json.dumps(response.json(), indent=2)}")
                
                if response.status_code == 200:
                    data = response.json()
                    if data.get('success'):
                        print_result(True, "Resume deleted successfully")
                        return True
                    else:
                        print_result(False, f"Delete failed: {data.get('message')}")
                        return False
                else:
                    print_result(False, f"HTTP {response.status_code}")
                    return False
            else:
                print_result(False, "No resumes found to delete (create one first)")
                return False
        else:
            print_result(False, "Could not fetch resumes list")
            return False
    except Exception as e:
        print_result(False, f"Exception: {str(e)}")
        return False

def run_all_tests():
    """Run all API tests and generate report"""
    print("\n" + "="*60)
    print("RESUME BUILDER API TEST SUITE")
    print("="*60)
    print(f"Testing against: {BASE_URL}")
    print(f"Test User ID: {TEST_USER_ID}")
    print(f"Started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    results = {
        "Save Resume": test_save_resume(),
        "Load Resume": test_load_resume(),
        "Enhance Content": test_enhance_content(),
        "Parse Resume": test_parse_resume(),
        "List Resumes": test_list_resumes(),
        # Note: Delete test should be last as it removes data
        # Uncomment if you want to test delete:
        # "Delete Resume": test_delete_resume()
    }
    
    # Summary
    print("\n" + "="*60)
    print("TEST SUMMARY")
    print("="*60)
    
    passed = sum(1 for result in results.values() if result)
    total = len(results)
    
    for test_name, result in results.items():
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} - {test_name}")
    
    print(f"\n{'='*60}")
    print(f"Results: {passed}/{total} tests passed")
    print(f"Success Rate: {(passed/total*100):.1f}%")
    print(f"Completed at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("="*60 + "\n")
    
    if passed == total:
        print("🎉 ALL TESTS PASSED! Resume Builder API is working correctly.")
    else:
        print("⚠️  Some tests failed. Check the output above for details.")
    
    return passed == total

if __name__ == "__main__":
    print("\n🚀 Starting Resume Builder API Tests...")
    print("Make sure Django server is running on http://localhost:8000")
    input("Press Enter to continue...")
    
    success = run_all_tests()
    exit(0 if success else 1)
