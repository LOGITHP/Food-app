from fastapi import APIRouter, Depends
from typing import List
from app.models.menu import MenuItemCreate, MenuItemResponse
from app.database import db, str_objectid
from app.routes.auth_routes import get_current_user
from bson import ObjectId

router = APIRouter()

@router.get("/", response_model=List[MenuItemResponse])
async def get_menu():
    menu_cursor = db.menu_items.find({"is_available": True})
    items = await menu_cursor.to_list(length=1000)
    return [str_objectid(item) for item in items]

@router.post("/", response_model=MenuItemResponse)
async def create_menu_item(item: MenuItemCreate, current_user: dict = Depends(get_current_user)):
    # Assuming only admin or staff can add menu items
    new_item = await db.menu_items.insert_one(item.model_dump())
    created_item = await db.menu_items.find_one({"_id": new_item.inserted_id})
    return str_objectid(created_item)
