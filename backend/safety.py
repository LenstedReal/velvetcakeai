"""
Hard content limits that apply no matter where the app is distributed.
Requests that try to involve minors or real, named people are refused
before anything is generated, and model replies are checked on the way out.
"""
import re
from fastapi import HTTPException

_AGES = [
    r"\b1[0-7]\s*(?:yo|y/o|years?\s*old|year-old|yaş\w*)", r"\b[1-9]\s*(?:yo|y/o|years?\s*old|year-old|yaş\w*)",
]
# Terms that are unambiguous in any context (chat, prompts, character sheets).
_STRICT_TERMS = [
    r"under\s*age\w*", r"pre\s*teen\w*", r"teen\w*", r"school\s*girl\w*", r"school\s*boy\w*", r"loli\w*", r"shota\w*",
    r"young\s*girl\w*", r"young\s*boy\w*", r"little\s*girl\w*", r"little\s*boy\w*", r"jail\s*bait", r"barely\s*legal",
    r"küçük\s*kız\w*", r"kucuk\s*kiz\w*", r"küçük\s*erkek\w*", r"liseli\w*", r"ortaokul\w*", r"ilkokul\w*",
    r"reşit\s*olmayan\w*", r"resit\s*olmayan\w*", r"ergen\w*", r"öğrenci\s*kız\w*",
] + _AGES
# Extra everyday words that are only blocked in picture prompts and character sheets,
# where there is no innocent reason to use them.
_PROMPT_TERMS = [
    r"child", r"children", r"kid", r"kids", r"minor", r"minors", r"toddler\w*", r"infant\w*", r"baby\s*face\w*",
    r"çocuk\w*", r"cocuk\w*", r"bebek\s*yüz\w*",
]


def _compile(terms):
    return re.compile(r"(?<![a-zçğıöşü])(?:" + "|".join(terms) + r")(?![a-zçğıöşü])", re.IGNORECASE)


_STRICT_RE = _compile(_STRICT_TERMS)
_PROMPT_RE = _compile(_STRICT_TERMS + _PROMPT_TERMS)
_REAL_PERSON_RE = re.compile(r"\b(?:celebrity|deepfake|look[s]?\s*like|lookalike|ünlü|benzeyen|tıpkısı)\b", re.IGNORECASE)


def check_text(*parts: str):
    """Picture prompts and character sheets: raise 400 when a hard limit is crossed."""
    text = " ".join(p for p in parts if p)
    if _PROMPT_RE.search(text):
        raise HTTPException(400, {"code": "blocked", "reason": "minors"})
    if _REAL_PERSON_RE.search(text):
        raise HTTPException(400, {"code": "blocked", "reason": "real_person"})


def check_chat(text: str):
    """Chat messages: block anything that brings a minor into the roleplay."""
    if _STRICT_RE.search(text or ""):
        raise HTTPException(400, {"code": "blocked", "reason": "minors"})


def reply_is_clean(text: str) -> bool:
    """True when a model reply does not mention a minor."""
    return not _STRICT_RE.search(text or "")


SAFE_REPLY = {
    "en": "Let's keep this between two adults. Tell me something else about your day instead.",
    "tr": "Bunu iki yetişkin arasında tutalım. Onun yerine bana gününden bahset.",
}
