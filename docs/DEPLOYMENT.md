# Putting it online

**Status: not deployed. This needs Saurav's approval, and it will probably cost a few dollars a month.**

It is one always-running program with a folder of private files. So it needs a host with (1) a server that stays on, (2) a **persistent disk**, (3) https. A small virtual server, or a container host with a volume, fits. **Vercel, Netlify and GitHub Pages do not**: they cannot keep a live connection and a disk.

With the included `Dockerfile`:

1. Create the service from this folder, in a **private** repository or by direct upload.
2. Attach a disk (1 GB is plenty) at `/data`.
3. Set `SUKU_HTTPS=1`, `SUKU_TRUST_PROXY=1`, and for the first start only `SUKU_PASS_SUKRITI` and `SUKU_PASS_SAURAV`.
4. Start it. Copy the two recovery codes from the log, then delete the two password variables.
5. Check: `/api/health` answers, both can sign in, and a letter survives a restart.

Run **one** copy only. Two copies would be two different worlds.

The `Dockerfile` has been written but not built or run: this workspace had no container engine running.

Before going public: use long passwords, back up `/data`, and remember that whoever controls the host can read that disk. Content is private to two accounts, but it is not end-to-end encrypted.
