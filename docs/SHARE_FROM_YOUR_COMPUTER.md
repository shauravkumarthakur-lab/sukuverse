# Sharing from your own computer, free

Your computer runs the world. Cloudflare, a well-known internet company, lends a temporary secure address. No account, no card.

In the Sukuverse folder, once:

```bash
npm install
```

Then every evening you want to play:

```bash
npm run share
```

The first time, it builds the world, asks for a password for each of you, shows two **recovery codes** (write them down) and fetches a 40 MB helper. Then it prints an address ending in `trycloudflare.com`. **Both of you open that address.** Send the password separately.

- Keep the window open and the computer awake. On Windows: Settings → System → Power → Sleep: Never, while you play.
- **The address is new every time.** Send the new one each evening.
- To finish, press `Ctrl + C`. Everything is saved in the `data` folder.
- Anyone with the address sees only the sign-in page. Traffic passes through Cloudflare.
- Cloudflare offers this for trying things out, with no promise that it always works.

**Windows firewall asks something?** You can choose Cancel: nothing outside needs to reach your computer directly.

**Moving to Render later:** the two are separate worlds. Ask for help moving the `data` folder before you start a new one there.
