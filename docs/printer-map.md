# Printer Map

`#/map` (`#map-screen`, `js/printer-map.js`) helps a visitor find a public 3D printer anywhere in the United States. A visitor types a ZIP code, town, state or library name and gets the nearest places, with price, rules and a link to the official page. It needs no API key and never asks for the visitor's location.

> **Status (2026-12-25):** 184 verified listings in `data/public-printers.json`: 182 in 47 states and DC, and 2 in Canada. No official page confirming public 3D printing was found for Mississippi, New Mexico or North Dakota. The state view says so and lists libraries to ask.

## Three layers

| Layer | File | Shown | What it claims |
| --- | --- | --- | --- |
| **Verified** (cyan dots, the directory) | `data/public-printers.json` | Always | The official page was read on `verifiedDate` and says the public can print |
| **Makerspaces** (amber, dashed) | `data/osm-candidates.json`, 340 from OpenStreetMap, US and Canada | Checkbox, or near a search | Only that the space exists. Labelled UNVERIFIED |
| **Every US public library** (pale blue, dashed) | `data/us-libraries.json`, 16,701 buildings | Checkbox, or near a search | Only that the library exists. Labelled UNVERIFIED, "ask them" |

Never word the last two as places that print for the public. A library that is already verified is left out of the library layer, so the checkbox count is a little lower than the file.

## What the screen does

- **Search** runs in the page against `data/us-places.json` (29,540 towns with their ZIP codes) and the library names. Suggestions appear while typing. Nothing is sent anywhere.
- **Result list** after a search: verified places within the chosen distance, nearest first; if there are none, the closest verified place however far; then makerspaces and libraries to ask.
- **State** menu, also as a link: `#/map/TX`.
- **Filters:** Free, No library card, and How (send a file, or print it yourself). A listing whose page does not state a fact (`free: null`, `card: "ask"`) never passes that filter.
- **Clusters** come from `vendor/leaflet.markercluster/`. Verified pins have their own map pane, above the unverified ones.
- **OpenStreetMap buttons.** Two buttons contact OpenStreetMap, only when pressed: "Search worldwide" sends the typed text to Nominatim, then scans; "Scan OpenStreetMap here" asks Overpass for makerspaces, 3D print shops and libraries near the searched point, rounded to two decimals. Results are unverified. A failed request is reported in the status line.

All text from the data files and from OpenStreetMap is escaped, and only `http(s)` links are used (`safeUrl()`).

## Adding or updating a verified listing

Do not edit `data/public-printers.json` by hand. It is built:

1. Read the library's **official** page. It must say the public can print. Note the price, card rule and how to send a file. Leave out anything paused, staff-only or lent only to other libraries.
2. Add or change the library system in `tools/printer-map/verified-us.mjs` (the fields are explained at the top). List only branches the page names. Use `card: 'ask'` or `free: null` when the page does not say.
3. Run `node tools/printer-map/build-verified.mjs`. Addresses and coordinates come from the federal survey. The build stops if a branch matches no library or more than one, so a pin is never guessed; add the survey name as the fourth branch value. `--list` prints every match for review.
4. Look at the new pin and card in the browser.

`CHECKED` in `verified-us.mjs` is one date for the whole file. Move it only after reading every page again; for a partial recheck, give the changed listing its own date in the build. The nine oldest listings, including both Canadian ones, are in `tools/printer-map/verified-hand.json` with their own dates.

### Fields in `data/public-printers.json`

| Field | Meaning |
| --- | --- |
| `name`, `address`, `city`, `region`, `country`, `lat`, `lng`, `phone` | Where it is; `region` is the state or province code |
| `how` | `request` (send a file, staff print it), `hands-on` (use the printer yourself) or `both` |
| `card` | `none`, `card` (library card needed), `residents` (local cardholders only) or `ask` (the page does not say) |
| `free`, `fee` | `true`, `false` or `null` (not stated), and the price in words |
| `equipment`, `access`, `status` | Printers and materials, the rules, and an optional caution |
| `url`, `source`, `verifiedDate` | The official page, what it is, and when it was read |
| `type`, `notes` | Short label, and maintainer notes that are not shown |

## Refreshing the other data

- **Libraries (yearly).** Download the CSV of the [IMLS Public Libraries Survey](https://www.imls.gov/research-evaluation/surveys/public-libraries-survey-pls) (public domain) and run `python3 -I tools/printer-map/build-libraries.py <outlet.csv> <year>`, then rebuild the verified file. Current: fiscal year 2024.
- **Places.** `python3 -I tools/printer-map/build-places.py <US.txt>` with the GeoNames US postal file (CC BY 4.0, credited on the map; it ships in the npm package `zipcodes-us`).
- **Makerspaces.** `osm-candidates.json` holds OpenStreetMap elements tagged `leisure=hackerspace`, `amenity=makerspace` or `craft=3d_printing` in the US and Canada. It was last refreshed before this version of the map.

The library and place files are about 1.8 MB and 1.2 MB (about 1 MB together when compressed). They load only when the map is opened.

## Known gaps

- Checked and left out on 2026-12-25: San Diego (request service unavailable), Baytown TX and West Bridgewater MA (paused), Virginia Beach (orientations suspended), Carnegie Library of Pittsburgh (printers down), Concord NH (children only), Mississippi Library Commission (lends to libraries only), Phoenix (no details on the page). Worth another look later.
- Many large metro areas have few or no verified places yet. Austin's closest is Victoria, TX, 114 miles away.
- Prices and rules change; the page tells visitors to check first. Nothing rechecks the links automatically.
- Alaska, Hawaii and US territories: the two states are covered, the territories are not.
