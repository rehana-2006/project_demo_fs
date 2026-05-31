"""
Simple script to test parent registration
Run this to verify the registration endpoint is working
"""
import requests
import json

API_BASE = 'http://localhost:8000'

print("=" * 50)
print("PARENT REGISTRATION TEST")
print("=" * 50)

# Test data
test_email = "testparent123@example.com"
test_password = "Test123"

try:
    # Step 1: Register
    print("\n1. Registering new parent user...")
    register_data = {
        "email": test_email,
        "password": test_password,
        "role": "parent"
    }
    
    response = requests.post(
        f"{API_BASE}/auth/register",
        json=register_data
    )
    
    if response.status_code == 200:
        print("   ✅ User registered successfully!")
    else:
        print(f"   ❌ Registration failed: {response.text}")
        exit(1)
    
    # Step 2: Login
    print("\n2. Logging in...")
    login_data = {
        "username": test_email,
        "password": test_password
    }
    
    response = requests.post(
        f"{API_BASE}/auth/login",
        data=login_data
    )
    
    if response.status_code == 200:
        token_data = response.json()
        token = token_data['access_token']
        print("   ✅ Login successful!")
        print(f"   Token: {token[:50]}...")
    else:
        print(f"   ❌ Login failed: {response.text}")
        exit(1)
    
    # Step 3: Create Profile
    print("\n3. Creating parent profile...")
    profile_data = {
        "full_name": "Test Parent",
        "phone": "9876543210",
        "location": "Mumbai, Maharashtra",
        "details": {
            "skills": ["cooking", "tailoring"],
            "experience_summary": "5 years of cooking experience",
            "availability": ["weekdays"]
        },
        "children": [
            {
                "name": "Test Child",
                "age": 8,
                "grade": "3",
                "school_status": "attending",
                "interests": "Reading, Sports"
            }
        ]
    }
    
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    response = requests.post(
        f"{API_BASE}/parents/profile",
        json=profile_data,
        headers=headers
    )
    
    if response.status_code == 200:
        print("   ✅ Profile created successfully!")
        profile = response.json()
        print(f"   Parent ID: {profile['id']}")
        print(f"   Name: {profile['full_name']}")
        print(f"   Children: {len(profile['children'])}")
    else:
        print(f"   ❌ Profile creation failed: {response.text}")
        exit(1)
    
    print("\n" + "=" * 50)
    print("✅ ALL TESTS PASSED!")
    print("=" * 50)
    print("\nParent registration is working correctly!")
    print(f"You can now login with:")
    print(f"  Email: {test_email}")
    print(f"  Password: {test_password}")
    
except requests.exceptions.ConnectionError:
    print("\n❌ ERROR: Cannot connect to server!")
    print("Make sure the server is running:")
    print("  python -m uvicorn backend.main:app --reload")
except Exception as e:
    print(f"\n❌ ERROR: {str(e)}")
