from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional
from app.models.order import OrderCreate, OrderResponse, OrderInDB, OrderUpdateStatus
from app.database import db, str_objectid
from app.routes.auth_routes import get_current_user
from bson import ObjectId
import random
import string
from datetime import datetime

router = APIRouter()

def generate_order_code():
    return "#" + "".join(random.choices(string.ascii_uppercase + string.digits, k=6))

@router.post("/", response_model=OrderResponse)
async def create_order(order: OrderCreate):
    order_dict = order.model_dump(mode="json")
    order_dict["order_code"] = generate_order_code()
    order_dict["status"] = "new"
    order_dict["created_at"] = datetime.utcnow().isoformat()
    
    result = await db.orders.insert_one(order_dict)
    new_order = await db.orders.find_one({"_id": result.inserted_id})
    
    # Update table status to seated/occupied if table_id is provided
    if order.table_id:
        await db.tables.update_one(
            {"table_number": order.table_id},
            {"$set": {"status": "seated", "current_order_id": str(result.inserted_id)}}
        )
        
    return str_objectid(new_order)

@router.get("/", response_model=List[OrderResponse])
async def get_orders(
    status: Optional[str] = Query(None),
    table_id: Optional[str] = Query(None)
):
    query = {}
    if status:
        query["status"] = status
    if table_id:
        query["table_id"] = table_id
        
    cursor = db.orders.find(query).sort("created_at", -1)
    orders = await cursor.to_list(length=200)
    return [str_objectid(order) for order in orders]

@router.put("/{order_id}/status", response_model=OrderResponse)
async def update_order_status(order_id: str, status_update: OrderUpdateStatus):
    # Try finding by string ID first, then ObjectId
    order = await db.orders.find_one({"_id": order_id})
    target_id = order_id
    if not order:
        try:
            target_id = ObjectId(order_id)
            order = await db.orders.find_one({"_id": target_id})
        except Exception:
            pass

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    await db.orders.update_one(
        {"_id": str(target_id)},
        {"$set": {"status": status_update.status}}
    )
    
    # If order is completed or cancelled and linked to a table, update table if no active orders remain
    if status_update.status in ["completed", "served"] and order.get("table_id"):
        # Keep table seated or mark ready
        pass
        
    updated_order = await db.orders.find_one({"_id": str(target_id)})
    return str_objectid(updated_order)
