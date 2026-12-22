# Assets

Everything visible or audible is made by code in this project, except the fonts and libraries. No purchased, downloaded or proprietary art. No generated images.

| Asset | Source | Licence | Geometry (triangles) | Texture | LOD | Animation | Optimisation |
|---|---|---|---|---|---|---|---|
| Two people, all hair and clothes | `src/model/human.ts` | original | 84,476 with props | 512–1024 px, drawn at start | shared | 46 poses blended on a skeleton | merged per material |
| Unicorns, 6 breeds | `src/model/unicorn.ts` | original | 54,536 for the one measured | drawn | by distance | walk, trot, gallop, graze, sleep, fly | shared shapes |
| 9 flower species, lavender bush, grass | `src/world/flora.ts` | original | 60–1,000 each | vertex colour | near and far shapes | wind, bends around feet | drawn in one call per species, follows the camera |
| Trees (blossom, wisteria, oak, pine, palm) | `src/world/flora.ts` | original | up to about 20,000 | 256 px leaves | 2 steps | wind | instanced in tiles |
| Home | `src/world/build.ts` | original | 76,378 | 512–1024 px | none | doors, curtains, lamps | merged |
| Momo Street | same | original | 247,808 | same | none | lanterns | merged |
| Castle | same | original | 144,128 | same | none | candles, banners | merged |
| Station and train | same | original | 88,712 | same | none | train on rails | merged |
| Sky islands | same | original | 197,060 | same | none | none | merged |
| Garden 59,480 · Baby World 22,340 · Christmas 43,928 · Lagoon 15,612 · Beach 4,272 | same | original | as listed | same | none | varies | merged |
| 36 kinds of furniture | `src/world/furniture.ts` | original | varies | shared | none | some | shared materials |
| Music and sounds | `src/audio.ts` | original, synthesised live | — | — | — | — | no files to download |
| Icons | `src/ui/icons.ts` | original | — | vector | — | — | inline |
| Cormorant, Nunito Sans, La Belle Aurore | Fontsource | SIL Open Font Licence | — | — | — | — | served locally |
| three.js, ws | npm | MIT | — | — | — | — | — |

Place counts were measured at an earlier commit; small props were added since.
