from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.models.table import TableCreate, TableResponse, TableUpdateStatus
from app.database import db, str_objectid
from app.routes.auth_routes import get_current_user
from bson import ObjectId

router = APIRouter()

@router.get("/", response_model=List[TableResponse])
async def get_tables():
    cursor = db.tables.find({})
    tables = await cursor.to_list(length=100)
    return [str_objectid(t) for t in tables]

@router.post("/", response_model=TableResponse)
async def create_table(table: TableCreate, current_user: dict = Depends(get_current_user)):
    table_in_db = await db.tables.find_one({"table_number": table.table_number})
    if table_in_db:
        raise HTTPException(status_code=400, detail="Table already exists")
    
    result = await db.tables.insert_one(table.model_dump())
    new_table = await db.tables.find_one({"_id": result.inserted_id})
    return str_objectid(new_table)

@router.put("/{table_id}/status", response_model=TableResponse)
async def update_table_status(table_id: str, status_update: TableUpdateStatus, current_user: dict = Depends(get_current_user)):
    try:
        obj_id = ObjectId(table_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid Table ID")
        
    result = await db.tables.update_one(
        {"_id": obj_id},
        {"$set": {"status": status_update.status}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Table not found")
        
    updated_table = await db.tables.find_one({"_id": obj_id})
    return str_objectid(updated_table)
