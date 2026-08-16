from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordBearer
from app.models.user import UserCreate, UserResponse, UserInDB, Token, LoginRequest
from app.database import db, str_objectid
from app.auth.security import get_password_hash, verify_password
from app.auth.jwt_handler import create_access_token, verify_access_token
from datetime import datetime

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login")

async def get_current_user(token: str = Depends(oauth2_scheme)):
    payload = verify_access_token(token)
    if not payload:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token")
    email = payload.get("sub")
    if not email:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token payload")
    user = await db.users.find_one({"email": email.strip().lower()})
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return str_objectid(user)

@router.post("/register", response_model=UserResponse)
async def register(user: UserCreate):
    if user.role not in ("customer",):
        raise HTTPException(status_code=403, detail="Self-registration is only allowed for customer accounts. Staff and admin accounts are provisioned by an administrator.")

    clean_email = user.email.strip().lower()
    existing_user = await db.users.find_one({"email": clean_email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    user_dict = user.model_dump(mode="json")
    raw_password = user_dict.pop("password")
    user_dict["email"] = clean_email
    user_dict["name"] = user.name.strip()
    user_dict["role"] = "customer"
    user_dict["hashed_password"] = get_password_hash(raw_password)
    user_dict["created_at"] = datetime.utcnow().isoformat()

    result = await db.users.insert_one(user_dict)
    new_user = await db.users.find_one({"_id": result.inserted_id})
    return str_objectid(new_user)

@router.post("/login", response_model=Token)
async def login(request: Request):
    content_type = request.headers.get("content-type", "")

    if "application/json" in content_type.lower():
        payload = await request.json()
        username = payload.get("username") or payload.get("email")
        password = payload.get("password")
    else:
        form_data = await request.form()
        username = form_data.get("username") or form_data.get("email")
        password = form_data.get("password")

    if not username or not password:
        raise HTTPException(status_code=422, detail="Username and password are required")

    clean_email = str(username).strip().lower()
    user = await db.users.find_one({"email": clean_email})
    if not user or not verify_password(str(password), user.get("hashed_password", "")):
        raise HTTPException(status_code=400, detail="Incorrect email or password")

    access_token = create_access_token(
        data={"sub": user["email"], "role": user["role"], "name": user.get("name", "User")}
    )
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/me", response_model=UserResponse)
async def read_users_me(current_user: dict = Depends(get_current_user)):
    return current_user
