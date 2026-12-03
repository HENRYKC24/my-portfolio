// One header and one footer for every page of the site, so any page can be
// reached from any other.
//
//   node scripts/site-chrome.js
//
// Two headers: the portfolio's (home page, case study) and DateObserver's
// (the app's pages); each has a button to the other. One footer everywhere,
// listing every page. Run it after editing a page's header or footer here;
// the DateObserver repo's day-pages.js and build-privacy-page.py run it
// after they write their pages. The bank-transfer page (dateobserver/support/)
// gets the header and footer, but nothing links to it.
/* eslint-env node */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SKIP = [
  'node_modules',
  path.join('dateobserver', 'days', 'today'), // sends the visitor on at once
];

const TOGGLE = `<button class="theme-toggle" type="button" aria-label="Switch light or dark theme">
            <svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
            <svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
          </button>`;
const MENU = `<button class="menu-button" type="button" aria-label="Menu" aria-expanded="false">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path class="b1" d="M3 6h18" /><path class="b2" d="M3 12h18" /><path class="b3" d="M3 18h18" /></svg>
        </button>`;

// Where the page is: `r` leads to the site's root, `app` to dateobserver/,
// `home`/`appHome` are '' on that home page itself (its own #sections).
const placeOf = file => {
  const rel = path.relative(ROOT, file).split(path.sep).join('/');
  const depth = rel.split('/').length - 1;
  const r = '../'.repeat(depth) || './';
  const inApp = rel.startsWith('dateobserver/');
  const app = inApp ? '../'.repeat(depth - 1) || './' : `${r}dateobserver/`;
  const folder = rel.split('/').slice(-2, -1)[0] || 'home';
  let current = null;
  if (rel.startsWith('dateobserver/days/')) current = 'days';
  else if (rel.startsWith('dateobserver/calendars/')) current = 'calendars';
  else if (rel.startsWith('dateobserver/privacy/')) current = 'privacy';
  else if (rel.startsWith('work/')) current = 'work';
  return {
    rel,
    r,
    app,
    inApp,
    current,
    from: folder === 'dateobserver' ? 'home' : folder,
    home: rel === 'index.html' ? '' : r,
    appHome: rel === 'dateobserver/index.html' ? '' : app,
  };
};

const link = (href, label, key, p) =>
  `<a href="${href}"${key && key === p.current ? ' aria-current="page"' : ''}>${label}</a>`;

const appHeader = p => `<header class="topbar many">
      <div class="wrap">
        <a class="brand" href="${p.app}">
          <img src="${p.r}assets/dateobserver/logo.png" alt="" width="32" height="32" />
          DateObserver
        </a>
        <nav class="nav" aria-label="Main">
          ${[
            link(`${p.appHome}#features`, 'Features', 'features', p),
            link(`${p.app}days/`, 'Every day', 'days', p),
            link(`${p.app}calendars/`, 'Calendars', 'calendars', p),
            link(`${p.appHome}#guide`, 'User guide', 'guide', p),
            link(`${p.appHome}#supporting`, 'Supporting', 'supporting', p),
            link(`${p.app}privacy/`, 'Privacy', 'privacy', p),
          ].join('\n          ')}
          <a class="cta" href="${p.app}get/?from=${p.from}">Get the app</a>
          ${TOGGLE}
        </nav>
        <a class="app-cta kc" href="${p.r}" aria-label="KC, the developer">
          <img src="${p.r}assets/images/henry-kc.webp" alt="" width="22" height="22" />
          KC
        </a>
        ${MENU}
      </div>
    </header>`;

const portfolioHeader = p => `<header class="topbar">
      <div class="wrap wide">
        <a class="brand" href="${p.r}">
          <img src="${p.r}assets/images/henry-kc.webp" alt="" width="30" height="30" />
          KC
        </a>
        <nav class="nav" aria-label="Main">
          ${[
            link(`${p.home}#about`, 'About', 'about', p),
            link(`${p.home}#experience`, 'Experience', 'experience', p),
            link(`${p.home}#work`, 'Work', 'work', p),
            link(`${p.home}#writing`, 'Teaching', 'writing', p),
            link(`${p.home}#contact`, 'Contact', 'contact', p),
          ].join('\n          ')}
          ${TOGGLE}
        </nav>
        <a class="app-cta" href="${p.app}">
          <img src="${p.r}assets/dateobserver/logo.png" alt="" width="22" height="22" />
          DateObserver
        </a>
        ${MENU}
      </div>
    </header>`;

const footer = p => `<footer class="site-footer">
      <div class="wrap">
        <div class="footer-groups">
          <nav aria-label="DateObserver">
            <h2>DateObserver</h2>
            <a href="${p.app}">About the app</a>
            <a href="${p.app}days/today/">What day is today?</a>
            <a href="${p.app}days/">Every day of the year</a>
            <a href="${p.app}calendars/">Calendars to subscribe to</a>
            <a href="${p.appHome}#guide">User guide</a>
            <a href="${p.appHome}#supporting">Supporting</a>
            <a href="${p.app}privacy/">Privacy policy</a>
            <a href="${p.app}get/?from=${p.from}">Get the app</a>
          </nav>
          <nav aria-label="Henry KC Eze">
            <h2>Henry KC Eze</h2>
            <a href="${p.home}#about">About</a>
            <a href="${p.home}#experience">Experience</a>
            <a href="${p.home}#work">Work</a>
            <a href="${p.r}work/dateobserver/">Case study: DateObserver</a>
            <a href="${p.home}#writing">Teaching</a>
            <a href="${p.home}#contact">Contact</a>
          </nav>
        </div>
        <span>© <span data-year>2026</span> Henry KC Eze</span>
      </div>
    </footer>`;

const pages = dir =>
  fs.readdirSync(dir, {withFileTypes: true}).flatMap(e => {
    const full = path.join(dir, e.name);
    if (SKIP.some(s => path.relative(ROOT, full) === s)) return [];
    if (e.isDirectory()) return e.name.startsWith('.') ? [] : pages(full);
    return e.name === 'index.html' ? [full] : [];
  });

let changed = 0;
const files = pages(ROOT);
for (const file of files) {
  const p = placeOf(file);
  let s = fs.readFileSync(file, 'utf8');
  const before = s;
  const header = p.inApp ? appHeader(p) : portfolioHeader(p);
  if (/<header class="topbar[^"]*">/.test(s)) {
    s = s.replace(/<header class="topbar[^"]*">[\s\S]*?<\/header>/, () => header);
  } else {
    s = s.replace(/<body>\n/, () => `<body>\n    ${header}\n\n`);
  }
  if (s.includes('<footer class="site-footer">')) {
    s = s.replace(/<footer class="site-footer">[\s\S]*?<\/footer>/, () => footer(p));
  } else {
    s = s.replace(/\n {2}<\/body>/, () => `\n\n    ${footer(p)}\n  </body>`);
  }
  // The menu button and the theme switch need the site's script.
  if (!s.includes('js/site.js')) {
    s = s.replace(
      /\n {2}<\/head>/,
      () => `\n    <script defer src="${p.r}js/site.js"></script>\n  </head>`,
    );
  }
  if (s !== before) {
    fs.writeFileSync(file, s);
    changed++;
  }
}
console.log(`site-chrome: ${changed} of ${files.length} pages updated`);

// One sitemap for the whole site (for Google Search Console). Not listed:
// pages only reached from the app or a shared link (r/, l/, get/), the bank
// page (support/), and days/today/ (it sends the visitor on at once).
const SITE = 'https://henrykc24.github.io/my-portfolio/';
const HIDDEN = ['dateobserver/r/', 'dateobserver/l/', 'dateobserver/get/', 'dateobserver/support/'];
const urls = files
  .map(f => path.relative(ROOT, f).split(path.sep).join('/').replace(/index\.html$/, ''))
  .filter(u => !HIDDEN.some(h => u.startsWith(h)))
  .sort((a, b) => a.split('/').length - b.split('/').length || a.localeCompare(b, 'en', {numeric: true}));
fs.writeFileSync(
  path.join(ROOT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}
</urlset>
`,
);
console.log(`site-chrome: sitemap.xml lists ${urls.length} pages`);
