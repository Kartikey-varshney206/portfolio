# Achievement photos

Add original-quality award photos under the matching honor folder:

```text
client/public/achievements/<honor-id>/
```

Use the honor `id` from `studioData` (for example, `atme-mysuru`, `virtuovation-2`, or `build-bengaluru-2`). Name files in display order with a two-digit prefix: `01.jpg`, `02.webp`, `03.png`, and so on. Supported formats are `png`, `jpg`, `jpeg`, `webp`, `avif`, and `gif`.

The Awards section discovers these public paths through `usePortfolioMedia`; no manually maintained image list belongs here. Every record uses the same compact envelope-only overlay over a softly blurred portfolio. There is no extra section beneath highlighted hackathon listings, no large event-title panel, no browser-tab/full-screen image viewer, and no original-file action.

Opening an envelope lifts all its cards into a slightly rotated stack and settles them on the closed envelope. Click the stack to send the front photo to the back; each successive photo comes forward, and the order loops continuously. Previous/next buttons also work. Use the separate **Zoom photo** button or **Z** shortcut for a modest enlargement of the current real photo, with space around it; empty slots cannot zoom. Clicking outside a zoomed photo or pressing Escape first resets it without closing the envelope. A second outside click/Escape closes the overlay; the close button closes it immediately. The stack grows with your files: three photos make three cards, six make six, and more remain supported. At least three slots are kept; missing slots say **PHOTO NOT ADDED YET** rather than showing fake photos. Photos preserve portrait/landscape proportions with `object-fit: contain`; original files are unchanged. Reduced-motion users retain the same layout, looping order, and modest zoom without animations.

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
