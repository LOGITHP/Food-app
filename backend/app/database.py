import json
import os
import uuid
from bson import ObjectId

DB_FILE = "local_db.json"

class JSONDatabase:
    def __init__(self):
        self.data = self._load()

    def _load(self):
        if os.path.exists(DB_FILE):
            with open(DB_FILE, 'r') as f:
                try:
                    return json.load(f)
                except:
                    pass
        return {"users": [], "menu_items": [], "orders": [], "tables": [], "service_requests": []}

    def _save(self):
        with open(DB_FILE, 'w') as f:
            json.dump(self.data, f)

    def get_collection(self, name):
        if name not in self.data:
            self.data[name] = []
        return AsyncCollectionMock(self, name)

class AsyncCollectionMock:
    def __init__(self, db, name):
        self.db = db
        self.name = name

    def _match(self, item, query):
        for k, v in query.items():
            if isinstance(v, ObjectId):
                v = str(v)
            item_val = item.get(k)
            if item_val != v:
                return False
        return True

    async def find_one(self, query):
        collection = self.db.data[self.name]
        for item in collection:
            if self._match(item, query):
                return item
        return None

    async def insert_one(self, doc):
        doc = doc.copy()
        if "_id" not in doc:
            doc["_id"] = str(ObjectId())
        elif isinstance(doc["_id"], ObjectId):
            doc["_id"] = str(doc["_id"])
            
        self.db.data[self.name].append(doc)
        self.db._save()
        
        class InsertResult:
            def __init__(self, _id):
                self.inserted_id = _id
        return InsertResult(doc["_id"])

    def find(self, query=None):
        query = query or {}
        collection = self.db.data[self.name]
        results = [item for item in collection if self._match(item, query)]
        
        class CursorMock:
            def __init__(self, res):
                self.res = res
            def sort(self, key, direction):
                # basic mock, doesn't actually sort for now
                return self
            async def to_list(self, length):
                return self.res[:length]
        return CursorMock(results)

    async def update_one(self, query, update):
        collection = self.db.data[self.name]
        modified_count = 0
        for item in collection:
            if self._match(item, query):
                if "$set" in update:
                    item.update(update["$set"])
                    modified_count += 1
                break
        if modified_count > 0:
            self.db._save()
            
        class UpdateResult:
            def __init__(self, count):
                self.modified_count = count
        return UpdateResult(modified_count)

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
