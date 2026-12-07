# Semualah

*Everything at home, all in one app.* Semualah is the home screen for the family's -lah apps.

| Folder | App | Notes |
|---|---|---|
| `/` | **Semualah** hub | Monthly spending, due-soon reminders, recent activity, app tiles |
| `/poketlah/` | **Poketlah** | Lives here now (moved from `ashruff88/poketlah`, which only redirects). `?tab=fuel` opens Fuel & toll |
| `/poketlah/?tab=fuel` | **Pandulah** | Opens Poketlah straight on the Fuel & toll tab |
| `/jagalah/` | **Jagalah** | Lives here now (moved from `ashruff88/jagalah`) |
| `/bonuslah/` | **Bonuslah** | New: bonus amount → plan items → spends |

## Apps

| Folder | App | What it does |
|---|---|---|
| `/bayarlah/` | **Bayarlah** | Monthly bills checklist, due-date reminders, paid history |
| `/simpanlah/` | **Simpanlah** | Documents and warranties with expiry reminders and photos (photos stay on the phone) |
| `/dapurlah/` | **Dapurlah** | Shopping list, weekly menu, grocery trips |
| `/anaklah/` | **Anaklah** | Vaccines (Malaysia NIP), growth, milestones, clinic visits, kid spending |
| `/rancanglah/` | **Rancanglah** | Family goals with steps, savings and target dates |
| `/cukailah/` | **Cukailah** | LHDN reliefs (YA 2026 limits) with receipts, suggestions from Anaklah and Rancanglah, zakat calculator (LZS nisab) and zakat paid. Private: backed up to Drive, never shared |
| `/review/` | **Kilas Tahun** | Year in review across all apps with a family-meeting agenda; share to WhatsApp or print. Shown on the home screen from November to March |

The five new apps share `shared/kit.css` and `shared/kit.js`.

### Sending expenses to Poketlah

Bayarlah, Dapurlah, Anaklah and Rancanglah can post an expense to Poketlah. They add it to
`localStorage["semualah-inbox"]`; Poketlah imports the inbox when it opens (see "Semualah inbox"
in `poketlah/index.html`) and saves it through its own save, so Google sync picks it up.
Each entry carries an id (`sxid` on the Poketlah transaction), so undoing a payment removes it again.

## How the apps share data

Each app keeps its own data in the browser (`bud1` for Poketlah, `hml-data-v1` for Jagalah,
`bonuslah-v1` for Bonuslah). The hub only **reads** them; it never writes into another app's data,
so each app's own backup and Google sync keep working as before.

On GitHub Pages every repo under `ashruff88.github.io` is the same origin, so Semualah also sees
data already saved by the standalone Poketlah and Jagalah on the same phone and browser.

## Backup & sync

Semualah › Settings › Backup & sync:

- **Back up to Google Drive** keeps Semualah, Bayarlah, Bonuslah, Jagalah, Simpanlah, Dapurlah,
  Anaklah and Rancanglah (photos included) in the hidden app-data folder of your own Google Drive
  (`semualah-backup.json` plus one `p-<id>` file per photo). Poketlah keeps its own Google sync.
- It uses the same Google OAuth Client ID as Poketlah (saved in the browser as `gcid`). The client's
  Authorized JavaScript origin must be `https://ashruff88.github.io`.
- Sync runs when you connect, whenever you come back to the Semualah home screen, and on "Back up now".
  Each app is merged on its own: the copy changed most recently wins.
- **Back up everything (file)** downloads one JSON file with every app, Poketlah and photos included;
  **Restore from file** puts it all back on a new phone.

## Family sharing (Firebase)

Shared with the family: Dapurlah, Bayarlah, Anaklah, Jagalah, Simpanlah, Rancanglah.
Private on each phone: Poketlah, Bonuslah (and photos).

One-time setup (about 10 minutes, free Spark plan):

1. Go to https://console.firebase.google.com › **Add project** (e.g. `semualah`). Google Analytics is not needed.
2. **Build › Authentication › Get started › Sign-in method › Google › Enable**.
   Then **Settings › Authorized domains › Add domain** › `ashruff88.github.io`.
3. **Build › Firestore Database › Create database** (production mode, region `asia-southeast1`).
   Open the **Rules** tab, paste the contents of `firestore.rules` from this repo, **Publish**.
4. **Project settings (gear) › Your apps › Web (</>)** › register an app › copy the `firebaseConfig` block.
5. Either paste it into `shared/firebase-config.js` (`window.SEMUA_FB = { ... };`) and push, so both phones
   have it automatically, or paste it in Semualah › Settings › Family sharing on each phone.
6. On your phone: Settings › Family sharing › **Sign in with Google** › **Create family** › add your wife's Gmail.
7. On her phone: open Semualah › Settings › Family sharing › **Sign in with Google** with that Gmail. Done.

How it works: each shared app keeps working from the phone's storage. `shared/share.js` copies it to
`households/{id}/apps/{app}` in Firestore, listens for the other phone's changes and merges them record by
record (`shared/merge.js`), so ticking and adding items at the same time on two phones keeps both changes.

## Deploy

1. Push these files to `main`.
2. Settings → Pages → Deploy from branch → `main` / root.
3. Open `https://ashruff88.github.io/kitalah/` on Android Chrome → menu → **Install app**.

## Poketlah and Jagalah

Both apps now live only in this repo; edit `poketlah/` and `jagalah/` here.
The old repos keep a redirect page so old links and installed apps still open the right place.
Data is not affected: everything is on `ashruff88.github.io`, so all apps share the same storage.

Cukailah limits are LHDN's YA 2026 reliefs; update `RELIEFS` in `cukailah/index.html` each year.
The zakat nisab default (`NISAB_DEF`) is LZS July–December 2026 and can be changed in the app.

Version: Semualah 1.9 · 071226

## Language (Bahasa Melayu / English)

- Semualah and Bonuslah have built-in translations.
- Poketlah and Jagalah load `lang.js`, which translates their screens on the fly.
  Words live in `tools/lang/dict.tsv` (English ⇥ Bahasa Melayu); run
  `python3 tools/lang/build.py` from the repo root after editing to rebuild `lang.js`.
- The choice is shared through `localStorage["semualah-v1"].lang`.
