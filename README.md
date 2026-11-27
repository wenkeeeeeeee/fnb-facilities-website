# F&B Facilities: website variants


| Variant | What it is | Folder |
|---|---|---|
| V1 · Plan | Kitchens drawn to plan: the kitchen photo on a drawing sheet, notes leading out from each part. | `variants/01-plan/site/` |
| V2 · Veteran | Since 1991: their own kitchens, factory and showroom scattered around the name. | `variants/02-veteran/site/` |
| V3 · Showroom | The showroom's brand wall after hours: aim the spotlight, tag the brands you want. | `variants/03-showroom/site/` |
| V4 · Factory | Welded in steel: a torch writes the name into a stainless plate, and you lay your own welds. | `variants/04-factory/site/` |
| V5 · Mentor | The ticket rail at the pass: every step of opening a kitchen, one docket each. | `variants/05-mentor/site/` |

**Run locally:** `python serve.py . 8080` (or any static server with byte-range support) in this folder, then open http://127.0.0.1:8080/ for the hub page.

Static HTML, CSS and vanilla JS: no build step. `content/` holds the client data, `variants/_shared/` the shared pieces, `docs/` the brief.
