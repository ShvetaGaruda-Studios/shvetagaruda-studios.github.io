// Pages for a game with "template": "general" in its JSON: one for players aged 13 and over, not made for
// children, with no ads and no purchases. build.mjs passes in its helpers. It writes four pages:
// privacy (the same 14 sections as the other games), terms, support and delete-data.

const PAGES = [
  ["privacy", "Privacy Policy"],
  ["terms", "Terms and Conditions"],
  ["support", "Support"],
  ["delete-data", "Delete your game data"],
];

export function generalPages(g, { studio, LINKS, esc, a, ul, longDate }) {
  const name = esc(g.name), old = esc(g.formerName), age = g.minAge;
  const mail = a("mailto:" + studio.email, studio.email);
  const gPrivacy = a(LINKS.googlePrivacy, "Google Privacy Policy");
  const stored = ul(g.stored.map(esc));

  // ---------- page frame ----------
  const frame = (dir, title, description, body) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name} ${esc(title)} · ${esc(studio.name)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(studio.site)}${g.slug}/${dir}/">
<link rel="stylesheet" href="../../assets/base.css">
<link rel="stylesheet" href="../../assets/themes/${g.slug}.css">
</head>
<body class="${g.slug}">
<main>
<header class="brand"><p class="wordmark">${name}</p></header>
<nav class="pages" aria-label="${name} pages">${PAGES.map(([d, t]) => d === dir ? `<b>${esc(t)}</b>` : a(`../${d}/`, t)).join("")}</nav>
<h1>${esc(title)}</h1>
<p class="updated">Effective ${longDate(g.updated)} · ${name} for ${esc(g.platform)}</p>
${body}
<footer>
${a("../../", `${studio.name} home`)} ${PAGES.map(([d, t]) => a(`../${d}/`, t)).join(" ")}
</footer>
</main>
</body>
</html>
`;
  const part = ([id, t, h], i) => `<section class="part" id="${id}">
<h2><span class="num">${i + 1}</span>${esc(t)}</h2>${h.replace(/\n    /g, "\n")}
</section>`;
  const numbered = S => `<nav class="toc" aria-label="Contents"><b>Contents</b>
<ol>${S.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join("")}</ol>
</nav>
${S.map(part).join("\n")}`;
  const contact = `
    <p>${esc(studio.name)}<br>${esc(studio.owner)}<br>Email: ${mail}</p>`;

  // ---------- privacy policy ----------
  const glance = [
    ["Data we collect", "None by us, unless you email us"],
    ["Data the app sends", "Nothing over the network"],
    ["Ads", "None"],
    ["In-app purchases", "None"],
    ["Permissions", "None that need your approval"],
    ["Account", "None needed"],
  ];
  const privacy = [
    ["who", "Who we are", `
    <p>${name} is published on Google Play by <strong>${esc(studio.name)}</strong>, run by ${esc(studio.owner)} ("we", "us"). This policy covers the ${name} app for ${esc(g.platform)} (package <code>${esc(g.packageId)}</code>), including its earlier versions named ${old}, and this web page.</p>
    <p>Questions about privacy go to ${mail}.</p>`],
    ["device", "Information kept on your device", `
    <p>The game saves the following in ${esc(g.saveLocation)} on your device:</p>
    ${stored}
    <p>We do not receive any of it. There is no account, no sign-in and no server of ours. Leaderboard rivals are computer players, and your name and scores are not uploaded to the leaderboard or anywhere else by us.</p>
    <p>If your phone's Google backup is on, it may include this game data.</p>`],
    ["collect", "Information we collect", `
    <p>The app itself sends nothing over the network, to us or to anyone else. It includes no advertising, analytics or crash-reporting SDK.</p>
    <p><strong>If you write to us.</strong> "Write to us" opens your own email app and adds your random player ID to the message; you can delete it before sending. We then receive your email address, your message and anything you attach, and use them only to answer you and fix the problem.</p>
    <p>Google Play may give us combined install and crash statistics. Google handles them under the ${gPrivacy}.</p>`],
    ["ads", "Advertising and purchases", `
    <p>${name} contains no ads and no in-app purchases, and uses no advertising ID. The earlier versions, named ${old}, had no ads or purchases either.</p>
    <p>If a later version adds ads or purchases, we update this policy and the Data safety section on Google Play before releasing it.</p>`],
    ["permissions", "Permissions and internet access", `
    <p>The app asks for no permission that needs your approval. It does not ask for the camera, microphone, contacts, location, photos or files. Vibration is used for the game's touch feedback.</p>
    <p>The app itself sends nothing over the network. Web pages you open from it load in your browser.</p>`],
    ["sharing", "Third parties and sharing", `
    <p>We do not sell or share personal information. The app includes no advertising, analytics or crash-reporting SDK.</p>
    <p>The app is distributed by Google Play, which handles downloads and updates under the ${gPrivacy}.</p>`],
    ["gate", "Links that leave the app", `
    <p>The app can open these outside the game: this website's pages in your browser, your email app when you choose "Write to us", and Google Play when you choose "Rate us".</p>`],
    ["children", "Children's privacy", `
    <p>${name} is for a general audience aged ${age} and over. It is not directed at children, and we do not knowingly collect personal information from children under ${age}.</p>
    <p>If you believe a child has sent us personal information, for example by email, contact us and we will delete it.</p>`],
    ["security", "How information is kept secure", `
    <p>Game data stays in the app's private storage, which Android keeps separate from other apps. We run no servers that store anything about players.</p>`],
    ["retention", "Keeping and deleting information", `
    ${ul([
      `Game data stays on your device until you clear the app's storage or uninstall the app. See ${a("../delete-data/", "how to delete your game data")}.`,
      "A copy in your phone's Google backup belongs to your Google account, where you can manage or delete it.",
      "If you email us, we keep the conversation only as long as we need it to answer you, then delete it.",
    ])}`],
    ["rights", "Your rights", `
    <p>Depending on where you live (for example the EU, the UK, India, Brazil or US states such as California), you may have the right to ask what personal information is held about you, and to have it corrected or deleted. The only information we hold is what you email us. Information that Google Play holds is covered by the ${gPrivacy}. Email us with any request; we answer within 30 days.</p>`],
    ["website", "About this website", `
    <p>This page is part of the ${esc(studio.name)} website, hosted on GitHub Pages. Our pages use no cookies, analytics, scripts or third-party content. Like any web host, GitHub records visitors' IP addresses in its server logs for security; see the ${a(LINKS.github, "GitHub Privacy Statement")}.</p>`],
    ["changes", "Changes to this policy", `
    <p>If we change what the app does with information, we update this policy and the Data safety section on Google Play before releasing that version, and change the effective date at the top. Changes to this page are kept in its ${a(`${studio.repo}/commits/main/${g.slug}/privacy/index.html`, "public history")}.</p>`],
    ["contact", "Contact us", contact],
  ];

  // ---------- terms ----------
  const terms = [
    ["agreement", "Agreement", `
    <p>These terms are an agreement between you and ${esc(studio.name)}, run by ${esc(studio.owner)} ("we", "us"), about the ${name} app, including its earlier versions named ${old}. By playing you agree to them. If you do not agree, please do not use the app.</p>
    <p>${name} is for players aged ${age} and over. If you are under the age of majority where you live, a parent or guardian should read and agree to these terms for you.</p>`],
    ["licence", "Your licence to play", `
    <p>We give you a personal, non-exclusive, non-transferable licence to use the app on devices you own or control, for your own non-commercial entertainment.</p>`],
    ["use", "Fair use", `
    <p>You agree not to:</p>
    ${ul(["copy, sell, rent or redistribute the app or its levels, art or sounds", "reverse-engineer or try to extract its source code, except where the law allows it", "remove copyright or other notices", "use the app in any unlawful way"])}`],
    ["items", "Coins and game items", `
    <p>Coins are earned by playing and cannot be bought. Coins, hints, power-ups, skins, trophies and other game items are part of the game only. They have no money value and cannot be sold, exchanged or cashed out. They are saved on your device, so clearing the app's storage or uninstalling can remove them, and we cannot restore them.</p>`],
    ["purchases", "Ads and purchases", `
    <p>The app contains no ads and no in-app purchases.</p>`],
    ["leaderboard", "Leaderboard", `
    <p>Leaderboard rivals are computer players. Ranks are for fun only and win no prize.</p>`],
    ["ownership", "Ownership", `
    <p>The app, including its levels, design, graphics, text, sounds and code, belongs to us or our licensors and is protected by law. These terms give you only the licence in section 2.</p>`],
    ["stores", "Google Play and other services", `
    <p>Google Play's terms also apply to your download.</p>`],
    ["privacy", "Privacy", `
    <p>Our ${a("../privacy/", "privacy policy")} explains how information is handled.</p>`],
    ["updates", "Updates and availability", `
    <p>We may update the app, add, change or remove levels and features, or stop offering it.</p>`],
    ["warranty", "No warranty", `
    <p>The app is provided "as is" and "as available", without warranties, to the extent the law allows. We do not promise that it will be free of errors or always available.</p>`],
    ["liability", "Limitation of liability", `
    <p>To the extent the law allows, we are not liable for indirect or consequential loss, or for loss of game progress or game items. Our total liability for any claim is limited to the amount you paid for the app. Nothing here limits liability that cannot be limited by law.</p>`],
    ["ending", "Ending these terms", `
    <p>You can stop using the app and delete it at any time. Your licence ends if you break these terms.</p>`],
    ["law", "Governing law and your rights", `
    <p>These terms are governed by the laws of ${esc(g.governingLaw)}. Nothing in them takes away consumer rights that cannot be waived, including those you have under the law where you live.</p>`],
    ["changes", "Changes to these terms", `
    <p>If we change these terms, we change the effective date at the top. Continuing to play after a change means you accept the new terms.</p>`],
    ["contact", "Contact us", contact],
  ];

  // ---------- support ----------
  const qa = [
    ["Is this the same game as " + old + "?", `Yes. ${name} is the new name of ${old}.`],
    ["Do I need an account?", "No. There is no account or sign-in."],
    ["Where is my progress saved?", "In the app's private storage on your phone. We have no copy and cannot restore it."],
    ["I changed phone or reinstalled and my progress is gone.", "If your phone's Google backup was on, restoring from it may bring your progress back. We cannot recover it for you."],
    ["Are there ads or in-app purchases?", "No. The game has neither."],
    ["Are the leaderboard rivals real people?", "No. They are computer players."],
    ["Can I buy coins, or are they worth money?", "No. Coins are earned by playing, cannot be bought and have no money value."],
    ["How do I delete my data?", `See ${a("../delete-data/", "Delete your game data")}.`],
  ];
  const support = `<p class="lead">A question, a problem or an idea? Write to us.</p>
<section class="part" id="contact">
<h2>Contact</h2>
<p>Email ${mail}. In the game, Settings → "Write to us" opens your email app and adds your random player ID, which helps with a problem and which you can delete before sending.</p>
</section>
<section class="part" id="questions">
<h2>Common questions</h2>
${qa.map(([q, ans]) => `<h3>${q}</h3>\n<p>${ans}</p>`).join("\n")}
</section>`;

  // ---------- delete data ----------
  const del = `<p class="lead">${name} (formerly ${old}), by ${esc(studio.name)}, has no accounts and we keep no game data on any server. You delete it on your own phone.</p>
<section class="part" id="what">
<h2>What gets deleted</h2>
${stored}
<p>We cannot bring deleted data back. A copy may remain in your Google backup, as explained below.</p>
</section>
<section class="part" id="how">
<h2>How to delete it</h2>
<h3>Clear the app's storage (keeps the app)</h3>
<ol><li>Open your phone's Settings.</li><li>Tap Apps and choose ${name}.</li><li>Tap Storage, then Clear storage or Clear data, and confirm.</li></ol>
<h3>Or uninstall the app</h3>
<p>Press and hold the ${name} icon, tap Uninstall and confirm. On some phones these steps are named a little differently.</p>
</section>
<section class="part" id="elsewhere">
<h2>Copies held elsewhere</h2>
${ul([
  "<strong>Google backup:</strong> if it was on, it may hold a copy of the game data, which could come back when you reinstall. Manage or delete the backup in your Google account.",
  `<strong>Emails to us:</strong> write to ${mail} with the subject "${name} data deletion request", from the address you used. We delete them and confirm within 30 days.`,
])}
</section>`;

  return {
    privacy: frame("privacy", "Privacy Policy", `How ${g.name} handles information.`,
      `<p class="lead">${name} is an ${esc(g.kind)} for ${esc(g.audience)}, made by ${esc(studio.name)}. It was previously named ${old}. This policy explains, in plain language, what the app does with information.</p>
<ul class="glance" aria-label="At a glance">
${glance.map(([k, v]) => `  <li class="yes"><b>${esc(k)}</b>${esc(v)}</li>`).join("\n")}
</ul>
${numbered(privacy)}`),
    terms: frame("terms", "Terms and Conditions", `The terms for playing ${g.name}.`, numbered(terms)),
    support: frame("support", "Support", `Help and contact for ${g.name}.`, support),
    "delete-data": frame("delete-data", "Delete your game data", `How to delete ${g.name} game data.`, del),
  };
}
