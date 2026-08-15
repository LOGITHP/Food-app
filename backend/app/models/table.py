from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class TableBase(BaseModel):
    table_number: str
    status: str = Field(default="open", description="open, seated, waiting, help_needed")
    
class TableCreate(TableBase):
    pass

class TableInDB(TableBase):
    current_order_id: Optional[str] = None
    seated_at: Optional[datetime] = None

class TableResponse(TableInDB):
    id: str

class TableUpdateStatus(BaseModel):
    status: str

class ServiceRequestBase(BaseModel):
    table_number: str
    type: str = Field(..., description="waiter, condiments, bill, water")

class ServiceRequestCreate(ServiceRequestBase):
    pass

class ServiceRequestInDB(ServiceRequestBase):
    status: str = Field(default="pending", description="pending, resolved")
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class ServiceRequestResponse(ServiceRequestInDB):
    id: str
