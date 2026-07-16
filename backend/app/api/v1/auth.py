from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.deps import require_auth
from app.schemas.auth import LoginRequest, RegisterRequest, RefreshRequest, AuthResponse
from app.services import auth_service

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/register", response_model=AuthResponse)
async def register(data: RegisterRequest, db: AsyncSession = Depends(get_db)):
    return await auth_service.register_user(db, data)

@router.post("/login", response_model=AuthResponse)
async def login(data: LoginRequest, db: AsyncSession = Depends(get_db)):
    return await auth_service.login_user(db, data.email, data.password)

@router.post("/refresh")
async def refresh(data: RefreshRequest):
    return await auth_service.refresh_token_service(data.refresh_token)

@router.get("/me")
async def get_me(current_user=Depends(require_auth)):
    from app.schemas.auth import UserResponse
    return UserResponse.model_validate(current_user)

@router.put("/me")
async def update_me(data: dict, current_user=Depends(require_auth), db: AsyncSession = Depends(get_db)):
    for key, value in data.items():
        if hasattr(current_user, key) and key not in ("id", "role", "is_active", "password_hash", "created_at", "updated_at"):
            setattr(current_user, key, value)
    await db.commit()
    await db.refresh(current_user)
    from app.schemas.auth import UserResponse
    return UserResponse.model_validate(current_user)
