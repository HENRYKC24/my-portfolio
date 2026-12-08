// One header and one footer for every page of both sites, so any page can
// be reached from any other:
//
//   henrykc.com       this repo (my-portfolio): the home page, case study
//   dateobserver.app  ../dateobserver-web: the app's pages
//
//   node scripts/site-chrome.js
//
// Two headers: the portfolio's and DateObserver's; each has a button to the
// other site. One footer everywhere, listing every page of both. Links
// inside a site are relative; links to the other site are full addresses.
// Also writes each site's sitemap.xml (for Google Search Console).
//
// Run it after editing a header or footer here; the DateObserver repo's
// day-pages.js and build-privacy-page.py run it after they write pages.
// The bank-transfer page (support/) gets the header and footer, but nothing
// links to it. my-portfolio/dateobserver/ only forwards old addresses to
// dateobserver.app (see scripts/forward-old-pages.js): left alone here.
/* eslint-env node */
const fs = require('fs');
const path = require('path');

const PORTFOLIO_URL = 'https://henrykc.com/';
const APP_URL = 'https://dateobserver.app/';
const SITES = [
  {
    name: 'portfolio',
    root: path.join(__dirname, '..'),
    url: PORTFOLIO_URL,
    skip: ['node_modules', 'dateobserver'],
    hidden: [],
  },
  {
    name: 'app',
    root: path.join(__dirname, '..', '..', 'dateobserver-web'),
    url: APP_URL,
    // today/ and guide/ (the app's User guide) send the visitor on at once.
    skip: ['node_modules', path.join('days', 'today'), path.join('guide', 'index.html')],
    // Reached only from the app or a shared link, or never linked: kept out
    // of the sitemap.
    hidden: ['r/', 'l/', 'get/', 'support/'],
  },
];

const TOGGLE = `<button class="theme-toggle" type="button" aria-label="Switch light or dark theme">
            <svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
            <svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
          </button>`;
const MENU = `<button class="menu-button" type="button" aria-label="Menu" aria-expanded="false">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path class="b1" d="M3 6h18" /><path class="b2" d="M3 12h18" /><path class="b3" d="M3 18h18" /></svg>
        </button>`;

// Where the page is. `r` leads to its own site's root (its images, styles
// and script); `app`/`me` lead to the two sites; `appHome`/`home` are ''
// on that site's home page itself (its own #sections).
const placeOf = (site, file) => {
  const rel = path.relative(site.root, file).split(path.sep).join('/');
  const depth = rel.split('/').length - 1;
  const r = '../'.repeat(depth) || './';
  const inApp = site.name === 'app';
  const folder = rel.split('/').slice(-2, -1)[0] || 'home';
  let current = null;
  if (inApp && rel.startsWith('days/')) current = 'days';
  else if (inApp && rel.startsWith('calendars/')) current = 'calendars';
  else if (inApp && rel.startsWith('holidays/')) current = 'holidays';
  else if (inApp && rel.startsWith('market-day/')) current = 'market';
  else if (inApp && rel.startsWith('privacy/')) current = 'privacy';
  else if (!inApp && rel.startsWith('work/')) current = 'work';
  const isHome = rel === 'index.html';
  return {
    rel,
    r,
    inApp,
    current,
    from: folder,
    app: inApp ? r : APP_URL,
    appHome: inApp ? (isHome ? '' : r) : APP_URL,
    me: inApp ? PORTFOLIO_URL : r,
    home: inApp ? PORTFOLIO_URL : isHome ? '' : r,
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
            link(`${p.app}holidays/`, 'Holidays', 'holidays', p),
            link(`${p.app}market-day/`, 'Market day', 'market', p),
            link(`${p.app}calendars/`, 'Calendars', 'calendars', p),
            link(`${p.appHome}#guide`, 'User guide', 'guide', p),
            link(`${p.appHome}#supporting`, 'Supporting', 'supporting', p),
            link(`${p.app}privacy/`, 'Privacy', 'privacy', p),
          ].join('\n          ')}
          <a class="cta" href="${p.app}get/?from=${p.from}">Get the app</a>
          ${TOGGLE}
        </nav>
        <a class="app-cta kc" href="${p.me}" aria-label="KC, the developer">
          <img src="${p.r}assets/images/henry-kc.webp" alt="" width="22" height="22" />
          KC
        </a>
        ${MENU}
      </div>
    </header>`;

const portfolioHeader = p => `<header class="topbar">
      <div class="wrap wide">
        <a class="brand" href="${p.me}">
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
            <a href="${p.app}holidays/">Public holidays in every country</a>
            <a href="${p.app}market-day/">What market day were you born on?</a>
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
            <a href="${p.me}work/dateobserver/">Case study: DateObserver</a>
            <a href="${p.home}#writing">Teaching</a>
            <a href="${p.home}#contact">Contact</a>
          </nav>
        </div>
        <span>© <span data-year>2026</span> Henry KC Eze</span>
      </div>
    </footer>`;

const pagesOf = site => {
  const walk = dir =>
    fs.readdirSync(dir, {withFileTypes: true}).flatMap(e => {
      const full = path.join(dir, e.name);
      if (site.skip.some(s => path.relative(site.root, full) === s)) return [];
      if (e.isDirectory()) return e.name.startsWith('.') ? [] : walk(full);
      return e.name === 'index.html' ? [full] : [];
    });
  return walk(site.root);
};

for (const site of SITES) {
  if (!fs.existsSync(site.root)) {
    console.log(`site-chrome: ${site.root} not found, skipped`);
    continue;
  }
  let changed = 0;
  const files = pagesOf(site);
  for (const file of files) {
    const p = placeOf(site, file);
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

  const urls = files
    .map(f => path.relative(site.root, f).split(path.sep).join('/').replace(/index\.html$/, ''))
    .filter(u => !site.hidden.some(h => u.startsWith(h)))
    .sort((a, b) => a.split('/').length - b.split('/').length || a.localeCompare(b, 'en', {numeric: true}));
  fs.writeFileSync(
    path.join(site.root, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${site.url}${u}</loc></url>`).join('\n')}
</urlset>
`,
  );
  console.log(
    `site-chrome: ${site.url} ${changed} of ${files.length} pages updated, sitemap lists ${urls.length}`,
  );
}
