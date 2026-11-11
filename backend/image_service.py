"""
Image generation — FREE Pollinations.ai (no API key, no rate limit, instant).
Falls back to Fal.ai only if FAL_KEY is set and Pollinations fails.
"""
import os
import hashlib
import httpx
import urllib.parse

POLLINATIONS_BASE = "https://image.pollinations.ai/prompt"
WARMUP_SECONDS = float(os.environ.get("IMAGE_WARMUP_SECONDS") or 35)


def build_image_prompt(character: dict, user_prompt: str = "", nsfw: bool = True) -> str:
    parts = []
    if character:
        age = max(21, int(character.get("age") or 25))
        who = "man" if character.get("gender") == "male" else "woman"
        parts.append(f"{age}-year-old adult {who}, mature adult features")
        if user_prompt:
            # the requested action goes first so the image model follows it
            parts.append(user_prompt)
            user_prompt = ""
        parts.append(character.get("image_prompt_seed", "").strip())
        if character.get("style") == "anime":
            parts.append("anime art style, detailed anime illustration, masterpiece")
        else:
            parts.append("candid photo, shot on a full-frame camera, natural skin texture, realistic lighting, shallow depth of field, editorial photography")
    if user_prompt:
        parts.append(user_prompt)
    if nsfw:
        parts.append("alluring, seductive, intimate")
    parts.append("adult, beautiful, sharp focus")
    return ", ".join([p for p in parts if p])


def portrait_url(prompt: str, seed: int, width: int = 768, height: int = 1152) -> str:
    """Fixed-seed portrait so every visitor sees the same picture."""
    encoded = urllib.parse.quote(prompt[:900], safe="")
    return f"{POLLINATIONS_BASE}/{encoded}?model=flux&width={width}&height={height}&nologo=true&seed={seed}"


def build_image_url(character: dict | None, user_prompt: str = "", nsfw: bool = True) -> str:
    """Deterministic Pollinations URL — the image is rendered when it is first requested."""
    prompt = build_image_prompt(character or {}, user_prompt, nsfw)
    encoded = urllib.parse.quote(prompt[:800], safe="")
    # stable across processes (Python's hash() is randomised per process)
    seed = int(hashlib.sha256(prompt.encode("utf-8")).hexdigest()[:8], 16) % 100000
    return (
        f"{POLLINATIONS_BASE}/{encoded}"
        f"?model=flux&width=768&height=1024&nologo=true&seed={seed}"
    )


async def generate_image(character: dict | None, user_prompt: str = "", nsfw: bool = True) -> dict:
    prompt = build_image_prompt(character or {}, user_prompt, nsfw)
    url = build_image_url(character, user_prompt, nsfw)
    # Warm the image up server-side, but never wait longer than the serverless
    # function may run: if rendering is still in progress we hand the URL to the
    # browser, which simply keeps loading it.
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(WARMUP_SECONDS, connect=10), follow_redirects=True) as client:
            resp = await client.get(url)
            if resp.status_code == 200 and len(resp.content) > 1000:
                return {"url": url, "prompt": prompt}
            if resp.status_code in (400, 401, 403, 404):
                return {"error": f"Pollinations returned {resp.status_code}", "url": None}
            return {"url": url, "prompt": prompt, "pending": True}
    except httpx.TimeoutException:
        return {"url": url, "prompt": prompt, "pending": True}
    except httpx.HTTPError as e:
        return {"error": f"Image gen connection failed: {str(e)[:120]}", "url": None}


async def generate_avatar(character: dict) -> str | None:
    res = await generate_image(character, user_prompt="portrait, headshot, smiling, soft lighting", nsfw=False)
    return res.get("url")
