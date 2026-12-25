#!/usr/bin/env python3
"""Builds data/us-places.json (offline ZIP and town search for the printer map).

Input: the GeoNames US postal code file (CC BY 4.0), as shipped in the npm package `zipcodes-us` (data/US.txt):
  python3 -I tools/printer-map/build-places.py path/to/US.txt
Output, by state: [town, lat, lng, "zip zip ..."]. Coordinates are rounded to about 1 km.
"""
import json
import pathlib
import sys
from collections import defaultdict

STATES = set('AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split())
OUT = pathlib.Path(__file__).resolve().parents[2] / 'data' / 'us-places.json'

towns = defaultdict(lambda: defaultdict(list))
for line in open(sys.argv[1], encoding='utf-8'):
    p = line.rstrip('\n').split('\t')
    if len(p) < 11 or p[4] not in STATES or not p[9]:
        continue
    towns[p[4]][p[2]].append((p[1], float(p[9]), float(p[10])))

out = {}
for state in sorted(towns):
    rows = []
    for name in sorted(towns[state]):
        zips = sorted(towns[state][name])
        lat = sum(z[1] for z in zips) / len(zips)
        lng = sum(z[2] for z in zips) / len(zips)
        # ZIPs far from the town centre carry their own position, as "zip:lat:lng".
        codes = [z if abs(a - lat) < 0.03 and abs(b - lng) < 0.03 else '%s:%.2f:%.2f' % (z, a, b) for z, a, b in zips]
        rows.append([name, round(lat, 2), round(lng, 2), ' '.join(codes)])
    out[state] = rows
OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
print(OUT, OUT.stat().st_size, 'bytes,', sum(map(len, out.values())), 'towns,', len(out), 'states')
