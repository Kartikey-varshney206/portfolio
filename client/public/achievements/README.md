# Achievement photos

Add original-quality award photos under the matching honor folder:

```text
client/public/achievements/<honor-id>/
```

Use the honor `id` from `studioData` (for example, `atme-mysuru`, `virtuovation-2`, or `build-bengaluru-2`). Name files in display order with a two-digit prefix: `01.jpg`, `02.webp`, `03.png`, and so on. Supported formats are `png`, `jpg`, `jpeg`, `webp`, `avif`, and `gif`.

The Awards section discovers these public paths through `usePortfolioMedia`; no manually maintained image list belongs here. Each record has a compact, same-page envelope. Opening it lifts the picture out and settles it on the closed envelope. Photos never open a new tab or full-screen viewer, and there is no enlargement or original-file action.

The envelope keeps at least three slots, browsed one at a time using previous/next controls. Missing slots say **PHOTO NOT ADDED YET** rather than showing fake photos. If three or more real photos are supplied, all are available. Photos preserve portrait/landscape proportions with `object-fit: contain`; the original files are unchanged. Reduced-motion users see the final layout without the reveal animation.

After adding files, restart the dev server or wait for its automatic reload. Rebuild/redeploy for production. Empty folders may be kept with a `.gitkeep` file until photos are available.

## Folder map

| Folder | Record |
| --- | --- |
| `atme-mysuru/` | Tech Avishkar 3.0 — ATME College of Engineering, Mysuru |
| `virtuovation-2/` | Virtuovation 2.0 AR/VR Hackathon |
| `build-bengaluru-2/` | Build Bengaluru 2.0 Hackathon |
| `genblaze/` | GenBLAZE Hackathon |
| `a14socialgood/` | A14SocialGood Ideathon |
| `eureka/` | EUREKA Startup Pitching Ideathon |
| `impactx/` | ImpactX National-Level Hackathon |
| `hack-attack/` | HACK ATTACK |
| `hacktoberfest/` | Hacktoberfest Hack Day |
| `build-bengaluru/` | Build Bengaluru Hackathon — Microsoft Luxor Office |
| `databricks-bmsce/` | Databricks Campus Hackathon — BMSCE Edition |

Original files are copied unchanged. Only put images you are comfortable making public here, including any location/EXIF metadata they contain. This folder is not a browser upload service.
