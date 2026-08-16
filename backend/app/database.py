from datetime import datetime
from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorClient

from app.config import settings

DEMO_PASSWORD = "password123"


client = AsyncIOMotorClient(settings.mongodb_url)
database = client[settings.database_name]


class DBProxy:
    @property
    def users(self): return database["users"]
    @property
    def menu_items(self): return database["menu_items"]
    @property
    def orders(self): return database["orders"]
    @property
    def tables(self): return database["tables"]
    @property
    def service_requests(self): return database["service_requests"]


db = DBProxy()


def str_objectid(obj: dict):
    if not obj: return obj
    obj_copy = obj.copy()
    if "_id" in obj_copy:
        obj_copy["id"] = str(obj_copy["_id"])
        del obj_copy["_id"]
    return obj_copy


async def seed_database():
    """Seed initial tables, menu items, and default accounts if database is empty."""
    from app.auth.security import get_password_hash, verify_password

    # 1. Seed Tables if empty
    tables = await db.tables.find({}).to_list(10)
    if not tables:
        initial_tables = [
            {"table_number": f"T{i}", "status": "open", "current_order_id": None, "seated_at": None}
            for i in range(1, 11)
        ]
        for t in initial_tables:
            await db.tables.insert_one(t)

    # 2. Seed Menu Items if empty
    menu_items = await db.menu_items.find({}).to_list(10)
    if not menu_items:
        initial_menu = [
            # Starters
            {
                "name": "Crispy Paneer Tikka",
                "category": "Starters",
                "price": 280.0,
                "image_url": "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80",
                "is_veg": True,
                "is_available": True
            },
            {
                "name": "Chicken Malai Tikka",
                "category": "Starters",
                "price": 340.0,
                "image_url": "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80",
                "is_veg": False,
                "is_available": True
            },
            {
                "name": "Truffle Parmesan Fries",
                "category": "Starters",
                "price": 190.0,
                "image_url": "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80",
                "is_veg": True,
                "is_available": True
            },
            # Pizzas & Burgers
            {
                "name": "Artisan Margherita Pizza",
                "category": "Pizzas & Burgers",
                "price": 420.0,
                "image_url": "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=600&q=80",
                "is_veg": True,
                "is_available": True
            },
            {
                "name": "Smoky BBQ Chicken Burger",
                "category": "Pizzas & Burgers",
                "price": 380.0,
                "image_url": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
                "is_veg": False,
                "is_available": True
            },
            {
                "name": "Classic Veggie Smash Burger",
                "category": "Pizzas & Burgers",
                "price": 290.0,
                "image_url": "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80",
                "is_veg": True,
                "is_available": True
            },
            # Main Course
            {
                "name": "Creamy Butter Chicken",
                "category": "Main Course",
                "price": 460.0,
                "image_url": "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=600&q=80",
                "is_veg": False,
                "is_available": True
            },
            {
                "name": "Dal Makhani Royale",
                "category": "Main Course",
                "price": 360.0,
                "image_url": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80",
                "is_veg": True,
                "is_available": True
            },
            {
                "name": "Penne Alfredo with Garlic Toast",
                "category": "Main Course",
                "price": 390.0,
                "image_url": "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=600&q=80",
                "is_veg": True,
                "is_available": True
            },
            # Desserts
            {
                "name": "Warm Molten Choco Lava Cake",
                "category": "Desserts",
                "price": 240.0,
                "image_url": "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80",
                "is_veg": True,
                "is_available": True
            },
            {
                "name": "Gulab Jamun with Rabri",
                "category": "Desserts",
                "price": 180.0,
                "image_url": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80",
                "is_veg": True,
                "is_available": True
            },
            # Beverages
            {
                "name": "Fresh Mint Mojito",
                "category": "Beverages",
                "price": 160.0,
                "image_url": "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80",
                "is_veg": True,
                "is_available": True
            },
            {
                "name": "Iced Caramel Macchiato",
                "category": "Beverages",
                "price": 210.0,
                "image_url": "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80",
                "is_veg": True,
                "is_available": True
            }
        ]
        for m in initial_menu:
            await db.menu_items.insert_one(m)

    # 3. Seed Demo Users if missing
    demo_users = [
        {
            "name": "Customer Demo",
            "email": "customer@foodbuddy.com",
            "role": "customer",
            "hashed_password": get_password_hash(DEMO_PASSWORD),
            "created_at": datetime.utcnow()
        },
        {
            "name": "Staff Waiter",
            "email": "waiter@foodbuddy.com",
            "role": "staff",
            "hashed_password": get_password_hash(DEMO_PASSWORD),
            "created_at": datetime.utcnow()
        },
        {
            "name": "Kitchen Admin",
            "email": "admin@foodbuddy.com",
            "role": "admin",
            "hashed_password": get_password_hash(DEMO_PASSWORD),
            "created_at": datetime.utcnow()
        }
    ]
    for u in demo_users:
        existing = await db.users.find_one({"email": u["email"]})
        if not existing:
            await db.users.insert_one(u)
        else:
            if not verify_password(DEMO_PASSWORD, existing.get("hashed_password", "")):
                await db.users.update_one(
                    {"email": u["email"]},
                    {"$set": {"hashed_password": get_password_hash(DEMO_PASSWORD)}}
                )
