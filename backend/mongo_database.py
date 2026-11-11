"""
MongoDB document store (PyMongo's native async client) with the same small
interface the server uses everywhere: db.<collection>.find(...).sort().limit()
.skip().to_list(n), find_one, insert_one, update_one/many, delete_one/many,
count_documents.
"""
import asyncio
import os

TABLES = ["users", "characters", "conversations", "messages", "media", "status_checks", "usage", "reports"]
INDEXES = {
    "users": ["email"],
    "characters": ["owner_id"],
    "conversations": ["user_id"],
    "messages": ["conversation_id"],
    "media": ["user_id"],
}


class OpResult:
    def __init__(self, deleted=0, modified=0):
        self.deleted_count = deleted
        self.modified_count = modified


class Cursor:
    def __init__(self, db, name, flt):
        self._db, self._name, self._flt = db, name, flt
        self._sort, self._limit, self._skip = None, None, 0

    def sort(self, key, direction=1):
        self._sort = (key, direction)
        return self

    def limit(self, n):
        self._limit = n
        return self

    def skip(self, n):
        self._skip = n
        return self

    async def to_list(self, length):
        coll = await self._db.collection(self._name)
        cur = coll.find(self._flt, {"_id": 0})
        if self._sort:
            cur = cur.sort(self._sort[0], 1 if self._sort[1] >= 0 else -1)
        if self._skip:
            cur = cur.skip(int(self._skip))
        limit = self._limit if self._limit is not None else length
        if limit:
            cur = cur.limit(int(limit))
        return await cur.to_list(length=int(limit) if limit else None)


class Collection:
    def __init__(self, db, name):
        self._db, self._name = db, name

    def find(self, flt=None, projection=None):
        return Cursor(self._db, self._name, flt or {})

    async def find_one(self, flt=None, projection=None):
        coll = await self._db.collection(self._name)
        return await coll.find_one(flt or {}, {"_id": 0})

    async def insert_one(self, doc: dict, ignore_duplicate: bool = False):
        """Insert a document. With ignore_duplicate=True an existing document with
        the same "id" is left untouched (returns False) instead of raising."""
        from pymongo.errors import DuplicateKeyError
        coll = await self._db.collection(self._name)
        try:
            await coll.insert_one(dict(doc))  # copy: the driver adds "_id" to what it is given
            return True
        except DuplicateKeyError:
            if ignore_duplicate:
                return False
            raise

    async def update_one(self, flt, update):
        coll = await self._db.collection(self._name)
        res = await coll.update_one(flt, update)
        return OpResult(modified=res.matched_count)

    async def update_many(self, flt, update):
        coll = await self._db.collection(self._name)
        res = await coll.update_many(flt, update)
        return OpResult(modified=res.matched_count)

    async def delete_one(self, flt):
        coll = await self._db.collection(self._name)
        res = await coll.delete_one(flt)
        return OpResult(deleted=res.deleted_count)

    async def delete_many(self, flt):
        coll = await self._db.collection(self._name)
        res = await coll.delete_many(flt)
        return OpResult(deleted=res.deleted_count)

    async def count_documents(self, flt=None):
        coll = await self._db.collection(self._name)
        return await coll.count_documents(flt or {})


class MongoDatabase:
    mode = "mongodb"

    def __init__(self, uri: str, name: str | None = None):
        self._uri = uri.strip()
        self._name = name or os.environ.get("MONGODB_DB") or "velvet"
        self._client = None
        self._db = None
        self._loop = None
        self._lock = None
        self._ready = False

    async def connect(self):
        loop = asyncio.get_running_loop()
        if self._db is not None and self._loop is loop:
            return
        if self._lock is None or self._loop is not loop:
            self._lock = asyncio.Lock()
        async with self._lock:
            if self._db is not None and self._loop is loop:
                return
            from pymongo import AsyncMongoClient
            client = AsyncMongoClient(
                self._uri,
                serverSelectionTimeoutMS=12000,
                connectTimeoutMS=12000,
                retryWrites=True,
                appname="velvet-cake-ai",
            )
            db = client[self._name]
            if not self._ready:
                await db.command("ping")
                for t in TABLES:
                    await db[t].create_index("id", unique=True)
                    for field in INDEXES.get(t, []):
                        await db[t].create_index(field)
                self._ready = True
            self._client, self._db, self._loop = client, db, loop

    async def ensure_connected(self):
        if self._db is None or self._loop is not asyncio.get_running_loop():
            await self.connect()

    async def collection(self, name):
        await self.ensure_connected()
        return self._db[name]

    async def close(self):
        if self._client is not None:
            try:
                await self._client.close()
            except Exception:
                pass
            self._client = self._db = None

    def __getattr__(self, name):
        if name in TABLES:
            return Collection(self, name)
        raise AttributeError(name)
