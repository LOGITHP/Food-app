from fastapi import APIRouter, Depends, Query
from typing import List, Optional
from app.models.menu import MenuItemCreate, MenuItemResponse
from app.database import db, str_objectid
from app.routes.auth_routes import get_current_user

router = APIRouter()

@router.get("/", response_model=List[MenuItemResponse])
async def get_menu(category: Optional[str] = Query(None)):
    query = {"is_available": True}
    if category and category != "All":
        query["category"] = category
    menu_cursor = db.menu_items.find(query)
    items = await menu_cursor.to_list(length=1000)
    return [str_objectid(item) for item in items]

@router.post("/", response_model=MenuItemResponse)
async def create_menu_item(item: MenuItemCreate):
    doc = item.model_dump(mode="json")
    new_item = await db.menu_items.insert_one(doc)
    created_item = await db.menu_items.find_one({"_id": new_item.inserted_id})
    return str_objectid(created_item)
