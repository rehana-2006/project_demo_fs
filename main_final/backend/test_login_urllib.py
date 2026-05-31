import urllib.request
import urllib.parse
import json

url = "http://localhost:8000/auth/login"
data = urllib.parse.urlencode({
    "username": "admin@job4hope.org",
    "password": "admin"
}).encode("utf-8")

try:
    req = urllib.request.Request(url, data=data, method="POST")
    with urllib.request.urlopen(req) as response:
        print(f"Status: {response.status}")
        print(response.read().decode("utf-8"))
except urllib.error.HTTPError as e:
    print(f"HTTP Error: {e.code} {e.reason}")
    print(e.read().decode("utf-8"))
except Exception as e:
    print(f"Error: {e}")
