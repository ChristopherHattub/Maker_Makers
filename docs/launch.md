# Launch and moving to makermakers.net

Everything is free at launch; no payments, accounts or analytics are built (see the privacy rule in CLAUDE.md). Premium packs come later and will need their own plan.

## Moving to makermakers.net (GitHub Pages custom domain)

Do these in order. Adding the domain in GitHub before DNS is ready makes the old `christopherhattub.github.io/Maker_Makers/` URL redirect to a domain that does not load yet, so DNS comes first. No `CNAME` file is committed on purpose; GitHub creates it when the domain is saved in Settings > Pages.

1. At the domain registrar (DNS settings for makermakers.net) add four `A` records for `@` pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`. Optionally four `AAAA` records for `@`: `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`.
2. Add a `CNAME` record for `www` pointing to `christopherhattub.github.io`.
3. Wait for DNS (minutes to a few hours). Check with `dig makermakers.net +short`.
4. In the repo, Settings > Pages > Custom domain, enter `makermakers.net`, Save. Wait for the DNS check to pass, then tick **Enforce HTTPS** (the certificate can take up to an hour).
5. Load https://makermakers.net/ and check the map, a generator and the printer map. The old URL now redirects to it.

Paths are all relative, so nothing in the site changes. `robots.txt` and `sitemap.xml` already name makermakers.net.

## Before posting

- Terms: the footer "Full terms" holds the use rule (personal use, no reselling files). LICENSE matches it. Have a lawyer review before paid packs.
- Branded designs (for example the Shoe Faceplate Maker, renamed from a brand-name title) say "not made or endorsed" and are excluded from any future sell-prints license.
- Nothing has been physically printed yet; say so honestly in the launch post.

## 404 page and social preview image

- `404.html` is shown by GitHub Pages for any missing address. It is self-contained (no outside requests) and works out the site root itself (`/Maker_Makers/` on github.io, `/` on the custom domain).
- `assets/og-image.png` (1200x630) is the picture shown when a link is shared. The tags in `index.html` name `https://makermakers.net/assets/og-image.png`, so the picture only appears in previews after the domain move. To remake it, edit and re-screenshot a 1200x630 page built from `assets/thumbnails/tiles/`.
