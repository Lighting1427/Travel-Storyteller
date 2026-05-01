"""
Travel Storyteller — FastAPI Backend
"""
import asyncio
import os
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from pipeline import create_clients, get_places, run_pipeline, tts_save_async

# Load .env from parent directory (project root)
load_dotenv(dotenv_path=Path(__file__).parent.parent / ".env", override=True)

app = FastAPI(title="Travel Storyteller API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

STATIC_DIR = Path(__file__).parent / "static"
STATIC_DIR.mkdir(exist_ok=True)
app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")

# Global clients
typhoon_client = None
tavily_client = None
executor = ThreadPoolExecutor(max_workers=4)


@app.on_event("startup")
async def startup():
    global typhoon_client, tavily_client
    typhoon_key = os.environ.get("TYPHOON_API_KEY", "").strip()
    tavily_key = os.environ.get("TAVILY_API_KEY", "").strip()
    if not typhoon_key or not tavily_key:
        print("[WARNING] API keys not found in environment")
    typhoon_client, tavily_client = create_clients(typhoon_key, tavily_key)
    print("[OK] Clients initialized")


# ─── Models ──────────────────────────────────────────────
class StoryRequest(BaseModel):
    lat: float
    lng: float
    user_goal: str = "เล่าประวัติของสถานที่รอบๆ แบบสนุกๆ เหมือนฟังพอดแคสต์"
    speak: bool = True


# ─── Endpoints ───────────────────────────────────────────
@app.get("/health")
async def health():
    return {"status": "ok"}


@app.get("/api/places")
async def api_get_places(lat: float, lng: float, radius: int = 10000):
    """Get nearby historic/tourist places from Overpass API."""
    loop = asyncio.get_event_loop()
    try:
        places = await loop.run_in_executor(executor, lambda: get_places(lat, lng, radius))
        return {"places": places, "total": len(places)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/story")
async def api_generate_story(req: StoryRequest):
    """Run full AI pipeline: Overpass → Tavily → Typhoon → Edge TTS."""
    loop = asyncio.get_event_loop()

    # Run sync pipeline in thread pool
    try:
        story = await loop.run_in_executor(
            executor,
            lambda: run_pipeline(typhoon_client, tavily_client, req.lat, req.lng, req.user_goal),
        )
    except Exception as e:
        import traceback
        print(f"[ERROR] Pipeline Error: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Pipeline error: {str(e)}")

    # Generate TTS audio (async)
    audio_url = None
    if req.speak and story.get("spoken_text"):
        try:
            await tts_save_async(story["spoken_text"], filename="audio.wav")
            audio_url = "/static/audio.wav"
        except Exception as e:
            print(f"[ERROR] TTS error: {e}")

    return {**story, "audio_url": audio_url}
