"""
Travel Storyteller — AI Pipeline
Refactored from main_test.py (no Colab/IPython dependencies)
"""
import json
import math
import re
import asyncio
import os
from pathlib import Path

import requests
from openai import OpenAI
from tavily import TavilyClient
from vachanatts import TTS

TYPHOON_BASE_URL = "https://api.opentyphoon.ai/v1"
TYPHOON_LLM_MODEL = "typhoon-v2.5-30b-a3b-instruct"

STATIC_DIR = Path(__file__).parent / "static"
STATIC_DIR.mkdir(exist_ok=True)


# ─── Clients ──────────────────────────────────────────────
def create_clients(typhoon_key: str, tavily_key: str):
    typhoon = OpenAI(api_key=typhoon_key, base_url=TYPHOON_BASE_URL)
    tavily = TavilyClient(api_key=tavily_key)
    return typhoon, tavily


# ─── Distance Helper ──────────────────────────────────────
def haversine(lat1, lon1, lat2, lon2) -> float:
    """Returns distance in meters."""
    R = 6_371_000
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return 2 * R * math.asin(math.sqrt(a))


def format_distance(meters: float) -> str:
    if meters >= 1000:
        return f"{meters/1000:.1f} กม."
    return f"{round(meters)} ม."


def format_time(meters: float) -> str:
    mins = round(meters / 80)  # ~80 m/min walking
    if mins < 60:
        return f"~{mins} นาทีเดิน"
    return f"~{mins//60} ชม. {mins%60} น. เดิน"


# ─── Category Mapping ────────────────────────────────────
def categorize_place(tags: dict) -> str:
    historic = tags.get("historic", "")
    amenity = tags.get("amenity", "")
    leisure = tags.get("leisure", "")
    tourism = tags.get("tourism", "")

    if amenity == "place_of_worship" or any(k in historic for k in ["temple", "shrine", "monastery", "wayside_shrine"]):
        return "temple"
    if any(k in historic for k in ["ruins", "memorial", "archaeological_site", "palace", "castle", "fort"]):
        return "history"
    if any(k in [amenity] for k in ["marketplace", "food_court", "market"]):
        return "food"
    if any(k in [leisure] for k in ["park", "garden", "nature_reserve"]):
        return "nature"
    if tourism in ["attraction", "museum", "gallery", "viewpoint"]:
        return "history"
    if historic:
        return "history"
    return "history"


def get_type_label(tags: dict) -> str:
    historic = tags.get("historic", "")
    tourism = tags.get("tourism", "")
    amenity = tags.get("amenity", "")
    leisure = tags.get("leisure", "")

    mapping = {
        "temple": "วัด & ศาสนสถาน",
        "place_of_worship": "วัด & ศาสนสถาน",
        "shrine": "ศาลเจ้า",
        "monastery": "วัด & ศาสนสถาน",
        "ruins": "โบราณสถาน",
        "memorial": "อนุสรณ์สถาน",
        "archaeological_site": "แหล่งโบราณคดี",
        "palace": "พระราชวัง",
        "castle": "ปราสาท",
        "fort": "ป้อมปราการ",
        "museum": "พิพิธภัณฑ์",
        "attraction": "สถานที่ท่องเที่ยว",
        "marketplace": "ตลาด & อาหาร",
        "park": "สวน & ธรรมชาติ",
    }
    for key, label in mapping.items():
        if key in [historic, tourism, amenity, leisure]:
            return label
    return "สถานที่ประวัติศาสตร์"


# ─── Geoapify Places API ────────────────────────────────────────
def get_places(lat: float, lon: float, radius_meters: int = 1000) -> list[dict]:
    api_key = os.environ.get("GEOAPIFY_API_KEY", "").strip()
    if not api_key:
        # Fallback in case Uvicorn didn't reload the .env file properly
        api_key = "ํYour Geoapify API Key"
        
    if not api_key:
        print("[ERROR] GEOAPIFY_API_KEY is missing. Please set it in .env")
        return []

    url = "https://api.geoapify.com/v2/places"
    categories = "tourism.attraction,tourism.sights,building.historic,heritage,religion.place_of_worship,leisure.park,catering,commercial.marketplace"
    
    params = {
        "categories": categories,
        "filter": f"circle:{lon},{lat},{radius_meters}",
        "bias": f"proximity:{lon},{lat}",
        "limit": 50,
        "apiKey": api_key
    }
    
    try:
        with open("debug.log", "a", encoding="utf-8") as f:
            f.write("Sending request to Geoapify...\n")
        resp = requests.get(url, params=params, timeout=15)
        with open("debug.log", "a", encoding="utf-8") as f:
            f.write(f"Geoapify Request: {resp.url}\n")
            f.write(f"Geoapify Status: {resp.status_code}\n")
            
        if resp.status_code != 200:
            print(f"[ERROR] Geoapify API returned status {resp.status_code}: {resp.text}")
            return []
            
        data = resp.json()
        with open("debug.log", "a", encoding="utf-8") as f:
            f.write(f"Geoapify features count: {len(data.get('features', []))}\n")
            
        results = []
        seen_names = set()
        
        for feature in data.get("features", []):
            props = feature.get("properties", {})
            name = props.get("name")
            name_th = props.get("name:th")
            display_name = name_th or name
            
            if not display_name or display_name in seen_names:
                continue
            seen_names.add(display_name)
            
            cats = props.get("categories", [])
            cats_str = " ".join(cats)
            
            # Determine category
            if "religion" in cats_str or "place_of_worship" in cats_str:
                category = "temple"
                type_label = "วัด & ศาสนสถาน"
            elif "historic" in cats_str or "heritage" in cats_str:
                category = "history"
                type_label = "สถานที่ประวัติศาสตร์"
            elif "tourism" in cats_str or "sights" in cats_str or "attraction" in cats_str:
                category = "history"
                type_label = "สถานที่ท่องเที่ยว"
            elif "catering" in cats_str or "commercial" in cats_str or "marketplace" in cats_str:
                category = "food"
                type_label = "ตลาด & อาหาร"
            elif "park" in cats_str or "leisure" in cats_str:
                category = "nature"
                type_label = "สวน & ธรรมชาติ"
            else:
                category = "history"
                type_label = "สถานที่น่าสนใจ"
                
            dist = props.get("distance", 0)
            el_lat = props.get("lat")
            el_lon = props.get("lon")
            
            # Use local haversine if Geoapify didn't calculate distance
            if not dist and el_lat and el_lon:
                dist = haversine(lat, lon, el_lat, el_lon)
                
            results.append({
                "name": display_name,
                "type": type_label,
                "category": category,
                "lat": el_lat,
                "lon": el_lon,
                "distance_m": round(dist) if dist is not None else None,
                "distance_text": format_distance(dist) if dist is not None else "ไม่ทราบ",
                "time_text": format_time(dist) if dist is not None else "-",
                "tags": {"geoapify_categories": cats_str},
            })
            
        results.sort(key=lambda x: x.get("distance_m", 999999))
        return results
    except Exception as e:
        with open("debug.log", "a", encoding="utf-8") as f:
            f.write(f"Exception: {e}\n")
        print(f"[ERROR] Geoapify error: {e}")
        return []


# ─── Tavily Search ────────────────────────────────────────
def dedupe(values):
    seen = set()
    return [x for x in values if x and not (x in seen or seen.add(x))]


def tavily_search(tavily_client: TavilyClient, lat, lng, user_goal="", site_names=None):
    if user_goal and "เล่าประวัติของสถานที่รอบๆ" not in user_goal:
        query = f"ข้อมูลของพิกัด {lat:.4f},{lng:.4f} ประเทศไทย เกี่ยวกับ: {user_goal}"
    elif site_names:
        query = f"ประวัติ ข้อมูลน่าสนใจ ของ {', '.join(site_names)} ใกล้พิกัด {lat:.4f},{lng:.4f} ในประเทศไทย"
    else:
        query = f"สถานที่ท่องเที่ยว ประวัติศาสตร์ ใกล้พิกัด {lat:.4f},{lng:.4f} ในประเทศไทย"

    search_resp = tavily_client.search(
        query=query, country="thailand", search_depth="advanced",
        max_results=6, include_answer=False, include_raw_content=False,
    )
    urls = [r["url"] for r in search_resp.get("results", [])]
    if not urls:
        return {"results": []}, {"results": []}

    try:
        extract_resp = tavily_client.extract(urls=urls, extract_depth="basic", format="text", timeout=20, query=query)
    except Exception as e:
        import traceback
        print(f"[ERROR] Pipeline Error: {e}")
        traceback.print_exc()
        extract_resp = {"results": []}
    return search_resp, extract_resp


def compact_context(search_resp, extract_resp, max_chars=7000) -> str:
    chunks = []
    for r in search_resp.get("results", []):
        chunks.append(f"TITLE: {r.get('title','')}\nCONTENT: {r.get('content','')}")
    for r in extract_resp.get("results", []):
        text = r.get("raw_content") or r.get("content") or ""
        chunks.append(f"EXTRACTED: {str(text)[:1200]}")
    return "\n\n---\n\n".join(chunks)[:max_chars]


# ─── Typhoon LLM ─────────────────────────────────────────
def parse_json(text: str) -> dict:
    clean = text.strip().removeprefix("```json").removeprefix("```").removesuffix("```").strip()
    try:
        return json.loads(clean)
    except json.JSONDecodeError:
        m = re.search(r"\{[\s\S]*\}", clean)
        if m:
            try:
                return json.loads(m.group(0))
            except json.JSONDecodeError:
                return {"headline": "Error parsing JSON", "spoken_text": "ขออภัย ระบบขัดข้องในการประมวลผลเนื้อหา", "places": [], "safety_note": ""}
        return {"headline": "Error parsing JSON", "spoken_text": "ขออภัย ระบบไม่สามารถสร้างเนื้อหาได้ในขณะนี้", "places": [], "safety_note": ""}


def generate_story(typhoon_client: OpenAI, lat, lng, user_goal, local_context, web_context) -> dict:
    system = (
        "You are 'Ari', an expert AI tour guide and storyteller specializing in Thailand. "
        "Your mission is to turn data into engaging, narrative stories. "
        "Guidelines:\n"
        "1. LANGUAGE: Detect the language of the 'user_goal'. Respond in the SAME language (Thai or English).\n"
        "2. NARRATIVE: Use a storytelling style (legends, fun facts, history) rather than a robotic list.\n"
        "3. PLACE CHECK: Verify all places against the provided Context. Do NOT mention places that are not relevant to the user's current location or the provided information.\n"
        "4. ACCURACY: Do not hallucinate. Use the provided Internet data to enrich the story."
    )
    user_msg = f"""
Current Location: {lat:.6f}, {lng:.6f}
User Goal: "{user_goal or 'Tell me about interesting places around me'}"

[Local Context - Places nearby]
{local_context}

[Web Context - Internet Research]
{web_context}

Instruction: Generate a story in JSON format. The story should be engaging and fit for a 15-second audio clip (approx. 150-200 characters in Thai or 30-40 words in English).

Response MUST be valid JSON:
{{
  "headline": "Catchy headline in the user's language",
  "spoken_text": "The narrative script in the user's language",
  "places": [
    {{
      "name": "Place name",
      "why": "Brief interesting fact",
      "category": "Category like History, Temple, Food, or Nature"
    }}
  ],
  "safety_note": "Short travel safety tip"
}}
"""
    resp = typhoon_client.chat.completions.create(
        model=TYPHOON_LLM_MODEL,
        messages=[{"role": "system", "content": system}, {"role": "user", "content": user_msg}],
        temperature=0.4,
        max_tokens=1000,
    )
    return parse_json(resp.choices[0].message.content)


# ─── TTS ─────────────────────────────────────────────────
def clean_for_tts(text: str) -> str:
    text = re.sub(r"https?://\S+|www\.\S+", " ", str(text or ""))
    for old, new in {"'": "", '"': "", "\u201c": "", "\u201d": "", "\u2013": " ", "*": " ", "#": " "}.items():
        text = text.replace(old, new)
    return re.sub(r"\s+", " ", text).strip()


async def tts_save_async(text: str, filename: str = "audio.wav", voice: str = "th_f_1"):
    out_path = STATIC_DIR / filename
    
    # Run vachanatts in a thread pool so it doesn't block the async event loop
    loop = asyncio.get_event_loop()
    await loop.run_in_executor(
        None, 
        lambda: TTS(clean_for_tts(text), voice=voice, output=str(out_path), volume=1.0, speed=1.0)
    )
    
    return str(out_path)


# ─── Full Pipeline (sync) ─────────────────────────────────
def run_pipeline(
    typhoon_client: OpenAI,
    tavily_client: TavilyClient,
    lat: float,
    lng: float,
    user_goal: str = "",
) -> dict:
    """Returns story dict (without audio_url — handled by FastAPI endpoint)."""
    # 1. Local places
    places = get_places(lat, lng, radius_meters=5000)
    valid = [p for p in places if p["name"] != "ไม่ระบุชื่อ"]
    site_names = [p["name"] for p in valid[:4]]
    local_context = "\n".join([f"- {p['name']} ({p['type']})" for p in valid[:6]]) or "ไม่พบสถานที่ใกล้เคียง"

    # 2. Web search
    search_resp, extract_resp = tavily_search(tavily_client, lat, lng, user_goal, site_names)
    web_context = compact_context(search_resp, extract_resp)

    # 3. Story generation
    story = generate_story(typhoon_client, lat, lng, user_goal, local_context, web_context)

    return story
