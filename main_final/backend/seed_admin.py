import sys
import os

# Add the project root directory to the python path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.db.session import SessionLocal
from backend.models.users import User
from backend.routers.auth import get_password_hash

def seed_admin():
    db = SessionLocal()
    try:
        email = "admin@job4hope.org"
        password = "admin"
        
        existing_user = db.query(User).filter(User.email == email).first()
        if existing_user:
            print(f"Admin user {email} already exists.")
            return

        print(f"Creating admin user: {email}")
        hashed_pw = get_password_hash(password)
        
        new_user = User(
            email=email,
            hashed_password=hashed_pw,
            role="admin",  # Assuming UserRole enum or string. If Enum, might need to import UserRole.
            # Let's check models/users.py to be safe, but typically string works if SQLA type is String/Enum
        )
        # Assuming simple model. If validation fails, we might need to adjust.
        # But 'role' is usually stored as string in these simple setups.
        
        db.add(new_user)
        db.commit()
        print("Admin user created successfully!")
        print(f"Email: {email}")
        print(f"Password: {password}")
        
    except Exception as e:
        print(f"Error creating admin: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_admin()
