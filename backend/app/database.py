import json
import os
from datetime import datetime
from bson import ObjectId

DB_FILE = "local_db.json"

class JSONDatabase:
    def __init__(self):
        self.data = self._load()

    def _json_serializer(self, obj):
        if isinstance(obj, datetime):
            return obj.isoformat()
        if isinstance(obj, ObjectId):
            return str(obj)
        return str(obj)

    def _load(self):
        if os.path.exists(DB_FILE):
            with open(DB_FILE, 'r', encoding='utf-8') as f:
                try:
                    return json.load(f)
                except Exception:
                    pass
        return {
            "users": [],
            "menu_items": [],
            "orders": [],
            "tables": [],
            "service_requests": []
        }

    def _save(self):
        with open(DB_FILE, 'w', encoding='utf-8') as f:
            json.dump(self.data, f, default=self._json_serializer, indent=2)

    def get_collection(self, name):
        if name not in self.data:
            self.data[name] = []
        return AsyncCollectionMock(self, name)

class AsyncCollectionMock:
    def __init__(self, db, name):
        self.db = db
        self.name = name

    def _match(self, item, query):
        if not query:
            return True
        for k, v in query.items():
            if isinstance(v, ObjectId):
                v = str(v)
            item_val = item.get(k)
            if isinstance(item_val, ObjectId):
                item_val = str(item_val)
            if item_val != v:
                return False
        return True

    async def find_one(self, query):
        collection = self.db.data.get(self.name, [])
        for item in collection:
            if self._match(item, query):
                return item.copy()
        return None

    async def insert_one(self, doc):
        doc = doc.copy()
        if "_id" not in doc:
            doc["_id"] = str(ObjectId())
        elif isinstance(doc["_id"], ObjectId):
            doc["_id"] = str(doc["_id"])

        # Format datetimes in doc
        for k, v in list(doc.items()):
            if isinstance(v, datetime):
                doc[k] = v.isoformat()
            
        self.db.data[self.name].append(doc)
        self.db._save()
        
        class InsertResult:
            def __init__(self, _id):
                self.inserted_id = str(_id)
        return InsertResult(doc["_id"])

    def find(self, query=None):
        query = query or {}
        collection = self.db.data.get(self.name, [])
        results = [item.copy() for item in collection if self._match(item, query)]
        
        class CursorMock:
            def __init__(self, res):
                self.res = res
            def sort(self, key, direction=-1):
                # Simple in-memory sorting
                try:
                    self.res.sort(key=lambda x: str(x.get(key, "")), reverse=(direction == -1))
                except Exception:
                    pass
                return self
            async def to_list(self, length=1000):
                return self.res[:length]
        return CursorMock(results)

    async def update_one(self, query, update):
        collection = self.db.data.get(self.name, [])
        modified_count = 0
        for item in collection:
            if self._match(item, query):
                if "$set" in update:
                    for k, v in update["$set"].items():
                        if isinstance(v, datetime):
                            item[k] = v.isoformat()
                        elif isinstance(v, ObjectId):
                            item[k] = str(v)
                        else:
                            item[k] = v
                    modified_count += 1
                break
        if modified_count > 0:
            self.db._save()
            
        class UpdateResult:
            def __init__(self, count):
                self.modified_count = count
        return UpdateResult(modified_count)

    async def delete_one(self, query):
        collection = self.db.data.get(self.name, [])
        deleted_count = 0
        for i, item in enumerate(collection):
            if self._match(item, query):
                del collection[i]
                deleted_count += 1
                break
        if deleted_count > 0:
            self.db._save()
        class DeleteResult:
            def __init__(self, count):
                self.deleted_count = count
        return DeleteResult(deleted_count)

json_db = JSONDatabase()

class DBProxy:
    @property
    def users(self): return json_db.get_collection("users")
    @property
    def menu_items(self): return json_db.get_collection("menu_items")
    @property
    def orders(self): return json_db.get_collection("orders")
    @property
    def tables(self): return json_db.get_collection("tables")
    @property
    def service_requests(self): return json_db.get_collection("service_requests")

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
    from app.auth.security import get_password_hash
    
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

    # 3. Seed Demo Users if empty
    users = await db.users.find({}).to_list(5)
    if not users:
        demo_users = [
            {
                "name": "Customer Demo",
                "email": "customer@foodbuddy.com",
                "role": "customer",
                "hashed_password": get_password_hash("password123"),
                "created_at": datetime.utcnow().isoformat()
            },
            {
                "name": "Staff Waiter",
                "email": "waiter@foodbuddy.com",
                "role": "staff",
                "hashed_password": get_password_hash("password123"),
                "created_at": datetime.utcnow().isoformat()
            },
            {
                "name": "Kitchen Admin",
                "email": "admin@foodbuddy.com",
                "role": "admin",
                "hashed_password": get_password_hash("password123"),
                "created_at": datetime.utcnow().isoformat()
            }
        ]
        for u in demo_users:
            await db.users.insert_one(u)
