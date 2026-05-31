from backend.db.session import SessionLocal
from backend.models.users import User

db = SessionLocal()
user = db.query(User).filter(User.email == "admin@job4hope.org").first()
if user:
    print(f"User found: {user.email}, Role: {user.role}, HashedPassword: {user.hashed_password[:10]}...")
else:
    print("User NOT found")
db.close()
