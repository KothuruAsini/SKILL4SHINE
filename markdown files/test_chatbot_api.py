#!/usr/bin/env python3
"""
SkillHire Chatbot API Test Script
Tests the chatbot API endpoint with different providers
"""

import requests
import json
import sys
import os
from pathlib import Path

# Add parent directory to path for imports
sys.path.insert(0, str(Path(__file__).parent))

BACKEND_URL = "http://localhost:8000/api/chat"

def test_chatbot(message, history=None):
    """Test the chatbot API"""
    if history is None:
        history = []
    
    payload = {
        "message": message,
        "history": history
    }
    
    try:
        response = requests.post(
            BACKEND_URL,
            json=payload,
            headers={"Content-Type": "application/json"},
            timeout=15
        )
        
        print(f"\n{'='*60}")
        print(f"📤 Request: {message}")
        print(f"📊 Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"📥 Response: {data.get('reply', 'No response')}")
            print(f"✅ SUCCESS")
            return data.get('reply')
        else:
            print(f"❌ ERROR: {response.text}")
            return None
            
    except requests.exceptions.ConnectionError:
        print(f"\n{'='*60}")
        print(f"❌ ERROR: Cannot connect to {BACKEND_URL}")
        print("Make sure Django backend is running: python manage.py runserver")
        return None
    except Exception as e:
        print(f"\n{'='*60}")
        print(f"❌ ERROR: {str(e)}")
        return None

def main():
    print("\n🤖 SkillHire Chatbot API Test")
    print(f"Backend URL: {BACKEND_URL}")
    
    # Check if backend is running
    try:
        requests.head(BACKEND_URL, timeout=5)
    except:
        print(f"\n❌ Backend is not running!")
        print("Start it with: python manage.py runserver")
        sys.exit(1)
    
    # Test conversations
    history = []
    
    test_messages = [
        "Hello",
        "What can you help me with?",
        "Tell me about technical interviews",
        "Give me a practice question"
    ]
    
    for msg in test_messages:
        reply = test_chatbot(msg, history)
        if reply:
            history.append({"sender": "user", "text": msg})
            history.append({"sender": "bot", "text": reply})
        else:
            break
    
    print(f"\n{'='*60}")
    print("✅ Test completed!")
    print(f"\n📝 Total messages: {len(history)}")

if __name__ == "__main__":
    main()
