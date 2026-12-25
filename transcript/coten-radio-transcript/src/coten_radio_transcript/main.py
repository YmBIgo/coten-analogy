# uv run src/coten_radio_transcript/main.py
import feedparser
import requests
import os
from datetime import datetime

RSS_URL = "https://anchor.fm/s/8c2088c/podcast/rss"

feed = feedparser.parse(RSS_URL)

print("番組名:", feed.feed.get("title"))
print("エピソード数:", len(feed.entries))

entries = []

for entry in feed.entries:
    if ("66-" not in entry.title):
        continue
    print(entry.title)
    print(entry.enclosures[0].href)
    entries.append([entry.title, entry.enclosures[0].href, entry.summary])

entries.reverse()

print("抽出されたエピソード数:", len(entries))
now = datetime.now()
nowString = now.strftime("%Y%m%d%H%M%S")
for entry in entries:
    i = entries.index(entry)
    response = requests.get(entry[1], timeout=120)
    response.raise_for_status()
    folderPath = f"seed/{nowString}"
    os.makedirs(folderPath, exist_ok=True)
    print(f"Downloading {entry[0]}...")
    with open(f"{folderPath}/{i}.mp3", "wb") as f:
        f.write(response.content)
    with open(f"{folderPath}/{i}.txt", "w", encoding="utf-8") as f:
        f.write(entry[0] + "\n" + entry[2])