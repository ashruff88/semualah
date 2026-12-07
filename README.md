# Semualah

*Everything at home, all in one app.* Semualah is the home screen for the family's -lah apps.

| Folder | App | Notes |
|---|---|---|
| `/` | **Semualah** hub | Monthly spending, due-soon reminders, recent activity, app tiles |
| `/poketlah/` | **Poketlah** | Copy of `ashruff88/poketlah` (commit e32875b) + Semualah button + `?tab=fuel` link |
| `/poketlah/?tab=fuel` | **Pandulah** | Opens Poketlah straight on the Fuel & toll tab |
| `/jagalah/` | **Jagalah** | Copy of `ashruff88/jagalah` (commit 2aa41e8) + Semualah button; icon paths fixed |
| `/bonuslah/` | **Bonuslah** | New: bonus amount → plan items → spends |

## Apps

| Folder | App | What it does |
|---|---|---|
| `/bayarlah/` | **Bayarlah** | Monthly bills checklist, due-date reminders, paid history |
| `/simpanlah/` | **Simpanlah** | Documents and warranties with expiry reminders and photos (photos stay on the phone) |
| `/dapurlah/` | **Dapurlah** | Shopping list, weekly menu, grocery trips |
| `/anaklah/` | **Anaklah** | Vaccines (Malaysia NIP), growth, milestones, clinic visits, kid spending |
| `/rancanglah/` | **Rancanglah** | Family goals with steps, savings and target dates |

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

## Deploy

1. Push these files to `main`.
2. Settings → Pages → Deploy from branch → `main` / root.
3. Open `https://ashruff88.github.io/kitalah/` on Android Chrome → menu → **Install app**.

## Updating Poketlah or Jagalah

The two apps are copies. After changing them in their own repos, copy the new `index.html`
into the matching folder here and re-add the Semualah button script (search for `Semualah:`).

Version: Semualah 1.0 · 071226

## Language (Bahasa Melayu / English)

- Semualah and Bonuslah have built-in translations.
- Poketlah and Jagalah load `lang.js`, which translates their screens on the fly.
  Words live in `tools/lang/dict.tsv` (English ⇥ Bahasa Melayu); run
  `python3 tools/lang/build.py` from the repo root after editing to rebuild `lang.js`.
- The choice is shared through `localStorage["semualah-v1"].lang`.
