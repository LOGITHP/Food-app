from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List
from app.models.table import ServiceRequestCreate, ServiceRequestResponse, ServiceRequestInDB
from app.database import db, str_objectid
from bson import ObjectId
from datetime import datetime

router = APIRouter()

@router.post("/", response_model=ServiceRequestResponse)
async def create_service_request(request: ServiceRequestCreate):
    req_dict = request.model_dump(mode="json")
    req_dict["status"] = "pending"
    req_dict["timestamp"] = datetime.utcnow().isoformat()
    
    result = await db.service_requests.insert_one(req_dict)
    new_req = await db.service_requests.find_one({"_id": result.inserted_id})
    
    # Update table status to 'help_needed'
    await db.tables.update_one(
        {"table_number": request.table_number},
        {"$set": {"status": "help_needed"}}
    )
    
    return str_objectid(new_req)

@router.get("/", response_model=List[ServiceRequestResponse])
async def get_service_requests(status: str = Query("pending")):
    query = {}
    if status and status != "all":
        query["status"] = status
    cursor = db.service_requests.find(query).sort("timestamp", -1)
    requests = await cursor.to_list(length=100)
    return [str_objectid(r) for r in requests]

@router.put("/{request_id}/resolve", response_model=ServiceRequestResponse)
async def resolve_service_request(request_id: str):
    req = await db.service_requests.find_one({"_id": request_id})
    target_id = request_id
    if not req:
        try:
            target_id = ObjectId(request_id)
            req = await db.service_requests.find_one({"_id": target_id})
        except Exception:
            pass

    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
        
    await db.service_requests.update_one(
        {"_id": str(target_id)},
        {"$set": {"status": "resolved"}}
    )
    
    # Check if there are other pending requests for this table
    pending_for_table = await db.service_requests.find({
        "table_number": req["table_number"],
        "status": "pending"
    }).to_list(1)
    
    if not pending_for_table:
        # Reset table from help_needed to seated or open
        await db.tables.update_one(
            {"table_number": req["table_number"], "status": "help_needed"},
            {"$set": {"status": "seated"}}
        )
    
    updated_req = await db.service_requests.find_one({"_id": str(target_id)})
    return str_objectid(updated_req)
