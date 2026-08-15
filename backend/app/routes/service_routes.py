from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.models.table import ServiceRequestCreate, ServiceRequestResponse, ServiceRequestInDB
from app.database import db, str_objectid
from app.routes.auth_routes import get_current_user
from bson import ObjectId

router = APIRouter()

@router.post("/", response_model=ServiceRequestResponse)
async def create_service_request(request: ServiceRequestCreate):
    req_in_db = ServiceRequestInDB(**request.model_dump())
    result = await db.service_requests.insert_one(req_in_db.model_dump())
    new_req = await db.service_requests.find_one({"_id": result.inserted_id})
    
    # Also update the table status to 'help_needed'
    await db.tables.update_one(
        {"table_number": request.table_number},
        {"$set": {"status": "help_needed"}}
    )
    
    return str_objectid(new_req)

@router.get("/", response_model=List[ServiceRequestResponse])
async def get_service_requests(status: str = "pending", current_user: dict = Depends(get_current_user)):
    cursor = db.service_requests.find({"status": status}).sort("timestamp", -1)
    requests = await cursor.to_list(length=100)
    return [str_objectid(r) for r in requests]

@router.put("/{request_id}/resolve", response_model=ServiceRequestResponse)
async def resolve_service_request(request_id: str, current_user: dict = Depends(get_current_user)):
    try:
        obj_id = ObjectId(request_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid Request ID")
        
    # Get request to find table number
    req = await db.service_requests.find_one({"_id": obj_id})
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
        
    await db.service_requests.update_one(
        {"_id": obj_id},
        {"$set": {"status": "resolved"}}
    )
    
    # Optionally reset table status if all requests resolved (simplification: just set to seated/open)
    # Let's set it to seated for now, assuming they are still there
    await db.tables.update_one(
        {"table_number": req["table_number"], "status": "help_needed"},
        {"$set": {"status": "seated"}}
    )
    
    updated_req = await db.service_requests.find_one({"_id": obj_id})
    return str_objectid(updated_req)
