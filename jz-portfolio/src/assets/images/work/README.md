# Project imagery

Drop a file here named after a project's `slug` in `src/data/projects.js`:

```
src/assets/images/work/<slug>.webp
```

`ProjectThumb.vue` picks it up by convention — there is nothing to import or
register. A project with no file here renders a typographic fallback tile, so
the work grid stays composed while artwork is outstanding.

Current slugs:

| Slug | Project |
| --- | --- |
| `coreproc-website` | CoreProc, Inc. Website |
| `halden` | Halden Mobile Detailing |
| `vibeteams` | VibeTeams |
| `eme` | Eeny Meeny Eats |
| `synerpark` | SynerPark |
| `clowder` | Clowder |
| `my-shopping-box` | My Shopping Box |
| `prestige-paper-products` | Prestige Paper Products |
| `adrians-portfolio` | Adrian's Portfolio |
| `marlboro` | Marlboro.ph — Sustainability Page |

## Sizing

Export at **1440×900** (16:10). Everything on the page crops to that ratio, and
the largest painted size is the `/selected-work` card on a wide screen at
roughly 350 CSS px — so 1440 covers retina with room to spare.

`.webp` is preferred; `.png`, `.jpg` and `.avif` also resolve. Run
`npm run optimize-images` after adding files.

Images are cropped from the top (`object-position: top center`), which suits a
full-page screenshot — the masthead and hero stay in frame. A shot composed
around its middle (e.g. a row of phones) can set `imageFocus: 'center'` on its
project entry to override that.

## Alt text

Alt text does **not** live here. It is the `imageAlt` field on the project in
`src/data/projects.js`, so it can be written and reviewed before the file
exists. Describe what the shot actually shows, not "screenshot of X".
