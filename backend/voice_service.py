"""
Free Text-to-Speech via Microsoft Edge-TTS (uses Edge browser's free voices).
No API key required, no quota.
"""
import base64
import io
import re


# Curated free Edge voices mapped to character voice styles
VOICE_POOL = {
    "Sweet":         "en-US-JennyNeural",         # warm, sweet
    "Soft Whisper":  "en-US-AriaNeural",          # soft, conversational
    "Bold":          "en-US-NancyNeural",         # confident, bold
    "Seductive":     "en-US-AvaMultilingualNeural", # sultry, expressive
    "Cheerful":      "en-US-EmmaMultilingualNeural", # cheerful
    "Deep":          "en-US-GuyNeural",           # deep male
    "Breathy":       "en-US-MichelleNeural",      # breathy soft
    "Playful":       "en-US-EmmaMultilingualNeural",  # bright, playful (adult voice)
}
DEFAULT_VOICE = "en-US-AvaMultilingualNeural"


def pick_voice(voice_style: str = "", gender: str = "female") -> str:
    if voice_style and voice_style in VOICE_POOL:
        return VOICE_POOL[voice_style]
    if gender == "male":
        return "en-US-GuyNeural"
    return DEFAULT_VOICE


MALE_VOICES = {"en-US-GuyNeural", "en-US-AndrewMultilingualNeural", "en-US-BrianMultilingualNeural",
               "en-US-ChristopherNeural", "en-US-EricNeural", "tr-TR-AhmetNeural"}
_TURKISH = re.compile(r"[ğüşıöçĞÜŞİÖÇ]")
_EMOJI = re.compile("[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F\u200D]")


def speakable(text: str) -> str:
    """What the voice should say: no *stage directions*, no emojis."""
    spoken = re.sub(r"\*[^*]{0,300}\*", " ", text)
    if not spoken.strip(" .,!?…"):
        spoken = text.replace("*", " ")
    spoken = _EMOJI.sub("", spoken)
    return re.sub(r"\s+", " ", spoken).strip()


async def tts_to_base64(text: str, voice_id: str | None = None) -> dict:
    voice = voice_id or DEFAULT_VOICE
    # Edge-TTS voice names sometimes pass through old ElevenLabs IDs — coerce
    if voice and not voice.endswith("Neural"):
        voice = DEFAULT_VOICE
    male = voice in MALE_VOICES
    text = speakable(text) or text
    if _TURKISH.search(text):
        # Turkish messages get a native Turkish voice instead of an accent
        voice = "tr-TR-AhmetNeural" if male else "tr-TR-EmelNeural"
    try:
        import edge_tts  # imported lazily: a TTS dependency problem must not take the whole API down
        communicate = edge_tts.Communicate(
            text=text[:1500],
            voice=voice,
            # a little slower and lower: softer, more intimate delivery
            rate="-8%",
            pitch="-4Hz" if not male else "-2Hz",
        )
        buf = io.BytesIO()
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                buf.write(chunk["data"])
        raw = buf.getvalue()
        if not raw:
            return {"error": "TTS returned no audio"}
        b64 = base64.b64encode(raw).decode("ascii")
        return {"audio_b64": b64, "mime": "audio/mpeg", "voice_id": voice}
    except Exception as e:
        return {"error": f"TTS failed: {str(e)[:200]}"}
