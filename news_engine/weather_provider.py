#!/usr/bin/env python3
"""WeatherAPI.com adapter for representative-city weather ticker items.

Docs / terms checked at implementation time:
  pricing https://www.weatherapi.com/pricing  (Free: 100,000 calls/month)
  signup  https://www.weatherapi.com/signup  (free, no card, commercial use on Free)
  terms   https://www.weatherapi.com/terms
  credit  https://www.weatherapi.com/docs/attribution/
These terms can change — re-check before each production day. Never hardcode a
key: WEATHERAPI_KEY is read from the environment (.env, git-ignored).

If the key is missing or the call fails, this provider returns [] and the
pipeline continues without a weather ticker. It NEVER invents temperatures.
"""
import json
import os
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone

from ticker_cache import get, put

API = "https://api.weatherapi.com/v1/current.json"
# Representative points only — explicitly NOT "weather of the whole region".
POINTS = [
    ("HÀ NỘI", "Ha Noi"),
    ("ĐÀ NẴNG", "Da Nang"),
    ("TP.HCM", "Ho Chi Minh City"),
]
MAX_AGE = 60 * 60  # current conditions: 60 minutes per provider terms
VN_TZ = timezone(timedelta(hours=7))


def _iso(dt: datetime) -> str:
    return dt.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")


def fetch_weather() -> list:
    key = os.environ.get("WEATHERAPI_KEY", "").strip()
    if not key:
        print("weather: WEATHERAPI_KEY not set — skipping weather ticker", file=__import__("sys").stderr)
        return []

    out = []
    now = datetime.now(timezone.utc)
    for display, query in POINTS:
        cache_key = "weather_" + query.replace(" ", "_")
        payload = get(cache_key, MAX_AGE)
        if payload is None:
            params = urllib.parse.urlencode({"key": key, "q": query, "lang": "vi", "units": "metric"})
            try:
                with urllib.request.urlopen(API + "?" + params, timeout=10) as r:
                    payload = json.load(r)
                put(cache_key, payload)
            except Exception as exc:  # network/HTTP/parse error → skip this city
                print(f"weather: fetch failed for {query}: {type(exc).__name__}", file=__import__("sys").stderr)
                continue
        try:
            cur = payload["current"]
            temp = round(float(cur["temp_c"]))
            desc = cur["condition"]["text"]
            observed = datetime.strptime(cur["last_updated"], "%Y-%m-%d %H:%M").replace(tzinfo=VN_TZ)
        except (KeyError, ValueError, TypeError):
            continue

        out.append({
            "id": f"weather-{query.lower().replace(' ', '-')}",
            "category": "weather",
            "label": display,
            "value": f"{temp}°C",
            "detail": f"{desc} · ĐẠI DIỆN",
            "unit": "",
            "sourceName": "WeatherAPI.com",
            "sourceUrl": "https://www.weatherapi.com/",
            "observedAt": _iso(observed),
            "fetchedAt": _iso(now),
            "validUntil": _iso(now + timedelta(minutes=60)),
            "status": "verified",
            "attribution": "Weather data by WeatherAPI.com — thông tin tham khảo, không thay thế cơ quan khí tượng chính thức",
        })
    return out
