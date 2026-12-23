// Builds the website from src/studio.json and src/games/*.json:
//   index.html              the studio home page
//   <slug>/privacy/index.html  one privacy policy per game (same legal structure, the game's own theme)
//   <slug>/{terms,support,delete-data}/  also, for "template": "general" games (src/general.mjs)
//   app-ads.txt             only when studio.admobPublisherId is set
// usage: node src/build.mjs        (Node 22+, no packages). Commit the generated files; GitHub Pages serves them as they are.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { generalPages } from "./general.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const studio = JSON.parse(readFileSync(join(root, "src/studio.json"), "utf8"));
const games = readdirSync(join(root, "src/games")).filter(f => f.endsWith(".json"))
  .map(f => JSON.parse(readFileSync(join(root, "src/games", f), "utf8")))
  .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));

const LINKS = {
  googlePrivacy: "https://policies.google.com/privacy",
  googlePartners: "https://policies.google.com/technologies/partner-sites",
  googleRetention: "https://policies.google.com/technologies/retention",
  families: "https://support.google.com/googleplay/android-developer/answer/9893335",
  github: "https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement",
};

// ---------- helpers ----------
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const a = (href, text) => `<a href="${esc(href)}">${esc(text)}</a>`;
const ul = items => `<ul>${items.map(i => `<li>${i}</li>`).join("")}</ul>`;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
function longDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) throw new Error(`bad date "${iso}" (use YYYY-MM-DD)`);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}
const wordmark = name => `<p class="wordmark" aria-label="${esc(name)}">${[...name].map(c => `<span aria-hidden="true">${esc(c)}</span>`).join("")}</p>`;
const orbit = `<svg aria-hidden="true" width="58" height="40" viewBox="0 0 58 40"><g transform="rotate(-14 29 20)"><ellipse cx="29" cy="20" rx="26" ry="8" fill="none" stroke="#ffd84d" stroke-width="3"/><circle cx="5" cy="22" r="4.5" fill="#ff7eb6"/></g></svg>`;

function check(g) {
  const general = g.template === "general";
  const own = general ? ["formerName", "minAge", "governingLaw"] : ["reset", "outsideLinks"];
  for (const k of ["slug", "name", "platform", "packageId", "kind", "audience", "card", "updated", "stored", "saveLocation", ...own])
    if (g[k] === undefined || g[k] === "") throw new Error(`${g.slug ?? "?"}: missing "${k}"`);
  if (!/^[a-z0-9-]+$/.test(g.slug)) throw new Error(`${g.slug}: slug must be lowercase letters, digits and hyphens`);
  if (!existsSync(join(root, "assets/themes", `${g.slug}.css`))) throw new Error(`${g.slug}: add assets/themes/${g.slug}.css`);
  if (g.mixed && (!g.ads || !(g.mixed.adultAge >= 13))) throw new Error(`${g.slug}: "mixed" needs ads and an adultAge`);
  if (g.ads && !g.ads.network) throw new Error(`${g.slug}: ads.network is required when ads are on`);
}

// ---------- a game for all ages, with an age screen ("mixed" in its JSON) ----------
// The default text is for games made only for children. These sections replace it where it would be wrong.
function mixedSections(g, perms) {
  const net = esc(g.ads.network), age = g.mixed.adultAge;
  return {
    device: ["Information kept on your device", `
    <p>To remember progress, the game saves the following in ${esc(g.saveLocation)}, <strong>only on your device</strong>:</p>
    ${ul(g.stored.map(esc))}
    <p>We never receive any of it.</p>`],
    collect: ["Information we collect", `
    <p>We, the developer, do not collect or receive any personal information. There are no accounts, sign-ins, chat or photos, and the app never asks for a real name, email or location.</p>
    <p>When it is first opened, the app offers a made-up player name, which the player can change, and asks for the player's age. Both can be skipped. The player name stays on the device: it is not sent to us or to the ads service, and other players never see it. Please don't use a real name.</p>
    <p>The age decides only how ads are handled. The number itself is not saved or sent; the device keeps only the group: "child" (under ${age}), "adult" or "skipped". A player who skips the question is treated as a child.</p>
    <p>The ads service inside the app collects technical information to show ads; section 4 explains what.</p>
    <p>Google Play gives developers anonymous, combined statistics, such as install counts and, from devices whose owners agreed to share usage and diagnostics with Google, crash and performance reports. We cannot identify anyone from them. Google handles them under the ${a(LINKS.googlePrivacy, "Google Privacy Policy")}.</p>`],
    ads: ["Advertising", `
    <p>${esc(g.name)} shows ads from <strong>${net}</strong>, a Google service. No ads are loaded before the age question is answered or skipped. For everyone, we ask only for ads rated for general audiences. Full-screen ads appear only between matches. Videos that give a reward play only when the player asks for one.</p>
    <p><strong>Players under ${age}, and players who skipped the age question.</strong> Every ad request is marked as coming from a child. Under Google's rules for such requests, ads are not personalized or used for remarketing, and the Android advertising ID is not sent. Children are never asked for consent to personalized ads.</p>
    <p><strong>Adults.</strong> Google may use the Android advertising ID and similar information to show personalized ads and measure them. In the European Economic Area, the UK and Switzerland, and wherever else the law requires it, the app asks for your choice first, and an "Ad choices" button in Settings lets you change it later. Anywhere, you can reset or delete the advertising ID in your phone's settings, under Google → Ads.</p>
    <p>To deliver ads, measure them and prevent fraud, the Google Mobile Ads SDK automatically collects and shares with Google:</p>
    ${ul(["the device's IP address, which can show an approximate location", "how the app and its ads are used, such as app launches, taps and video views", "diagnostic information, such as crash logs, launch time and energy use", "device identifiers: the advertising ID (adults only) and the app set ID"])}
    <p>Google uses it under its own policies: the ${a(LINKS.googlePrivacy, "Google Privacy Policy")} and ${a(LINKS.googlePartners, "How Google uses information from apps that use its services")}.</p>`],
    permissions: ["Permissions and internet access", `
    <p>The app uses these Android permissions: ${esc(perms.join(", "))}. Vibration is for the feel of the kite line. The others belong to the ads service, which may also keep the phone awake briefly while it works. The game itself works offline.</p>
    <p>It never asks for the camera, microphone, contacts, location, photos or files.</p>`],
    sharing: ["Third parties and sharing", `
    <p>We do not sell personal information, and we receive none that we could share. The third-party code that handles information in the app is Google's: the ${net} ads SDK described in section 4 and Google's consent form.</p>
    <p>The app is distributed by Google Play, which handles downloads and updates under the ${a(LINKS.googlePrivacy, "Google Privacy Policy")}.</p>`],
    gate: ["Links that leave the app", `
    <p>Settings has one link of our own that leaves the app: ${esc(g.outsideLinks)}, which opens in the browser. Ads are links too: tapping one can open a web page or Google Play.</p>`],
    children: ["Children's privacy", `
    <p>${esc(g.name)} is for players of all ages, including children, and follows Google Play's ${a(LINKS.families, "Families policy")}. A neutral age screen, which gives no hint about which answer changes what, puts everyone under ${age} in the child group described in section 4.</p>
    <p>We do not knowingly collect personal information from children under 13 (US COPPA) or under the age of digital consent in their country (for example under the GDPR, UK GDPR or India's Digital Personal Data Protection Act).</p>
    <p>If a child chose the adult group by mistake, clear the app's storage in the phone's settings; the app then asks again. If you believe a child has given us personal information, for example by email, contact us and we will delete it.</p>`],
  };
}

// ---------- one privacy policy ----------
function policy(g) {
  const ads = g.ads, buys = g.purchases;
  const online = Boolean(ads);                       // today only the ads SDK would ever go online
  const perms = [...(g.permissions ?? [])];
  if (ads) for (const p of ["Internet", "Network state"]) if (!perms.includes(p)) perms.push(p);
  const by = `${studio.name} (${studio.owner})`;
  const date = longDate(g.updated);

  const glance = [
    ["Data we collect", "None"],
    ["Data the app shares", ads ? `With ${ads.network}, for ads` : "None"],
    ["Ads", ads ? `Yes, child-safe (${ads.network})` : "None"],
    ["In-app purchases", buys ? "Yes, behind a parental gate" : "None"],
    ["Permissions", perms.length ? perms.join(", ") : "None"],
    ["Internet access", online ? "Only to load ads" : "None"],
  ];

  const S = []; // [id, title, html]
  S.push(["who", "Who we are", `
    <p>${esc(g.name)} is published on Google Play by <strong>${esc(studio.name)}</strong>, run by ${esc(studio.owner)} ("we", "us"). This policy covers the ${esc(g.name)} app for ${esc(g.platform)} (package <code>${esc(g.packageId)}</code>) and this web page.</p>
    <p>Questions about privacy go to ${a("mailto:" + studio.email, studio.email)}, the same address as on the Google Play listing.</p>`]);

  S.push(["device", "Information kept on your device", `
    <p>To remember progress, the game saves the following in ${esc(g.saveLocation)}, <strong>only on your device</strong>:</p>
    ${ul(g.stored.map(esc))}
    <p>None of this identifies your child. We never receive it.</p>`]);

  S.push(["collect", "Information we collect", ads ? `
    <p>We, the developer, do not collect or receive any personal information. There are no accounts, sign-ins, chat or photos, and the app never asks for a name, age, email or location.</p>
    <p>The ads service inside the app collects limited technical information to show ads; section 4 explains exactly what.</p>
    <p>Google Play gives developers anonymous, combined statistics, such as install counts and, from devices whose owners agreed to share usage and diagnostics with Google, crash and performance reports. We cannot identify anyone from them. Google handles them under the ${a(LINKS.googlePrivacy, "Google Privacy Policy")}.</p>` : `
    <p><strong>None.</strong> The app collects no personal information and sends nothing anywhere. There are no accounts, sign-ins, chat, photos, analytics or tracking, and the app never asks for a name, age, email or location.</p>
    <p>Google Play gives developers anonymous, combined statistics, such as install counts and, from devices whose owners agreed to share usage and diagnostics with Google, crash and performance reports. We cannot identify anyone from them. Google handles them under the ${a(LINKS.googlePrivacy, "Google Privacy Policy")}.</p>`]);

  S.push(["ads", "Advertising", ads ? `
    <p>${esc(g.name)} shows ads from <strong>${esc(ads.network)}</strong>, a Google service. Because the game is made for children, every ad request is marked as child-directed, as the US Children's Online Privacy Protection Act (COPPA) and Google Play's ${a(LINKS.families, "Families policy")} require. In the European Economic Area, the UK and Switzerland, requests are also marked as coming from a user under the age of consent. This means:</p>
    ${ul([
      "no personalized or interest-based ads, and no remarketing",
      "ads limited to content suitable for all ages",
      "the app does not use the Android advertising ID",
      "only ad sources certified for Google Play's Families program",
      esc(ads.placements || "ads appear only at natural breaks, such as after a level, never during play, in the grown-ups area or near the parental gate"),
    ])}
    <p>To deliver ads, limit how often they repeat and prevent fraud, the Google Mobile Ads SDK collects limited technical information: the device's IP address (which can show an approximate location), device type and operating system, app information, and how ads are viewed or tapped. Google uses it under its own policies: the ${a(LINKS.googlePrivacy, "Google Privacy Policy")} and ${a(LINKS.googlePartners, "How Google uses information from apps that use its services")}.</p>` : `
    <p>There are <strong>no ads</strong> in ${esc(g.name)}. If that ever changes, we will update this policy and the Data safety section on Google Play before releasing that version.</p>`]);

  S.push(["permissions", "Permissions and internet access", perms.length ? `
    <p>The app asks for these Android permissions: ${esc(perms.join(", "))}. ${online ? "They let the ads service load ads; the game itself works offline." : ""}</p>
    <p>It never asks for the camera, microphone, contacts, location, photos or files.</p>` : `
    <p>The app asks for <strong>no Android permissions</strong> and has no internet access, so it cannot send information anywhere. The game works fully offline.</p>`]);

  S.push(["sharing", "Third parties and sharing", ads ? `
    <p>We do not sell or share personal information. The only third-party code in the app is the ${esc(ads.network)} ads SDK described in section 4.</p>
    <p>The app is distributed by Google Play, which handles downloads and updates under the ${a(LINKS.googlePrivacy, "Google Privacy Policy")}.</p>` : `
    <p>We do not sell, share or transfer any information, because we have none. The app contains no third-party code that collects data: no ads, analytics or tracking SDKs.</p>
    <p>The app is distributed by Google Play, which handles downloads and updates under the ${a(LINKS.googlePrivacy, "Google Privacy Policy")}.</p>`]);

  S.push(["gate", "The grown-ups area and outside links", `
    <p>The grown-ups area sits behind a parental gate that a young child cannot easily pass. The only links that leave the app, to ${esc(g.outsideLinks)}, are inside that area and open in the browser or the Play Store.${buys ? " Purchases are only possible there, too." : ""}</p>`]);

  S.push(["children", "Children's privacy", `
    <p>${esc(g.name)} is made for children and follows Google Play's ${a(LINKS.families, "Families policy")}. We do not knowingly collect personal information from children under 13 (US COPPA) or under the age of digital consent in their country (for example under the GDPR, UK GDPR or India's Digital Personal Data Protection Act). ${ads ? "Ads are child-directed as described in section 4." : "In fact, the app collects no personal information from anyone."}</p>
    <p>If you believe a child has given us personal information, for example by email, contact us and we will delete it.</p>`]);

  S.push(["security", "How information is kept secure", `
    <p>Game data stays in the app's private storage, which Android keeps separate from other apps. ${g.backup ? "If device backup is on, Android and your Google account keep that copy encrypted." : ""} We do not run servers that store anything about players.${ads ? " The ads SDK sends its requests over encrypted connections (HTTPS)." : ""}</p>`]);

  S.push(["retention", "Keeping and deleting information", `
    ${ul([
      "Game data stays on the device until you reset it or uninstall the app. Uninstalling deletes it.",
      esc(g.reset),
      ...(g.backup ? ["If backup is turned on in the phone's settings, Android may include the game data in your device backup. That backup belongs to your Google account; you can delete it there."] : []),
      "We keep no copies of game data, so there is nothing for us to retain or delete.",
      ...(ads ? [`${esc(ads.network)} keeps ad data under Google's ${a(LINKS.googleRetention, "retention policy")}.`] : []),
      "If you email us, we keep the conversation only as long as we need it to answer you, then delete it.",
    ])}`]);

  S.push(["rights", "Your rights", `
    <p>Depending on where you live (for example the EU, the UK, India, Brazil or US states such as California), you may have the right to ask what personal information we hold, and to have it corrected or deleted. We hold no personal information about you or your child${ads ? ", and ad data is held by Google, which you can contact through its privacy policy" : ""}. You are always welcome to email us with any request; we answer within 30 days.</p>`]);

  S.push(["website", "About this website", `
    <p>This page is part of the ${esc(studio.name)} website, hosted on GitHub Pages. Our pages use no cookies, analytics, scripts or third-party content. Like any web host, GitHub records visitors' IP addresses in its server logs for security; see the ${a(LINKS.github, "GitHub Privacy Statement")}.</p>`]);

  S.push(["changes", "Changes to this policy", `
    <p>If we change what the app does with information, we update this policy and the Data safety section on Google Play before releasing that version, and change the effective date at the top. Every earlier version is kept in this ${a(`${studio.repo}/commits/main/${g.slug}/privacy/index.html`, "page's public history")}.</p>`]);

  S.push(["contact", "Contact us", `
    <p>${esc(studio.name)}<br>${esc(studio.owner)}<br>Email: ${a("mailto:" + studio.email, studio.email)}</p>`]);

  if (g.mixed) {
    glance[0][1] = "None by us";
    glance[2][1] = `Yes, rated for general audiences (${ads.network})`;
    const own = mixedSections(g, perms);
    for (const s of S) if (own[s[0]]) [s[1], s[2]] = own[s[0]];
  }

  // general-template games are not made for children, so the children's policies do not link to them
  const others = games.filter(o => o.slug !== g.slug && o.template !== "general");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(g.name)} Privacy Policy · ${esc(studio.name)}</title>
<meta name="description" content="How ${esc(g.name)} handles information.${ads ? "" : " It collects no personal information and has no ads."}">
<link rel="canonical" href="${esc(studio.site)}${g.slug}/privacy/">
<link rel="stylesheet" href="../../assets/base.css">
<link rel="stylesheet" href="../../assets/themes/${g.slug}.css">
</head>
<body class="${g.slug}">
<main>
<header class="brand">${orbit}${wordmark(g.name)}</header>
<h1>Privacy Policy</h1>
<p class="updated">Effective ${date} · ${esc(g.name)} for ${esc(g.platform)}</p>
<p class="lead">${esc(g.name)} is a ${esc(g.kind)} for ${esc(g.audience)}, made by ${esc(studio.name)}. This policy explains, in plain language, what the app does with information.</p>
${ads ? "" : `<p class="promise">${esc(g.name)} collects no personal information. Nothing leaves your device.</p>`}
<ul class="glance" aria-label="At a glance">
${glance.map(([k, v]) => `  <li${v === "None" ? "" : ' class="yes"'}><b>${esc(k)}</b>${esc(v)}</li>`).join("\n")}
</ul>
<nav class="toc" aria-label="Contents"><b>Contents</b>
<ol>${S.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join("")}</ol>
</nav>
${S.map(([id, t, h], i) => `<section class="part" id="${id}">
<h2><span class="num">${i + 1}</span>${esc(t)}</h2>${h.replace(/\n    /g, "\n")}
</section>`).join("\n")}
<footer>
${a("../../", `${studio.name} home`)}${others.map(o => " " + a(`../../${o.slug}/privacy/`, `${o.name} privacy policy`)).join("")}
</footer>
</main>
</body>
</html>
`;
}

// ---------- studio home page ----------
function home() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(studio.name)}</title>
<meta name="description" content="${esc(studio.tagline)} Games, privacy policies and contact.">
<link rel="canonical" href="${esc(studio.site)}">
<link rel="stylesheet" href="assets/base.css">
<link rel="stylesheet" href="assets/themes/studio.css">
</head>
<body class="studio">
<main>
<header class="brand"><h1 class="wordmark">${esc(studio.name)}</h1></header>
<p class="lead">${esc(studio.tagline)}</p>
<div class="games">
${games.map(g => `<article class="game-card ${g.slug}">
  <h2>${esc(g.name)}</h2>
  <p class="status">${g.playUrl ? a(g.playUrl, "Get it on Google Play") : `Coming soon to Google Play`}</p>
  <p>${esc(g.card)}</p>
  <p>${g.template === "general"
    ? [["privacy", "privacy policy"], ["terms", "terms"], ["support", "support"], ["delete-data", "delete data"]].map(([d, t]) => a(`${g.slug}/${d}/`, `${g.name} ${t}`)).join(" · ")
    : a(`${g.slug}/privacy/`, `${g.name} privacy policy`)}</p>
</article>`).join("\n")}
</div>
<section class="part" id="privacy">
<h2>Privacy</h2>
<p>Most of our games are made for children and families, and follow Google Play's ${a(LINKS.families, "Families policy")}. Fletchloom is for players aged 13 and over. Each game has its own privacy policy, linked above, that says exactly what that game does with information.</p>
<p>This website uses no cookies, analytics, scripts or third-party content. It is hosted on GitHub Pages, which records visitors' IP addresses in its server logs for security (${a(LINKS.github, "GitHub Privacy Statement")}).</p>
</section>
<section class="part" id="contact">
<h2>Contact</h2>
<p>${esc(studio.owner)} · ${a("mailto:" + studio.email, studio.email)}</p>
</section>
</main>
</body>
</html>
`;
}

// ---------- write ----------
const out = (rel, text) => { mkdirSync(dirname(join(root, rel)), { recursive: true }); writeFileSync(join(root, rel), text); console.log("wrote", rel); };
games.forEach(check);
for (const g of games) {
  if (g.template !== "general") { out(`${g.slug}/privacy/index.html`, policy(g)); continue; }
  const pages = generalPages(g, { studio, LINKS, esc, a, ul, longDate });
  for (const [dir, html] of Object.entries(pages)) out(`${g.slug}/${dir}/index.html`, html);
}
out("index.html", home());
if (studio.admobPublisherId) {
  if (!/^pub-\d{16}$/.test(studio.admobPublisherId)) throw new Error("admobPublisherId looks like pub-0000000000000000");
  out("app-ads.txt", `google.com, ${studio.admobPublisherId}, DIRECT, f08c47fec0942fa0\n`);
} else if (existsSync(join(root, "app-ads.txt"))) { rmSync(join(root, "app-ads.txt")); console.log("removed app-ads.txt"); }
