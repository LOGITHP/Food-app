from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.models.order import OrderCreate, OrderResponse, OrderInDB, OrderUpdateStatus
from app.database import db, str_objectid
from app.routes.auth_routes import get_current_user
from bson import ObjectId
import random
import string

router = APIRouter()

def generate_order_code():
    return "#" + "".join(random.choices(string.ascii_uppercase + string.digits, k=6))

@router.post("/", response_model=OrderResponse)
async def create_order(order: OrderCreate):
    # Customer can create an order directly
    order_dict = order.model_dump()
    order_dict["order_code"] = generate_order_code()
    order_in_db = OrderInDB(**order_dict)
    
    result = await db.orders.insert_one(order_in_db.model_dump())
    new_order = await db.orders.find_one({"_id": result.inserted_id})
    
    # Update table status to seated if it was open
    if order.table_id:
        await db.tables.update_one(
            {"table_number": order.table_id},
            {"$set": {"status": "seated", "current_order_id": str(result.inserted_id)}}
        )
        
    return str_objectid(new_order)

@router.get("/", response_model=List[OrderResponse])
async def get_orders(status: str = None, current_user: dict = Depends(get_current_user)):
    query = {}
    if status:
        query["status"] = status
    cursor = db.orders.find(query).sort("created_at", -1)
    orders = await cursor.to_list(length=100)
    return [str_objectid(order) for order in orders]

@router.put("/{order_id}/status", response_model=OrderResponse)
async def update_order_status(order_id: str, status_update: OrderUpdateStatus, current_user: dict = Depends(get_current_user)):
    try:
        obj_id = ObjectId(order_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid Order ID")
        
    result = await db.orders.update_one(
        {"_id": obj_id},
        {"$set": {"status": status_update.status}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
        
    updated_order = await db.orders.find_one({"_id": obj_id})
    return str_objectid(updated_order)
