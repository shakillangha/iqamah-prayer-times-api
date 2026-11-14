"""Today's prayer times for a place, with only the standard library.

    python3 today.py 41.88 -87.63
"""
import json
import sys
import urllib.request
from datetime import datetime
from zoneinfo import ZoneInfo

lat, lon = sys.argv[1:3] if len(sys.argv) >= 3 else ("41.88", "-87.63")
month = datetime.now().strftime("%Y-%m")
url = f"https://api.iqamah.net/v1/times/{lat},{lon}/{month}.json"

req = urllib.request.Request(url, headers={"User-Agent": "my-app/1.0 (you@example.com)"})
with urllib.request.urlopen(req) as res:  # follows the canonical-URL redirect
    doc = json.load(res)

# The day's date where the place is, not where this code runs.
today = datetime.now(ZoneInfo(doc["location"]["tz"])).date().isoformat()
day = next(d for d in doc["days"] if d["date"] == today)
print(f'{today} ({doc["location"]["tz"]}), {doc["method"]["name"]}')
for p in ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"]:
    print(f"  {p:<8} {day[p]}")
