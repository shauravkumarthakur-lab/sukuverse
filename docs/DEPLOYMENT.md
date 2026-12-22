# Putting it online

**Status: prepared for Render, not deployed. Saurav starts it and pays for it.**

It is one always-running program with a folder of private files. So it needs a host with (1) a server that stays on, (2) a **persistent disk**, (3) https. A small virtual server, or a container host with a volume, fits. **Vercel, Netlify and GitHub Pages do not**: they cannot keep a live connection and a disk.

**Chosen: Render. Follow [RENDER_STEPS.md](RENDER_STEPS.md).** The rest of this page is for other hosts.

With the included `Dockerfile`:

1. Create the service from this folder, in a **private** repository or by direct upload.
2. Attach a disk (1 GB is plenty) at `/data`.
3. Set `SUKU_HTTPS=1`, `SUKU_TRUST_PROXY=1`, and for the first start only `SUKU_PASS_SUKRITI` and `SUKU_PASS_SAURAV`.
4. Start it. Copy the two recovery codes from the log, then delete the two password variables.
5. Check: `/api/health` answers, both can sign in, and a letter survives a restart.

Run **one** copy only. Two copies would be two different worlds.

The `Dockerfile` has been written but not built or run: this workspace had no container engine running.

Before going public: use long passwords, back up `/data`, and remember that whoever controls the host can read that disk. Content is private to two accounts, but it is not end-to-end encrypted.

## Options compared (22 December 2026, before tax)

Measured need: about 64 MB of memory with two people connected, so the smallest size of any host is enough.

| | Monthly | Nearest server | Backups |
|---|---|---|---|
| **Render** Starter + 1 GB disk (recommended) | $7.25 | Singapore | automatic, daily, kept 7 days |
| Railway Hobby | $5 | not confirmed | can be scheduled; not confirmed for this plan |
| Fly.io 512 MB + 1 GB | about $4–5 | Mumbai price not confirmed | not checked |
| DigitalOcean 1 GB + weekly backup | $7.20 | Bangalore | weekly; you maintain the server yourself |
| Cloudflare quick tunnel from your own computer | $0 | your computer | none; address changes, computer must stay on |

On Railway also set `RAILWAY_RUN_UID=0`, or the program cannot write to its disk. Check the same thing on any host at the first start.
