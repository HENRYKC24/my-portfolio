// DateObserver's pages moved from henrykc24.github.io/my-portfolio/dateobserver/
// (now henrykc.com/dateobserver/) to dateobserver.app. Every old page
// becomes a page that sends the visitor straight to the same page there,
// keeping what follows the address (?from=…, and the #… a shared reminder
// or list carries), and tells search engines where the page now lives.
//
//   node scripts/forward-old-pages.js
//
// Only pages (index.html) are replaced. The files the app itself fetches
// stay, because phones on versions before 1.6 still ask here: names/*.json
// (language packs, also written here by translate-observances.js),
// updates.json (post news here too until those versions are gone) and
// calendars/*.ics (people's subscribed calendars; calendars.js writes both).
/* eslint-env node */
const fs = require('fs');
const path = require('path');

const OLD = path.join(__dirname, '..', 'dateobserver');
const NEW = 'https://dateobserver.app/';
// Built for the new site only; not needed here.
const DROP = [
  path.join('days', 'calendar.js'),
  path.join('days', 'calendar.css'),
  path.join('days', 'sitemap.xml'),
];

const stub = to => `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>DateObserver has moved to dateobserver.app</title>
    <link rel="canonical" href="${to}" />
    <meta name="robots" content="noindex" />
    <script>
      location.replace('${to}' + location.search + location.hash);
    </script>
    <meta http-equiv="refresh" content="0; url=${to}" />
  </head>
  <body>
    <p>DateObserver has moved to <a href="${to}">${to.replace('https://', '')}</a>.</p>
  </body>
</html>
`;

let pages = 0;
const walk = dir => {
  for (const e of fs.readdirSync(dir, {withFileTypes: true})) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      walk(full);
    } else if (e.name === 'index.html') {
      const rel = path.relative(OLD, dir).split(path.sep).join('/');
      fs.writeFileSync(full, stub(NEW + (rel ? `${rel}/` : '')));
      pages++;
    }
  }
};
walk(OLD);
for (const f of DROP) {
  fs.rmSync(path.join(OLD, f), {force: true});
}
console.log(`forward-old-pages: ${pages} pages now forward to ${NEW}`);
