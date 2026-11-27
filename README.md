# shvetagaruda-studios.github.io

The ShvetaGaruda Studios website, served by GitHub Pages at **https://shvetagaruda-studios.github.io/**. Today it holds the games' privacy policies. It is plain HTML and CSS with no scripts, cookies, web fonts or third-party requests, so the site itself tracks no one.

| Page | File | Address |
|---|---|---|
| Home (games + contact) | `index.html` | https://shvetagaruda-studios.github.io/ |
| Orbitots privacy policy | `orbitots/privacy/index.html` | https://shvetagaruda-studios.github.io/orbitots/privacy/ |
| Jarboree privacy policy | `jarboree/privacy/index.html` | https://shvetagaruda-studios.github.io/jarboree/privacy/ |

Pages publishes the `main` branch automatically: commit, push, and the site updates within a minute or two.

## Adding a game
1. Copy an existing `<game>/privacy/index.html` to `<newgame>/privacy/index.html` and rewrite it for what that game actually stores. Add the game to `index.html`.
2. Set the game's `PRIVACY_URL` to `https://shvetagaruda-studios.github.io/<newgame>/privacy/`.
3. Paste the same address into that app's Play Console: **App content → Privacy policy** and the store listing.

## fill-in.ps1
It fills `{{DEVELOPER_NAME}}` and `{{SUPPORT_EMAIL}}` in new pages. With `-SiteUrl`, it also sets `PRIVACY_URL` in Orbitots (`Config.kt`) and Jarboree (`MenuScenes.kt`), using sibling folders named `..\Orbitots` and `..\Jarboree`.
```powershell
.\fill-in.ps1 -DeveloperName "Kakadiya Krishnaaditya Mahendrabhai" -SupportEmail "krishna.aditya.k.dev@gmail.com" -SiteUrl "https://shvetagaruda-studios.github.io/"
```

## Keeping it right
- If a game starts saving, sending or sharing anything new, update its page **and** the Play Data safety form before releasing that version, and change the "Last updated" date.
- `Orbitots/docs/PRIVACY_POLICY.md` and `Jarboree/docs/PRIVACY_POLICY.md` in the game repos hold the same text. Edit them together with these pages.
