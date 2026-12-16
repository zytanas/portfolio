# Project imagery

Each project in `src/data/projects.js` names its screenshot in `image.file`,
with a comment beside it where the shot should be swapped:

```js
image: {
  file: 'synerpark.webp', // a file in this folder
  width: 2880,
  height: 1800,
  alt: 'What the shot actually shows',
},
```

`components/ProjectShot.vue` resolves the file from this folder. There is
nothing else to import or register. A missing file leaves the project's tinted
accent panel in its place.

To swap a screenshot, drop the new file here, then update `file`, `width`,
`height` and `alt` on the project. `alt` describes what is in the image, not
what the project is.

## Sizing

Export at **1440×900** (16:10). The Work section and the case study crop to
that ratio. `.webp` is preferred; `.png`, `.jpg` and `.avif` also resolve. Run
`npm run optimize-images` after adding files.

Screenshots are cropped from the top (`object-position: top center`), which
suits a full-page screenshot. Two overrides on `image`:

- `focus: 'center'` crops from the middle, for a shot composed around its
  centre (Marlboro.ph's row of phones).
- `fit: 'contain'` shows the image whole and centred on the project's accent
  colours instead of cropping it, for a logo rather than a screenshot
  (Clowder, for now).

## Shots worth replacing

| Project         | Now                        | Better                                                   |
| --------------- | -------------------------- | -------------------------------------------------------- |
| VibeTeams       | Marketing landing page     | A room: the agent rail and a "Consulting 2 agents" state |
| SynerPark       | Desktop marketing homepage | The 3-step QR payment flow on a phone                    |
| Clowder         | App logo                   | App screens from the Figma prototype                     |
| My Shopping Box | Sign-up hero               | The product grid and cards                               |
| Eeny Meeny Eats | 4146×2360, 570 KB          | The same shot re-exported at 1440×900                    |
