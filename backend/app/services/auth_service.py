from datetime import datetime, timedelta
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from passlib.context import CryptContext
import jwt
from jwt import PyJWTError
from sqlalchemy.exc import IntegrityError

from app.core.config import settings
from app.models.user import User
from app.schemas.user import UserCreate, UserResponse

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def get_password_hash(password: str) -> str:
    """Hash a password for storing."""
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a stored password against provided password."""
    return pwd_context.verify(plain_password, hashed_password)

async def create_user(db: AsyncSession, user: UserCreate) -> User:
    """
    Create a new user with hashed password.

    Returns:
        User: Created user object
    Raises:
        ValueError: If user with this email already exists
    """
    # First, check if the email already exists
    result = await db.execute(select(User).filter(User.email == user.email))
    existing_user = result.scalars().first()
    if existing_user:
        raise ValueError("Email already exists")

    # Create new user with hashed password
    db_user = User(
        email=user.email,
        password_hash=get_password_hash(user.password),
    )

    try:
        db.add(db_user)
        await db.commit()
        await db.refresh(db_user)
        return db_user
    except IntegrityError:
        await db.rollback()
        raise ValueError("Email already exists")
