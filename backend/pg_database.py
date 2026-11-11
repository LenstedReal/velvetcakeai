"""
Postgres JSONB document store — drop-in replacement for the Motor API subset
used by server.py. If DATABASE_URL is empty, uses an in-memory store so the
app can still list/seed characters locally.
"""
import asyncio
import copy
import json
import ssl
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

TABLES = ["users", "characters", "conversations", "messages", "media", "status_checks", "usage", "reports"]


def _dumps(value) -> str:
    """JSON for a jsonb parameter. Postgres rejects the NUL character (\\u0000)
    anywhere in jsonb, so a stray NUL in user text would crash the request."""
    return json.dumps(value, ensure_ascii=False).replace("\\u0000", "")


class OpResult:
    def __init__(self, deleted=0, modified=0):
        self.deleted_count = deleted
        self.modified_count = modified


def _match(doc: dict, flt: dict) -> bool:
    if not flt:
        return True
    for k, v in flt.items():
        if k == "$or":
            if not any(_match(doc, sub) for sub in v):
                return False
        elif v is None:
            if doc.get(k) is not None:
                return False
        elif doc.get(k) != v:
            return False
    return True


def _cond(flt: dict, args: list) -> str:
    parts = []
    for k, v in flt.items():
        if k == "$or":
            subs = ["(" + _cond(sub, args) + ")" for sub in v]
            parts.append("(" + " OR ".join(subs) + ")")
        elif v is None:
            parts.append(f"(data->'{k}' IS NULL OR data->'{k}' = 'null'::jsonb)")
        else:
            args.append(_dumps({k: v}))
            parts.append(f"data @> ${len(args)}::jsonb")
    return " AND ".join(parts) if parts else "TRUE"


def _normalize_dsn(dsn: str):
    if not dsn or "://" not in dsn:
        return dsn, {}
    u = urlparse(dsn)
    q = dict(parse_qsl(u.query, keep_blank_values=True))
    sslmode = q.pop("sslmode", None)
    q.pop("channel_binding", None)
    q.pop("pgbouncer", None)
    ssl_kw = {}
    host = u.hostname or ""
    if sslmode in ("require", "verify-ca", "verify-full") or "neon.tech" in host:
        ctx = ssl.create_default_context()
        ctx.check_hostname = False
        ctx.verify_mode = ssl.CERT_NONE
        ssl_kw["ssl"] = ctx
    return urlunparse(u._replace(query=urlencode(q))), ssl_kw


class Cursor:
    def __init__(self, db, table, flt):
        self._db, self._table, self._flt = db, table, flt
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
        await self._db.ensure_connected()
        limit = self._limit if self._limit is not None else length
        if self._db._mem is not None:
            rows = [copy.deepcopy(d) for d in self._db._mem[self._table] if _match(d, self._flt)]
            if self._sort:
                k, d = self._sort
                rows.sort(key=lambda r: str(r.get(k, "")), reverse=(d < 0))
            start = int(self._skip or 0)
            return rows[start:start + int(limit)]
        args = []
        sql = f"SELECT data FROM {self._table} WHERE {_cond(self._flt, args)}"
        if self._sort:
            k, d = self._sort
            sql += f" ORDER BY data->>'{k}' {'ASC' if d >= 0 else 'DESC'}"
        sql += f" LIMIT {int(limit)} OFFSET {int(self._skip)}"
        rows = await self._db.pool.fetch(sql, *args)
        return [json.loads(r["data"]) for r in rows]


class Collection:
    def __init__(self, db, table):
        self._db, self._table = db, table

    def find(self, flt=None, projection=None):
        return Cursor(self._db, self._table, flt or {})

    async def find_one(self, flt=None, projection=None):
        rows = await self.find(flt).to_list(1)
        return rows[0] if rows else None

    async def insert_one(self, doc: dict, ignore_duplicate: bool = False):
        """Insert a document. With ignore_duplicate=True an existing row with the
        same "id" is left untouched (returns False) instead of raising."""
        await self._db.ensure_connected()
        if self._db._mem is not None:
            if ignore_duplicate and any(d.get("id") == doc.get("id") for d in self._db._mem[self._table]):
                return False
            self._db._mem[self._table].append(copy.deepcopy(doc))
            return True
        sql = f"INSERT INTO {self._table} (data) VALUES ($1::jsonb)"
        if ignore_duplicate:
            sql += " ON CONFLICT DO NOTHING"
        tag = await self._db.pool.execute(sql, _dumps(doc))
        return tag.split()[-1] != "0"

    async def _update(self, flt, update):
        await self._db.ensure_connected()
        if self._db._mem is not None:
            modified = 0
            for doc in self._db._mem[self._table]:
                if not _match(doc, flt):
                    continue
                if "$set" in update:
                    doc.update(update["$set"])
                for k, v in update.get("$inc", {}).items():
                    doc[k] = (doc.get(k) or 0) + v
                modified += 1
            return OpResult(modified=modified)
        args = []
        where = _cond(flt, args)
        expr = "data"
        if "$set" in update:
            args.append(_dumps(update["$set"]))
            expr = f"({expr} || ${len(args)}::jsonb)"
        for k, v in update.get("$inc", {}).items():
            args.append(v)
            expr = (
                f"jsonb_set({expr}, '{{{k}}}', "
                f"to_jsonb(COALESCE((data->>'{k}')::numeric, 0) + ${len(args)}::numeric))"
            )
        tag = await self._db.pool.execute(
            f"UPDATE {self._table} SET data = {expr} WHERE {where}", *args
        )
        return OpResult(modified=int(tag.split()[-1]))

    async def update_one(self, flt, update):
        return await self._update(flt, update)

    async def update_many(self, flt, update):
        return await self._update(flt, update)

    async def delete_one(self, flt):
        await self._db.ensure_connected()
        if self._db._mem is not None:
            rows = self._db._mem[self._table]
            for i, doc in enumerate(rows):
                if _match(doc, flt):
                    rows.pop(i)
                    return OpResult(deleted=1)
            return OpResult(deleted=0)
        args = []
        where = _cond(flt, args)
        tag = await self._db.pool.execute(
            f"DELETE FROM {self._table} WHERE ctid IN "
            f"(SELECT ctid FROM {self._table} WHERE {where} LIMIT 1)", *args
        )
        return OpResult(deleted=int(tag.split()[-1]))

    async def delete_many(self, flt):
        await self._db.ensure_connected()
        if self._db._mem is not None:
            rows = self._db._mem[self._table]
            keep = [d for d in rows if not _match(d, flt)]
            deleted = len(rows) - len(keep)
            self._db._mem[self._table] = keep
            return OpResult(deleted=deleted)
        args = []
        tag = await self._db.pool.execute(
            f"DELETE FROM {self._table} WHERE {_cond(flt, args)}", *args
        )
        return OpResult(deleted=int(tag.split()[-1]))

    async def count_documents(self, flt=None):
        await self._db.ensure_connected()
        if self._db._mem is not None:
            return sum(1 for d in self._db._mem[self._table] if _match(d, flt or {}))
        args = []
        row = await self._db.pool.fetchrow(
            f"SELECT COUNT(*) AS c FROM {self._table} WHERE {_cond(flt or {}, args)}", *args
        )
        return row["c"]


class Database:
    def __init__(self, dsn: str):
        self._dsn = (dsn or "").strip()
        self.pool = None
        self._mem = None
        self._loop = None          # event loop that owns the pool
        self._schema_ready = False
        self._lock = None
        self._lock_loop = None

    @property
    def mode(self) -> str:
        return "postgres" if self._dsn else "memory"

    async def connect(self):
        if not self._dsn:
            if self._mem is None:
                self._mem = {t: [] for t in TABLES}
            return
        loop = asyncio.get_running_loop()
        if self.pool is not None and self._loop is loop:
            return
        if self._lock is None or self._lock_loop is not loop:
            self._lock, self._lock_loop = asyncio.Lock(), loop
        async with self._lock:
            if self.pool is not None and self._loop is loop:
                return
            await self._connect_pool(loop)

    async def _connect_pool(self, loop):
        # Serverless runtimes may serve each request on a fresh event loop. A pool
        # is bound to the loop that created it, so drop the stale one and reconnect
        # instead of failing every later request.
        if self.pool is not None:
            try:
                self.pool.terminate()
            except Exception:
                pass
            self.pool = None
        dsn, ssl_kw = _normalize_dsn(self._dsn)
        import asyncpg  # only needed when PostgreSQL is used
        pool = await asyncpg.create_pool(
            dsn,
            min_size=0,
            max_size=5,
            command_timeout=30,
            timeout=15,
            max_inactive_connection_lifetime=60,
            statement_cache_size=0,   # required behind PgBouncer / Neon pooled URLs
            **ssl_kw,
        )
        if not self._schema_ready:
            async with pool.acquire() as conn:
                for t in TABLES:
                    await conn.execute(
                        f"CREATE TABLE IF NOT EXISTS {t} (pk BIGSERIAL PRIMARY KEY, data JSONB NOT NULL)"
                    )
                    await conn.execute(
                        f"CREATE INDEX IF NOT EXISTS {t}_gin ON {t} USING GIN (data jsonb_path_ops)"
                    )
                    await conn.execute(
                        f"CREATE UNIQUE INDEX IF NOT EXISTS {t}_id_uniq ON {t} ((data->>'id'))"
                    )
            self._schema_ready = True
        self.pool, self._loop = pool, loop

    async def ensure_connected(self):
        if self._dsn:
            if self.pool is None or self._loop is not asyncio.get_running_loop():
                await self.connect()
        elif self._mem is None:
            await self.connect()

    async def close(self):
        if self.pool:
            try:
                await self.pool.close()
            except Exception:
                pass
            self.pool = None
            self._loop = None

    def __getattr__(self, name):
        if name in TABLES:
            return Collection(self, name)
        raise AttributeError(name)
