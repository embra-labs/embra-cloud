#!/usr/bin/env python3
"""Ask the production classifier (public endpoint, embra T298) for each sample file and store its answer."""
import json, pathlib, urllib.request
here = pathlib.Path(__file__).parent
S = json.loads((here / "samples.json").read_text())
for s in S:
    req = urllib.request.Request("https://console.embra.cloud/v1/migrations/classify", data=s["sql"].encode(), headers={"Content-Type": "text/plain"})
    s["result"] = json.load(urllib.request.urlopen(req))
    print(s["name"], s["result"]["class"])
(here / "samples.baked.json").write_text(json.dumps(S, ensure_ascii=False, indent=1))
