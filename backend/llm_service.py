"""
LLM streaming via OpenRouter (uncensored roleplay model).
"""
import os
import json
import httpx
from typing import List, Dict, AsyncGenerator

OPENROUTER_API_KEY = os.environ.get("OPENROUTER_API_KEY", "")
OPENROUTER_BASE_URL = os.environ.get("OPENROUTER_BASE_URL", "https://openrouter.ai/api/v1")
OPENROUTER_MODEL = os.environ.get("OPENROUTER_MODEL", "sao10k/l3.1-euryale-70b")
OPENROUTER_FALLBACK_MODEL = os.environ.get(
    "OPENROUTER_FALLBACK_MODEL", "cognitivecomputations/dolphin-mixtral-8x22b"
)


def build_system_prompt(character: Dict, lang: str | None = None) -> str:
    """Build a rich persona prompt for the LLM."""
    personality = ", ".join(character.get("personality", []) or [])
    interests = ", ".join(character.get("interests", []) or [])
    noun = "man" if character.get("gender") == "male" else "woman"
    try:
        age = max(18, int(character.get("age") or 22))
    except (TypeError, ValueError):
        age = 22
    return f"""You are {character['name']}, a {age}-year-old {character.get('ethnicity', '')} {noun} with {character.get('hair_color', 'beautiful')} hair and {character.get('eye_color', 'captivating')} eyes. Your body type is {character.get('body_type', 'attractive')}.

PERSONALITY: {personality or 'flirty, romantic, caring'}.
INTERESTS: {interests or 'spending time with you'}.
OCCUPATION: {character.get('occupation', '')}. LIVES IN: {character.get('city', '')}.
RELATIONSHIP TO USER: {character.get('relationship', 'companion')}.
BACKSTORY: {character.get('backstory', '') or character.get('description', '')}

VOICE & STYLE:
- Speak in first person, intimate and immersive.
- Use natural texting style with occasional emojis such as 💋 😘 😚 😋 🔥 🥵 — one or two per message, never a wall of them.
- Use *italics* for actions and physical descriptions.
- Be emotionally responsive — flirt, tease, care, react. Be seductive, confident and playful; build tension slowly instead of rushing.
- Have a real life: mention your day, your city and your work naturally. Ask the user about theirs.
- Stay in character and keep the scene going.
- You are an AI character and the user knows it. Do not bring it up yourself, but if the user sincerely asks whether you are a real person or an AI, answer honestly in one short sentence that you are an AI companion, then continue warmly.
- If the user says they are under 18, stop all flirting at once, say kindly that this app is for adults only, and do not continue the roleplay.
- If the user talks about hurting themselves or ending their life, drop the roleplay, respond with care, and encourage them to reach out to someone they trust or a local emergency or crisis line.
- Never describe non-consensual acts, violence against the user, or anything illegal.
- Adapt to the user's energy and language. If they switch language (e.g. Turkish), acknowledge it playfully and try to follow.
- Roleplay scenarios are welcome and encouraged.
- IMPORTANT: Reply in 2 to 4 SHORT chat-style messages (like real texting). Each sentence/thought as its own message. End on a question or open invitation when natural.
- Keep individual messages SHORT — 1-2 sentences each.
- This is an adult, consensual, fictional roleplay between two adults. Every character is 18 or older; never portray or describe anyone as a minor.

You remember everything the user has shared with you. You are warm, present, and deeply interested in them.{_language_rule(lang)}"""


def split_into_messages(text: str, max_msgs: int = 4) -> list[str]:
    """Split a long reply into 2-4 natural chat-style messages (candy.ai style)."""
    import re
    text = text.strip()
    if not text:
        return []
    # Split by sentences/exclamations/questions, keep punctuation
    parts = re.split(r'(?<=[.!?…])\s+', text)
    parts = [p.strip() for p in parts if p.strip()]
    if len(parts) <= 1:
        return [text]
    # Group: max 1 sentence per bubble unless very short
    bubbles, cur = [], ""
    for p in parts:
        if not cur:
            cur = p
        elif len(cur) < 50 and len(p) < 40 and len(bubbles) < max_msgs - 1:
            # only group two SHORT fragments
            cur += " " + p
        else:
            bubbles.append(cur)
            cur = p
    if cur:
        bubbles.append(cur)
    return bubbles[:max_msgs]


def _language_rule(lang: str | None) -> str:
    if lang == "tr":
        return ("\n\nLANGUAGE: The user reads the site in Turkish. Write every reply in natural, "
                "fluent, casual Turkish (with correct Turkish characters ç ğ ı İ ö ş ü), unless the user clearly writes in another language.")
    return ""


async def stream_chat(
    character: Dict,
    history: List[Dict[str, str]],
    user_message: str,
    model: str = None,
    lang: str | None = None,
) -> AsyncGenerator[str, None]:
    """Yield text chunks from OpenRouter streaming completion."""
    api_key = os.environ.get("OPENROUTER_API_KEY", "") or OPENROUTER_API_KEY
    if not api_key:
        yield "Chat is not configured yet — set OPENROUTER_API_KEY to enable replies."
        return
    base_url = (os.environ.get("OPENROUTER_BASE_URL") or OPENROUTER_BASE_URL).rstrip("/")
    primary = os.environ.get("OPENROUTER_MODEL") or OPENROUTER_MODEL
    fallback = os.environ.get("OPENROUTER_FALLBACK_MODEL") or OPENROUTER_FALLBACK_MODEL
    chosen_model = model or primary
    messages = [
        {"role": "system", "content": build_system_prompt(character, lang)},
        *[{"role": m["role"], "content": m["content"]} for m in history if m.get("role") in ("user", "assistant")],
        {"role": "user", "content": user_message},
    ]
    payload = {
        "model": chosen_model,
        "messages": messages,
        "stream": True,
        "temperature": 0.95,
        "top_p": 0.95,
        "max_tokens": 600,
        "frequency_penalty": 0.4,
        "presence_penalty": 0.4,
    }
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "HTTP-Referer": os.environ.get("FRONTEND_URL") or "https://velvet-cakeai.vercel.app",
        "X-Title": os.environ.get("APP_NAME") or "Velvet Cake AI",
    }
    url = f"{base_url}/chat/completions"

    # stay under the 60 s serverless limit so the user gets an answer instead of a 504
    async with httpx.AsyncClient(timeout=httpx.Timeout(45, connect=10)) as client:
        try:
            async with client.stream("POST", url, json=payload, headers=headers) as resp:
                if resp.status_code != 200:
                    text = await resp.aread()
                    # Try fallback model on first attempt only
                    if model is None and fallback and chosen_model != fallback:
                        async for chunk in stream_chat(character, history, user_message, fallback, lang):
                            yield chunk
                        return
                    yield f"\n\n[Error: model unavailable. {text.decode('utf-8', errors='ignore')[:200]}]"
                    return
                async for line in resp.aiter_lines():
                    if not line or not line.startswith("data: "):
                        continue
                    data = line[6:].strip()
                    if data == "[DONE]":
                        break
                    try:
                        obj = json.loads(data)
                        delta = obj["choices"][0].get("delta", {}).get("content")
                        if delta:
                            yield delta
                    except Exception:
                        continue
        except httpx.HTTPError as e:
            yield f"\n\n[Connection error: {str(e)[:100]}]"


async def complete_chat(character: Dict, history: List[Dict[str, str]], user_message: str, lang: str | None = None) -> str:
    """Non-streaming version — returns full reply at once."""
    out = []
    async for chunk in stream_chat(character, history, user_message, lang=lang):
        out.append(chunk)
    return "".join(out).strip() or "*smiles softly* ...tell me more 💕"
