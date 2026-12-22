# Putting Sukuverse on Render

**This is the paid version: about $7.25 a month plus tax.** For the free one, see [FREE_HOSTING.md](FREE_HOSTING.md). You do the account, card and passwords. Nobody else needs to see them.

1. Go to **render.com** and sign up with **GitHub**. Stay on the free Hobby workspace: you pay only for this one service.
2. Allow Render to see **only** the private `sukuverse` repository.
3. **New → Blueprint**, then choose the repository. Set **Blueprint path** to `render-paid.yaml`. Render fills in the settings.
4. It asks for `SUKU_PASS_SUKRITI` and `SUKU_PASS_SAURAV`. Type a different password for each, **10 characters or more**.
5. Check it says Singapore, the $7 size and a 1 GB disk. Then approve. This is where payment starts.
6. When it is live, open **Logs**. Copy the two **recovery codes** somewhere safe. They appear once, and logs vanish after 7 days.
7. Open **Environment** and delete the two password lines. The passwords are already stored safely, scrambled.
8. Open the address Render gives you. Sign in as yourself, write a letter, press **Restart service**, and check the letter is still there.
9. Give Sukriti the address and the password you chose. It can be changed in Settings → Account.

**If it does not start**, copy the last lines of the log, leave out any recovery codes, and send them.

**Later changes** go online only when you press **Manual Deploy**. The world is away for a few seconds, then comes back by itself.

**Forgotten password:** use the recovery code, or open **Shell** on Render and run `npm run setup sukriti`.

**To stop paying:** download your copies first (Settings → Account), then delete the service. That deletes its disk too.
