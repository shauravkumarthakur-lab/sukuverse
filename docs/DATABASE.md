# What is stored, and where

SQLite, in `data/`. Changes to the structure are applied in order at start-up (`MIGRATIONS` in `server/db.mjs`).

| Table | Holds |
|---|---|
| `users` | the two accounts: salted scrypt hash of the password, hash of the recovery code. A third account is impossible by constraint |
| `sessions` | hashed sign-in tokens with expiry |
| `docs` | shared, mergeable state: home, painting, cinema, quests, garden table; and each person's own: avatar, unicorn, wand, settings |
| `items` | things someone made: letters, memories, reasons, questions, recipes, photos, messages, gifts. `private=1` or a future `reveal` hides an item from the other person **on the server** |
| `media` | who owns each uploaded file. Files sit in `data/media` and open only with a signed, expiring link and a session |
| `ledger` | Suku Coins, which are pretend |

On free hosting, `server/keep.mjs` keeps a copy of this database, its key and the media files in a private Supabase bucket.

Settings has export (everything you can see, as a file) and erase (your account and what you made).
