#!/usr/bin/env python3
"""Builds data/us-libraries.json: every open US public library building, from the federal Public Libraries Survey.

Input: the outlet CSV of the IMLS Public Libraries Survey (public data, one file a year, linked from
https://www.imls.gov/research-evaluation/surveys/public-libraries-survey-pls):
  python3 -I tools/printer-map/build-libraries.py path/to/outlet.csv 2024
Output rows: [name, address, town, state, zip, phone, lat, lng]. Bookmobiles and books-by-mail are left out.
"""
import csv
import json
import pathlib
import re
import sys

STATES = set('AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split())
OUT = pathlib.Path(__file__).resolve().parents[2] / 'data' / 'us-libraries.json'
KEEP_UPPER = {'NE', 'NW', 'SE', 'SW', 'US', 'PO', 'MLK', 'II', 'III', 'IV', 'JFK', 'SR', 'FM', 'CR', 'TCC'}


def nice(text):
    """The survey is in capitals. Turns "ST. MARY'S COUNTY LIBRARY" into "St. Mary's County Library"."""
    text = re.sub(r'\s+', ' ', text.strip())
    if text != text.upper():
        return text
    words = []
    for i, w in enumerate(text.split(' ')):
        if w.strip('.,()') in KEEP_UPPER:
            words.append(w)
        elif i and w in ('OF', 'THE', 'AND', 'AT', 'IN', 'FOR', 'ON'):
            words.append(w.lower())
        else:
            w = re.sub(r"[A-Z]+('S\b)?", lambda m: m.group(0).capitalize(), w)
            w = re.sub(r"^(O'|D'|Mc)([a-z])", lambda m: m.group(1) + m.group(2).upper(), w)
            words.append(re.sub(r'^(\d+)(St|Nd|Rd|Th)\b', lambda m: m.group(1) + m.group(2).lower(), w))
    return ' '.join(words)


rows = []
skipped = {'type': 0, 'closed': 0, 'place': 0}
with open(sys.argv[1], encoding='latin-1', newline='') as f:
    for r in csv.DictReader(f):
        r = {k.strip().lstrip('\ufeff').lstrip('ï»¿').upper(): (v or '').strip() for k, v in r.items() if k}
        if r['STABR'] not in STATES:
            continue
        if r['C_OUT_TY'] not in ('BR', 'CE'):
            skipped['type'] += 1
            continue
        if r.get('STATSTRU') in ('03', '3', '23'):  # closed, temporarily closed
            skipped['closed'] += 1
            continue
        try:
            lat, lng = round(float(r['LATITUDE']), 5), round(float(r['LONGITUD']), 5)
        except ValueError:
            lat = lng = 0
        if not (17 < lat < 72 and lng < -64):
            skipped['place'] += 1
            continue
        phone = re.sub(r'\D', '', r['PHONE'])
        phone = f'{phone[:3]}-{phone[3:6]}-{phone[6:]}' if len(phone) == 10 else ''
        rows.append([nice(r['LIBNAME']), nice(r['ADDRESS']), nice(r['CITY']), r['STABR'], r['ZIP'][:5].zfill(5), phone, lat, lng])
rows.sort(key=lambda r: (r[3], r[2], r[0]))
year = int(sys.argv[2])
head = json.dumps({'source': f'IMLS Public Libraries Survey, fiscal year {year}', 'year': year})[:-1]
OUT.write_text(head + ',"rows":[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in rows) + '\n]}\n', encoding='utf-8')
print(OUT, OUT.stat().st_size, 'bytes,', len(rows), 'libraries in', len({r[3] for r in rows}), 'states; skipped', skipped)
