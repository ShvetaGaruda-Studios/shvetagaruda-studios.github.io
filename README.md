# shvetagaruda-studios.github.io

The ShvetaGaruda Studios website, served by GitHub Pages at **https://shvetagaruda-studios.github.io/**. It holds the studio home page and one privacy policy per game.

The site is plain HTML and CSS: no scripts, cookies, web fonts, analytics or third-party requests, so it tracks no one.

| Page | Address |
|---|---|
| Studio home | https://shvetagaruda-studios.github.io/ |
| Orbitots privacy policy | https://shvetagaruda-studios.github.io/orbitots/privacy/ |
| Jarboree privacy policy | https://shvetagaruda-studios.github.io/jarboree/privacy/ |
| Kai Po Che privacy policy | https://shvetagaruda-studios.github.io/kai-po-che/privacy/ |
| Fletchloom privacy policy | https://shvetagaruda-studios.github.io/fletchloom/privacy/ |
| Fletchloom terms | https://shvetagaruda-studios.github.io/fletchloom/terms/ |
| Fletchloom support | https://shvetagaruda-studios.github.io/fletchloom/support/ |
| Fletchloom data deletion | https://shvetagaruda-studios.github.io/fletchloom/delete-data/ |
| AdMob seller file | https://shvetagaruda-studios.github.io/app-ads.txt |

Pages publishes the `main` branch as it is: commit, push, and the site updates within a minute or two.

## How it is built

```
src/studio.json          studio name, owner, contact email, AdMob publisher ID (empty = no ads anywhere)
src/games/<slug>.json    the facts one game's policy states: what it stores, reset, backup, permissions, ads, purchases
src/build.mjs            writes every page from those files (Node 22+, no packages)
src/general.mjs          four pages for a "template": "general" game (13+, not made for children): Fletchloom
assets/base.css          shared layout
assets/themes/<slug>.css one look per game (Orbitots: night sky; Jarboree: farm fair; Kai Po Che: festival dusk); studio.css for the home page
```

The pages are **generated**: never edit `index.html` or `<slug>/privacy/index.html` by hand. Edit the JSON, then:

```powershell
node src/build.mjs
```

Commit the JSON and the regenerated HTML together. A GitHub check (`.github/workflows/check.yml`) rebuilds the site on every push and fails if the committed HTML doesn't match the data.

Every policy has the same 14 numbered sections, in the same order, worded for that game. The legal structure is shared on purpose: it covers everything Google Play asks a privacy policy to say (who the developer is, what is collected and shared, security, retention and deletion, children, contact). Each game's page keeps its own content and its own visual theme.

Fletchloom is not made for children, so it uses `"template": "general"`: its privacy policy has the same 14 sections, plus terms, support and data deletion pages.

## Adding a game
1. Add `src/games/<slug>.json` (copy an existing one, then rewrite every field for what this game really does; `order` sets its place on the home page).
2. Add `assets/themes/<slug>.css`, and a `.game-card.<slug>` colour in `assets/themes/studio.css`.
3. Run `node src/build.mjs`, check the page, then commit and push.
4. In the game, set its privacy URL to `https://shvetagaruda-studios.github.io/<slug>/privacy/`, and link it from the grown-ups area (behind the parental gate).
5. Paste the same address into that app's Play Console: **Policy and programs → App content → Privacy policy**.

This works the same for a game made in Unity, Flutter or React Native: the page describes what the app does, not how it was built.

## When a game adds ads (AdMob)
1. In `src/games/<slug>.json`, set `"ads": { "network": "Google AdMob" }`. The generator then adds the full advertising text (child-directed requests, no personalized ads, no advertising ID, Families-certified sources only), adds the Internet permission, and changes the at-a-glance facts.
2. In `src/studio.json`, set `"admobPublisherId": "pub-…"`. The generator writes `app-ads.txt` at the site root, where AdMob looks for it.
3. Rebuild, commit and push **before** releasing the version with ads, and update the Play Data safety form and the "Contains ads" declaration at the same time.

**A game for all ages with an age screen** also sets `"mixed": { "adultAge": 18 }`. Its policy then describes the age question, child treatment below that age, and personalized ads with consent for adults.

The full checklist for the app side is in the studio-tools repo: `docs/ADMOB.md`.

## Keeping it right
- If a game starts storing, sending or sharing anything new, update its JSON, rebuild, and update the Play Data safety form **before** releasing that version. Change `updated` to the new effective date.
- Every earlier version of every policy stays in this repo's public history, which each page links to.
