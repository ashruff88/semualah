# Sensen

*Your money, all in one app.* Since 3.0 (28 Dec 2026) it keeps only the money apps. 4.0 renamed Rumoka to Kira, and 4.1 to **Sensen** ("sen-sen", every cent counts), uses plain feature names (Expenses, Fuel & Toll, Bills, Bonus, Tax & Zakat, Year in Review; in BM Belanja, Minyak & Tol, Bil, Bonus, Cukai & Zakat, Kilas Tahun) and a store-style teal layout. Old names in strings are swapped at runtime by `KiraName()` in `shared/rojak.js`.

Display names changed on 15 Dec 2026 (Semualah → Sensen, and so on). Folders, storage keys, the Drive
backup file and Firebase IDs keep the old `-lah` names on purpose, so links and saved data keep working.

| Folder | App | What it does |
|---|---|---|
| `/` | **Sensen** home | This month's spending, quick add, coming up (bills, scheduled payments, e-Filing), your money sections, recent activity |
| `/poketlah/` | **Duito** | Budget and spending (moved from `ashruff88/poketlah`, which only redirects). Has its own Google sync |
| `/poketlah/?tab=fuel` | **Jalo** | Duito's Fuel & toll tab |
| `/bayarlah/` | **Bilo** | Monthly bills checklist, due-date reminders, paid history. Shared with family |
| `/bonuslah/` | **Duro** | Bonus amount → plan items → spends |
| `/cukailah/` | **Lepi** | LHDN reliefs (YA 2026 limits) with receipts, children count for child relief, zakat calculator (LZS nisab) and zakat paid. Private |
| `/review/` | **Kilas Tahun** | Money year in review with a family-meeting agenda; share or print |

### Removed in 3.0

Tuki (`/jagalah/`, home jobs), Simpi (documents), Dapo (groceries), Tumbi (kids) and Layo (family goals)
were removed. `/jagalah/` keeps a small page that sends old links and installed apps to Sensen.
On first open after the update, the home screen shows a card that downloads the old apps' data as a file
(`sensen-old-apps-DATE.json`) and then deletes it from the phone, from the Drive backup (including photos)
and from the family copies (see `purge()` in `shared/backup.js` and the wipe step in `shared/share.js`).

### Sending expenses to Duito

Bilo can post a paid bill to Duito. It adds it to `localStorage["semualah-inbox"]`; Duito imports the inbox
when it opens (see "Sensen inbox" in `poketlah/index.html`). Each entry carries an id (`sxid` on the Duito
transaction), so undoing a payment removes it again.

## How the apps share data

Each app keeps its own data in the browser (`bud1` for Duito, `hml-data-v1` for Tuki,
`bonuslah-v1` for Duro). The hub only **reads** them; it never writes into another app's data,
so each app's own backup and Google sync keep working as before.

On GitHub Pages every repo under `ashruff88.github.io` is the same origin, so Sensen also sees
data already saved by the standalone Duito and Tuki on the same phone and browser.

## Backup & sync

Sensen › Settings › Backup & sync:

- **Back up to Google Drive** keeps Sensen, Bilo, Duro, Tuki, Simpi, Dapo,
  Tumbi and Layo (photos included) in the hidden app-data folder of your own Google Drive
  (`semualah-backup.json` plus one `p-<id>` file per photo). Duito keeps its own Google sync.
- It uses the same Google OAuth Client ID as Duito (saved in the browser as `gcid`). The client's
  Authorized JavaScript origin must be `https://ashruff88.github.io`.
- Sync runs when you connect, whenever you come back to the Sensen home screen, and on "Back up now".
  Each app is merged on its own: the copy changed most recently wins.
- **Back up everything (file)** downloads one JSON file with every app, Duito and photos included;
  **Restore from file** puts it all back on a new phone.

## Family sharing (Firebase)

Shared with the family: Dapo, Bilo, Tumbi, Tuki, Simpi, Layo.
Private on each phone: Duito, Duro (and photos).

One-time setup (about 10 minutes, free Spark plan):

1. Go to https://console.firebase.google.com › **Add project** (e.g. `semualah`). Google Analytics is not needed.
2. **Build › Authentication › Get started › Sign-in method › Google › Enable**.
   Then **Settings › Authorized domains › Add domain** › `ashruff88.github.io`.
3. **Build › Firestore Database › Create database** (production mode, region `asia-southeast1`).
   Open the **Rules** tab, paste the contents of `firestore.rules` from this repo, **Publish**.
4. **Project settings (gear) › Your apps › Web (</>)** › register an app › copy the `firebaseConfig` block.
5. Either paste it into `shared/firebase-config.js` (`window.SEMUA_FB = { ... };`) and push, so both phones
   have it automatically, or paste it in Sensen › Settings › Family sharing on each phone.
6. On your phone: Settings › Family sharing › **Sign in with Google** › **Create family** › add your wife's Gmail.
7. On her phone: open Sensen › Settings › Family sharing › **Sign in with Google** with that Gmail. Done.

How it works: each shared app keeps working from the phone's storage. `shared/share.js` copies it to
`households/{id}/apps/{app}` in Firestore, listens for the other phone's changes and merges them record by
record (`shared/merge.js`), so ticking and adding items at the same time on two phones keeps both changes.

## Deploy

1. Push these files to `main`.
2. Settings → Pages → Deploy from branch → `main` / root.
3. Open `https://ashruff88.github.io/kitalah/` on Android Chrome → menu → **Install app**.

## Duito and Tuki

Both apps now live only in this repo; edit `poketlah/` and `jagalah/` here.
The old repos keep a redirect page so old links and installed apps still open the right place.
Data is not affected: everything is on `ashruff88.github.io`, so all apps share the same storage.

Lepi limits are LHDN's YA 2026 reliefs; update `RELIEFS` in `cukailah/index.html` each year.
The zakat nisab default (`NISAB_DEF`) is LZS July–December 2026 and can be changed in the app.

Version: Sensen 2.3 · 151226

## Language (Bahasa Melayu / English)

- Sensen and Duro have built-in translations.
- Duito and Tuki load `lang.js`, which translates their screens on the fly.
  Words live in `tools/lang/dict.tsv` (English ⇥ Bahasa Melayu); run
  `python3 tools/lang/build.py` from the repo root after editing to rebuild `lang.js`.
- The choice is shared through `localStorage["semualah-v1"].lang`.
