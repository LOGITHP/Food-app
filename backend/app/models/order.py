from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class OrderItem(BaseModel):
    item_id: str
    name: str
    quantity: int
    price: float

class OrderBase(BaseModel):
    table_id: str
    items: List[OrderItem]
    subtotal: float
    tax: float
    total: float

class OrderCreate(OrderBase):
    pass

class OrderInDB(OrderBase):
    order_code: str
    status: str = Field(default="new", description="new, preparing, ready, served, completed")
    created_at: datetime = Field(default_factory=datetime.utcnow)

class OrderResponse(OrderInDB):
    id: str

class OrderUpdateStatus(BaseModel):
    status: str
