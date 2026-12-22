# Tests

Run them: `npm test` (server, seconds) and `npm run test:browser` (needs Playwright, a few minutes). All data is synthetic and thrown away.

| Suite | Result | Covers |
|---|---|---|
| Server | 15 of 15 | sign-in, limits, privacy, ownership, coins, games, media, export, erase |
| Free hosting, kept world | 5 of 5 | disk wiped, sudden stop, two copies at once, storage trouble, wrong key |
| Two people: meet | 14 of 14 | seeing, walking, chat, consent, hug, refusal, riding, flight, travel |
| Two people: play | 11 of 11 | games, hidden choices, cooking, momos, shop, gift |
| Two people: make | 12 of 12 | painting, home, clothes, reasons, private draft, private photo |
| Two people: away | 11 of 11 | drops, reconnect, offline message, time, weather, reload, absence |
| Two people: love | 6 of 6 | shared spell, the spell for two, film skip |
| First evening, no shortcuts | 6 of 6 | wrong password, sign-in, film, skip, world, owl |
| Every screen, computer | 88 of 88 | opens, fits, no errors |
| Every screen, phone size | 88 of 88 | opens, fits, finger-sized buttons |

## How to read this
- In the two-person and screen tests **drawing was paused** (no graphics card here), so they prove behaviour, not looks. Looks were checked separately from still pictures.
- Two people means two browsers on one machine, not two cities.

## Not tested
Real frame rate · real phones · Safari, Firefox · how the music and sounds actually sound (nobody has listened) · YouTube playback · voice notes end to end · long sessions · rides from start to finish · eight of nine recipes, and the later steps of the ninth · hosting and the Dockerfile.
