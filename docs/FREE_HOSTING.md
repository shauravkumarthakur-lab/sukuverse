# Hosting for free

Two free services share the work. **Render** runs the world. **Supabase** keeps the letters, photos and choices in a private store, because Render's free plan wipes its own files.

## Steps

1. In **Supabase**, open the `sukuverse` project → **Project Settings → API Keys**. Copy the **secret key** (starts with `sb_secret_`). Treat it like a password: it opens everything kept there.
2. Go to **render.com** and sign up with **GitHub**. Do not add a card: without one it cannot charge you.
3. **New → Blueprint** → choose the `sukuverse` repository.
4. Fill in four boxes: `SUKU_KEEP_URL` (the project address), `SUKU_KEEP_KEY` (the secret key), and a password of 10 or more characters for each of you.
5. Check it says **Free**, then approve. The first build takes a few minutes.
6. In **Logs**, copy the two **recovery codes**. They appear once.
7. In **Environment**, delete the two password lines.
8. Open the address, sign in, write a letter. Wait ten seconds, press **Restart service**, and check that the letter is still there.

## What free means

- **It sleeps** after 15 quiet minutes. The next visit takes about a minute to wake it.
- **Supabase pauses** a project after about a week without use. Nothing is lost: open the project in Supabase and press **Resume**. It can be resumed for up to a year.
- Room for **1 GB**, and at most 48 MB for one photo or video.
- It is a small, slow computer. The 3D drawing happens on your own devices, so that is not affected.
- Changes are saved every 8 seconds. A sudden stop can lose those last seconds. Seven daily copies are kept in the `days` folder.

`docs/RENDER_STEPS.md` describes the paid version, which never sleeps.
