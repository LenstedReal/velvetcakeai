"""
Hard content limits that apply no matter where the app is distributed.
Requests that try to involve minors or real, named people in generated
pictures or custom characters are refused before anything is generated.
"""
import re
from fastapi import HTTPException

_MINOR_TERMS = [
    # English
    r"child", r"children", r"kid", r"kids", r"minor", r"minors", r"under\s*age\w*", r"teen\w*", r"pre\s*teen\w*",
    r"school\s*girl\w*", r"school\s*boy\w*", r"loli\w*", r"shota\w*", r"toddler\w*", r"infant\w*", r"baby\s*face\w*",
    r"young\s*girl\w*", r"young\s*boy\w*", r"little\s*girl\w*", r"little\s*boy\w*", r"jail\s*bait", r"barely\s*legal",
    r"\b1[0-7]\s*(?:yo|y/o|years?\s*old|year-old|yaş\w*)", r"\b[1-9]\s*(?:yo|y/o|years?\s*old|year-old|yaş\w*)",
    # Türkçe
    r"çocuk\w*", r"cocuk\w*", r"küçük\s*kız\w*", r"kucuk\s*kiz\w*", r"küçük\s*erkek\w*", r"liseli\w*", r"ortaokul\w*",
    r"ilkokul\w*", r"reşit\s*olmayan\w*", r"resit\s*olmayan\w*", r"ergen\w*", r"bebek\s*yüz\w*", r"öğrenci\s*kız\w*",
]
_MINOR_RE = re.compile(r"(?<![a-zçğıöşü])(?:" + "|".join(_MINOR_TERMS) + r")(?![a-zçğıöşü])", re.IGNORECASE)
_REAL_PERSON_RE = re.compile(r"\b(?:celebrity|deepfake|look[s]?\s*like|lookalike|ünlü|benzeyen|tıpkısı)\b", re.IGNORECASE)


def check_text(*parts: str):
    """Raise 400 when a prompt or character description crosses a hard limit."""
    text = " ".join(p for p in parts if p)
    if _MINOR_RE.search(text):
        raise HTTPException(400, {"code": "blocked", "reason": "minors"})
    if _REAL_PERSON_RE.search(text):
        raise HTTPException(400, {"code": "blocked", "reason": "real_person"})
