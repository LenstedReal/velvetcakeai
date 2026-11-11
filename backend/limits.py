"""
Fair-use limits. AI providers bill per request, so each visitor gets a
budget per time window (default 24 h). Counted per account AND per IP
address, so clearing the browser does not reset the budget.
Tune with env vars: LIMIT_WINDOW_HOURS, LIMIT_MESSAGES, LIMIT_IMAGES,
LIMIT_VOICE, LIMIT_CHARACTERS, LIMIT_IP_MULTIPLIER.
"""
import os
import time
from fastapi import HTTPException, Request


def _int(name: str, default: int) -> int:
    try:
        return max(0, int(os.environ.get(name) or default))
    except ValueError:
        return default


def window_hours() -> int:
    return max(1, _int("LIMIT_WINDOW_HOURS", 24))


def limits() -> dict:
    return {
        "messages": _int("LIMIT_MESSAGES", 60),
        "images": _int("LIMIT_IMAGES", 8),
        "voice": _int("LIMIT_VOICE", 20),
        "characters": _int("LIMIT_CHARACTERS", 3),
    }


def _window():
    span = window_hours() * 3600
    start = int(time.time()) // span * span
    return start, start + span


def client_ip(request: Request) -> str:
    fwd = request.headers.get("x-forwarded-for") or request.headers.get("x-real-ip") or ""
    ip = fwd.split(",")[0].strip()
    return ip or (request.client.host if request.client else "unknown")


async def _count(db, key: str) -> int:
    doc = await db.usage.find_one({"id": key})
    return int((doc or {}).get("n") or 0)


async def consume(db, kind: str, user_id: str, request: Request):
    """Use one unit of `kind`, or raise 429 with a reset time when the budget is spent."""
    limit = limits()[kind]
    start, reset = _window()
    ip_limit = limit * max(1, _int("LIMIT_IP_MULTIPLIER", 3))
    ukey = f"{kind}:u:{user_id}:{start}"
    ikey = f"{kind}:ip:{client_ip(request)}:{start}"
    if await _count(db, ukey) >= limit or await _count(db, ikey) >= ip_limit:
        raise HTTPException(429, {"code": "limit", "kind": kind, "limit": limit, "reset_at": reset})
    for key in (ukey, ikey):
        await db.usage.insert_one({"id": key, "n": 0, "exp": reset}, ignore_duplicate=True)
        await db.usage.update_one({"id": key}, {"$inc": {"n": 1}})


async def refund(db, kind: str, user_id: str, request: Request):
    """Give the unit back when the provider failed (the user got nothing)."""
    start, _ = _window()
    for key in (f"{kind}:u:{user_id}:{start}", f"{kind}:ip:{client_ip(request)}:{start}"):
        await db.usage.update_one({"id": key}, {"$inc": {"n": -1}})


async def status(db, user_id: str, request: Request) -> dict:
    start, reset = _window()
    out = {}
    for kind, limit in limits().items():
        used = await _count(db, f"{kind}:u:{user_id}:{start}")
        out[kind] = {"used": min(used, limit), "limit": limit, "left": max(0, limit - used)}
    return {"window_hours": window_hours(), "reset_at": reset, "items": out}
