# Achievement photos

Add original-quality award photos under the matching honor folder:

```text
client/public/achievements/<honor-id>/
```

Use the honor `id` from `studioData` (for example, `atme-mysuru`, `virtuovation-2`, or `build-bengaluru-2`). Name files in display order with a two-digit prefix: `01.jpg`, `02.webp`, `03.png`, and so on. Supported formats are `png`, `jpg`, `jpeg`, `webp`, `avif`, and `gif`.

The Awards section discovers these public paths through `usePortfolioMedia`; no manually maintained image list belongs here. **Tech Avishkar 3.0** reveals photos on the existing inline envelope in its latest-win card, not a popup. All other records use a slightly larger envelope-only popup over a softly blurred portfolio, without adding another section below the listing or showing a large event-title panel. There are no original-file links, new browser tabs, or browser-fullscreen actions.

Opening an envelope lifts all its cards into a slightly rotated stack and settles them on the closed envelope. Click the stack to send the front photo to the back; the order loops continuously. Previous/next buttons also work. **Zoom photo** or **Z** gently enlarges the first record's photo in place; for other records, it shows the current real photo in a centered **75vw × 75dvh** view, with balanced opposite margins and equal internal padding. The original aspect ratio is preserved without cropping, even if this leaves extra space inside the view. Empty slots cannot zoom. Clicking outside a zoomed photo or pressing Escape first returns to the envelope without changing order. A second outside click/Escape closes a popup; its close button closes it immediately. The first envelope stays inline and does not lock scrolling. The stack grows automatically: three photos make three cards, six make six, and more remain supported. At least three slots are kept; missing slots say **PHOTO NOT ADDED YET** rather than showing fake photos. Original files remain unchanged. Reduced-motion users retain the same layout and controls without animations.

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
