import os
import json

class LocalDBStore:
    """In-memory & JSON file persistent store for ReviewIQ when MongoDB server is offline."""
    def __init__(self, data_file="backend_data_store.json"):
        if not os.path.isabs(data_file):
            base_dir = os.path.dirname(os.path.abspath(__file__))
            data_file = os.path.join(base_dir, data_file)
        self.data_file = data_file
        self.data = {
            "products": [],
            "reviews": [],
            "aspect_analysis": [],
            "models_metadata": [],
            "users": [
                {
                    "username": "admin",
                    "password_hash": "admin123",
                    "role": "admin"
                }
            ],
            "settings": {
                "active_model": "Logistic Regression",
                "aspect_weights": {
                    "rating": 0.25,
                    "sentiment": 0.35,
                    "aspects": 0.20,
                    "reliability": 0.10,
                    "recency": 0.10
                }
            }
        }
        self.load()

    def load(self):
        if os.path.exists(self.data_file):
            try:
                with open(self.data_file, 'r', encoding='utf-8') as f:
                    content = json.load(f)
                    self.data.update(content)
            except Exception as e:
                print(f"[LocalDB] Could not load file: {e}")

    def save(self):
        try:
            with open(self.data_file, 'w', encoding='utf-8') as f:
                json.dump(self.data, f, indent=2, default=str)
        except Exception as e:
            print(f"[LocalDB] Save skipped/failed (read-only filesystem or error): {e}")

    def get_collection(self, collection_name):
        if collection_name not in self.data:
            self.data[collection_name] = []
        return LocalCollection(self.data[collection_name], self.save)


class LocalCollection:
    def __init__(self, data_list, save_callback):
        self.data_list = data_list
        self.save_callback = save_callback

    def find(self, query=None, limit=0):
        results = []
        query = query or {}
        for item in self.data_list:
            match = True
            for k, v in query.items():
                if item.get(k) != v:
                    match = False
                    break
            if match:
                results.append(item)
        if limit > 0:
            return results[:limit]
        return results

    def find_one(self, query=None):
        res = self.find(query, limit=1)
        return res[0] if res else None

    def insert_one(self, document):
        self.data_list.append(document)
        self.save_callback()
        return type("InsertRes", (), {"inserted_id": document.get("_id", document.get("id"))})()

    def insert_many(self, documents):
        self.data_list.extend(documents)
        self.save_callback()
        return type("InsertManyRes", (), {"inserted_ids": [d.get("_id", d.get("id")) for d in documents]})()

    def delete_many(self, query=None):
        query = query or {}
        if not query:
            count = len(self.data_list)
            self.data_list.clear()
            self.save_callback()
            return type("DelRes", (), {"deleted_count": count})()
        
        initial = len(self.data_list)
        self.data_list[:] = [
            item for item in self.data_list
            if not all(item.get(k) == v for k, v in query.items())
        ]
        self.save_callback()
        return type("DelRes", (), {"deleted_count": initial - len(self.data_list)})()

    def update_one(self, filter_query, update_doc):
        target = self.find_one(filter_query)
        if target:
            if "$set" in update_doc:
                target.update(update_doc["$set"])
            else:
                target.update(update_doc)
            self.save_callback()
            return type("UpdRes", (), {"modified_count": 1})()
        return type("UpdRes", (), {"modified_count": 0})()

    def count_documents(self, query=None):
        return len(self.find(query))


# Global DB Interface
_use_mongo = False
_mongo_db = None
_local_db = LocalDBStore()

try:
    import pymongo
    mongo_uri = os.environ.get("MONGODB_URI", "mongodb://localhost:27017/reviewiq")
    client = pymongo.MongoClient(mongo_uri, serverSelectionTimeoutMS=1500)
    # Test connection
    client.server_info()
    _mongo_db = client.get_database("reviewiq")
    _use_mongo = True
    print("[DB] Successfully connected to MongoDB!")
except Exception as err:
    print(f"[DB] MongoDB unavailable ({err}). Using ReviewIQ Local Storage Mode.")
    _use_mongo = False

def get_db_collection(col_name: str):
    if _use_mongo and _mongo_db is not None:
        return _mongo_db[col_name]
    return _local_db.get_collection(col_name)

def get_settings():
    col = get_db_collection("settings")
    s = col.find_one({"key": "config"})
    if not s:
        s = {
            "key": "config",
            "active_model": "Logistic Regression",
            "aspect_weights": {
                "rating": 0.25,
                "sentiment": 0.35,
                "aspects": 0.20,
                "reliability": 0.10,
                "recency": 0.10
            }
        }
        col.insert_one(s)
    return s
