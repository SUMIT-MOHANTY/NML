from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.schemas.user import UserCreate, UserResponse
from app.services.auth_service import create_user
from app.db.session import get_db

router = APIRouter()

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(user: UserCreate, db: AsyncSession = Depends(get_db)):
    """
    Register a new user.

    Args:
        user: User registration data
        db: Database session dependency

    Returns:
        UserResponse: Created user data

    Raises:
        HTTP 409: If user with this email already exists
    """
    try:
        db_user = await create_user(db, user)
        return db_user
    except ValueError as e:
        if str(e) == "Email already exists":
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email already exists"
            )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
