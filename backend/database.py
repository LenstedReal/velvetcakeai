"""
Picks the data store from the environment:
  MONGODB_URI  → MongoDB (recommended: MongoDB Atlas)
  DATABASE_URL → PostgreSQL
  neither      → in-memory (nothing is saved; for a quick local look only)
"""
import os


def connect_database():
    mongo = (os.environ.get("MONGODB_URI") or os.environ.get("MONGO_URL") or "").strip()
    if mongo:
        from mongo_database import MongoDatabase
        return MongoDatabase(mongo)
    from pg_database import Database
    return Database(os.environ.get("DATABASE_URL", ""))


def storage_secret() -> str:
    """A stable private value to derive keys from when JWT_SECRET is not set."""
    return (os.environ.get("MONGODB_URI") or os.environ.get("MONGO_URL") or os.environ.get("DATABASE_URL") or "").strip()
