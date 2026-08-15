from pydantic import BaseModel
from typing import Optional

class MenuItemBase(BaseModel):
    name: str
    category: str
    price: float
    image_url: str
    is_veg: bool
    is_available: bool = True

class MenuItemCreate(MenuItemBase):
    pass

class MenuItemResponse(MenuItemBase):
    id: str
