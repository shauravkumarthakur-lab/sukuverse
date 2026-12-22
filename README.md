# SUKUVERSE — Our Little Universe

*Two people. A thousand little adventures. One forever.*

A private 3D world with exactly two accounts: Sukriti and Saurav.

## Open it (about five minutes, once)

1. Install **Node.js 22 or newer** from https://nodejs.org (the big green button).
2. Unzip this folder. Open a terminal **inside it** (Mac: right-click the folder, *New Terminal at Folder*. Windows: type `cmd` in the folder's address bar).
3. Run these, one at a time:

```bash
npm install
```
```bash
npm run build
```
```bash
npm run setup
```

`setup` asks for a password for each of you and prints two **recovery codes**. Write those down. They are shown once.

4. Start it, now and every time after:

```bash
npm start
```

Open **http://localhost:4123** in Chrome, Edge or Safari. Keep the terminal open while you play.

## Both of you

- **Same Wi-Fi:** the second person opens `http://<this computer's IP address>:4123`. Voice notes and installing as an app need https, so those two only work on the computer itself, or once hosted.
- **Different cities, free:** run `npm run share` instead of `npm start`. It gives you a temporary https address to send. See [docs/SHARE_FROM_YOUR_COMPUTER.md](docs/SHARE_FROM_YOUR_COMPUTER.md).
- **Different cities, free and online:** see [docs/FREE_HOSTING.md](docs/FREE_HOSTING.md). It sleeps when nobody visits.
- **Different cities, always awake:** host it for about $7.25 a month. See [docs/RENDER_STEPS.md](docs/RENDER_STEPS.md).

## Keys

Walk `W A S D` · run `Shift` · look: drag · touch things `E` · jump or rise `Space` · come down `Q` · heart `H` · call your unicorn `F` · leave `X`. On a phone: a thumb stick and buttons.

If it feels slow: Settings → Picture and sound → a lighter choice. It also lowers its own resolution when it needs to.

## Look after it

Everything you two make lives in the `data` folder. Copy that folder to back it up. Never upload it anywhere public. Forgot a password: use the recovery code on the sign-in page, or run `npm run setup sukriti`.

## More

[What works and what doesn't](docs/FEATURE_CHECKLIST.md) · [Adding your own memories](docs/CONTENT_GUIDE.md) · [Tests](docs/TEST_REPORT.md) · [Next steps](docs/NEXT_STEPS.md)

- [Pictures](docs/screenshots)
