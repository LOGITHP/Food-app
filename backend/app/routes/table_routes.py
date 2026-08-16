from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.models.table import TableCreate, TableResponse, TableUpdateStatus
from app.database import db, str_objectid
from bson import ObjectId

router = APIRouter()

@router.get("/", response_model=List[TableResponse])
async def get_tables():
    cursor = db.tables.find({})
    tables = await cursor.to_list(length=100)
    return [str_objectid(t) for t in tables]

@router.post("/", response_model=TableResponse)
async def create_table(table: TableCreate):
    table_in_db = await db.tables.find_one({"table_number": table.table_number})
    if table_in_db:
        raise HTTPException(status_code=400, detail="Table already exists")
    
    doc = table.model_dump(mode="json")
    result = await db.tables.insert_one(doc)
    new_table = await db.tables.find_one({"_id": result.inserted_id})
    return str_objectid(new_table)

@router.put("/{table_id}/status", response_model=TableResponse)
async def update_table_status(table_id: str, status_update: TableUpdateStatus):
    # Find table by _id or table_number
    table = await db.tables.find_one({"_id": table_id})
    target_query = {"_id": table_id}
    
    if not table:
        table = await db.tables.find_one({"table_number": table_id})
        if table:
            target_query = {"table_number": table_id}
        else:
            try:
                obj_id = ObjectId(table_id)
                table = await db.tables.find_one({"_id": obj_id})
                if table:
                    target_query = {"_id": str(obj_id)}
            except Exception:
                pass
                
    if not table:
        raise HTTPException(status_code=404, detail="Table not found")
        
    await db.tables.update_one(
        target_query,
        {"$set": {"status": status_update.status}}
    )
        
    updated_table = await db.tables.find_one(target_query)
    return str_objectid(updated_table)
