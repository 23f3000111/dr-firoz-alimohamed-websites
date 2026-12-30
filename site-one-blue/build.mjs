/* Production build: turns the plain pages in this folder into dist/, which is what Vercel serves.

   node build.mjs

   The pages here stay ordinary HTML that opens straight from the folder. This step
   - gives every page a clean address (/about, not /about.html)
   - makes phone sized WebP copies of the photographs, and writes srcset, width and height
   - adds the canonical address, sharing tags and structured data, and writes sitemap.xml and robots.txt
   - copies only the files the pages use, with a version on each so browsers can cache them for a year
   - stops with an error if a link or file is missing, so a broken page never goes live

   The domain comes from Vercel (the project's production domain). Until a custom domain is
   connected, the canonical address and the sitemap are left out. To force one, set SITE_URL. */
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const OUT = 'dist';
const WIDTHS = [480, 800, 1120];
const host = (process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || 'localhost')
  .replace(/^https?:\/\//, '').replace(/\/+$/, '');
const site = 'https://' + host;
const hasDomain = host !== 'localhost' && !host.endsWith('.vercel.app');

const fail = (msg) => { throw new Error(msg); };
const attr = (s) => s.replace(/&(?!\w+;|#\d+;)/g, '&amp;').replace(/"/g, '&quot;');
const plain = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const json = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const clean = (file) => file === 'index.html' ? '/' : '/' + file.replace(/\.html$/, '');

await rm(OUT, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 });
await mkdir(OUT, { recursive: true });

/* ------------------------------------------------------------------ files */
const versions = new Map();
async function use(file) {           // copies a file once and returns its address with a version
  if (!versions.has(file)) {
    let data = await readFile(file).catch(() => fail(`missing file: ${file}`));
    if (file.endsWith('.css'))       // its fonts carry the same version as the preload in the page
      data = await replaceAsync(data.toString('utf8'), /url\("\.\.\/(assets\/[^"]+)"\)/g, async (all, asset) => `url("${await use(asset)}")`);
    versions.set(file, createHash('sha256').update(data).digest('hex').slice(0, 10));
    await mkdir(path.dirname(path.join(OUT, file)), { recursive: true });
    await writeFile(path.join(OUT, file), data);
  }
  return `/${file}?v=${versions.get(file)}`;
}

const photos = new Map();
function photo(file) {               // WebP copies at several widths, never larger than the original
  if (!photos.has(file)) photos.set(file, (async () => {
    const data = await readFile(file).catch(() => fail(`missing picture: ${file}`));
    const { width, height } = await sharp(data).metadata();
    const v = createHash('sha256').update(data).digest('hex').slice(0, 10);
    const name = path.basename(file, path.extname(file));
    await mkdir(path.join(OUT, 'assets/img'), { recursive: true });
    const widths = [...WIDTHS.filter((w) => w < width * 0.9), width];
    const set = [];
    for (const w of widths) {
      if (w === width && file.endsWith('.webp')) { set.push(`${await use(file)} ${w}w`); continue; } // already WebP: keep it as it is
      const to = `assets/img/${name}-${w}.webp`;
      await sharp(data).resize({ width: w }).webp({ quality: 80, effort: 5 }).toFile(path.join(OUT, to));
      set.push(`/${to}?v=${v} ${w}w`);
    }
    return { width, height, src: set.at(-1).split(' ')[0], srcset: set.join(', ') };
  })());
  return photos.get(file);
}

let logoFile;
function logo() {                    // the header shows it 40 pixels wide and the loading screen 83
  return logoFile ??= (async () => {
    const data = await sharp('assets/img/logo.png').resize({ width: 200 }).webp({ quality: 90 }).toBuffer();
    await mkdir(path.join(OUT, 'assets/img'), { recursive: true });
    await writeFile(path.join(OUT, 'assets/img/logo.webp'), data);
    return `/assets/img/logo.webp?v=${createHash('sha256').update(data).digest('hex').slice(0, 10)}`;
  })();
}

async function replaceAsync(s, re, fn) {
  const jobs = [];
  s.replace(re, (...m) => { jobs.push(fn(...m)); return ''; });
  const done = await Promise.all(jobs);
  return s.replace(re, () => done.shift());
}

/* ------------------------------------------------------- structured data */
const clinic = {
  '@context': 'https://schema.org',
  '@type': 'Physician',
  '@id': site + '/#clinic',
  name: 'Dr. Firoz Alimohamed',
  description: 'Consultant gastroenterologist at The Mombasa Hospital, treating digestive and liver disease.',
  url: site + '/',
  telephone: ['+254719669425', '+254733485209'],
  email: 'gastromombasa@gmail.com',
  medicalSpecialty: 'https://schema.org/Gastroenterologic',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Consultants Clinic, Suite 5, The Mombasa Hospital',
    addressLocality: 'Mombasa',
    addressCountry: 'KE'
  },
  hospitalAffiliation: { '@type': 'Hospital', name: 'The Mombasa Hospital' },
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '17:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '09:00', closes: '12:30' }
  ]
};

function crumbs(html, address) {     // read from the breadcrumb line on the page, once its links are clean
  const line = html.match(/<p class="crumb">([\s\S]*?)<\/p>/);
  if (!line) return '';
  const items = line[1].split(' / ').map((part, i) => {
    const href = part.match(/href="([^"]+)"/);
    return { '@type': 'ListItem', position: i + 1, name: plain(part), item: site + (href ? href[1] : address) };
  });
  return json({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items });
}

/* ------------------------------------------------------------------ pages */
const pages = (await readdir('.')).filter((f) => f.endsWith('.html')).sort();
const share = await use('assets/img/share.jpg');

for (const file of pages) {
  let html = (await readFile(file, 'utf8')).replace(/\r\n/g, '\n').replace(/<!--[\s\S]*?-->\n?/g, '');
  const address = clean(file);
  const title = plain(html.match(/<title>([\s\S]*?)<\/title>/)[1]);
  const listed = file !== '404.html';

  html = await replaceAsync(html, /<img\b[^>]*>/g, async (tag) => {
    const src = tag.match(/ src="([^"]+)"/)[1];
    if (src.endsWith('logo.png')) return tag.replace(src, await logo());
    if (!/\.(jpe?g|webp)$/.test(src)) return tag;
    const p = await photo(src);
    const own = tag.match(/ sizes="([^"]+)"/);  // a page can set its own, for a wide picture in a tall frame
    const lazy = / loading="lazy"/.test(tag);
    // a lazy picture lets the browser use its real width; the rest is the fallback
    const sizes = own ? own[1] : (lazy ? 'auto, ' : '') + '(min-width: 881px) 45vw, 92vw';
    return tag
      .replace(/ (width|height|sizes)="[^"]*"/g, '')
      .replace(` src="${src}"`, ` src="${p.src}" srcset="${p.srcset}" sizes="${sizes}" width="${p.width}" height="${p.height}"`)
      .replace(/>$/, ' decoding="async">');
  });

  html = await replaceAsync(html, /( (?:src|href))="((?:assets|css|js)\/[^"?]+)"/g,
    async (all, name, target) => `${name}="${await use(target)}"`);
  html = html.replace(/ href="([\w-]+\.html)(#[\w-]+)?"/g, (all, target, hash = '') => {
    if (!pages.includes(target)) fail(`${file}: link to a page that does not exist: ${target}`);
    return ` href="${clean(target)}${hash}"`;
  });

  if (listed) {
    const text = html.match(/<meta name="description" content="([^"]+)">/)?.[1] ?? fail(`${file}: no description`);
    const head = [
      hasDomain && `<link rel="canonical" href="${site}${address}">`,
      `<meta property="og:type" content="website">`,
      `<meta property="og:site_name" content="Dr. Firoz Alimohamed">`,
      `<meta property="og:locale" content="en_GB">`,
      `<meta property="og:title" content="${attr(title)}">`,
      `<meta property="og:description" content="${text}">`,
      `<meta property="og:url" content="${site}${address}">`,
      `<meta property="og:image" content="${site}${share}">`,
      `<meta property="og:image:width" content="1200">`,
      `<meta property="og:image:height" content="630">`,
      `<meta property="og:image:alt" content="Dr. Firoz Alimohamed, consultant gastroenterologist, Mombasa">`,
      `<meta name="twitter:card" content="summary_large_image">`,
      ['index.html', 'about.html', 'contact.html'].includes(file) && json(clinic),
      crumbs(html, address)
    ].filter(Boolean).join('\n');
    html = html.replace('</head>', head + '\n</head>');
  }
  await writeFile(path.join(OUT, file), html);
}

/* the files browsers and search engines look for by name */
await cp('favicon.ico', path.join(OUT, 'favicon.ico'));
await writeFile(path.join(OUT, 'robots.txt'), 'User-agent: *\nAllow: /\n' + (hasDomain ? `\nSitemap: ${site}/sitemap.xml\n` : ''));
if (hasDomain) {
  const urls = pages.filter((f) => f !== '404.html').map((f) => `  <url><loc>${site}${clean(f)}</loc></url>`).join('\n');
  await writeFile(path.join(OUT, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
}

/* ------------------------------------------------------------ last checks */
const style = await readFile(path.join(OUT, 'css/style.css'), 'utf8');
const built = new Map();
for (const file of pages) built.set(clean(file), await readFile(path.join(OUT, file), 'utf8'));
for (const [address, html] of built) {
  const targets = [...html.matchAll(/ (?:href|src)="(\/[^"]*)"/g)].map((m) => m[1])
    .concat([...html.matchAll(/ srcset="([^"]+)"/g)].flatMap((m) => m[1].split(', ').map((x) => x.split(' ')[0])));
  for (const t of targets) {
    const [where, hash] = t.split('#');
    const file = where.split('?')[0];
    if (built.has(file)) {
      if (hash && !built.get(file).includes(`id="${hash}"`)) fail(`${address}: nothing on ${file} is called #${hash}`);
    } else await stat(path.join(OUT, file)).catch(() => fail(`${address}: broken address ${t}`));
  }
  for (const [, action] of html.matchAll(/<form[^>]* action="([^"]+)"/g))
    if (action !== 'https://formsubmit.co/gastromombasa@gmail.com') fail(`${address}: a form sends to ${action}`);
  if (!html.includes('Designed and developed by <a href="https://imsuyaglobal.com"')) fail(`${address}: the footer credit is missing`);
  for (const [, font] of html.matchAll(/rel="preload" href="([^"]+)"/g))
    if (!style.includes(`url("${font}")`)) fail(`${address}: preloads a font the stylesheet does not ask for: ${font}`);
  if (html.replaceAll('https://', '').includes('//')) fail(`${address}: a double slash in an address`);
  if (/ (?:href|src)="[^"/#:?]+\.(?:html|css|js|jpg|png|webp)/.test(html)) fail(`${address}: an address was not converted`);
}
console.log(`${pages.length} pages, ${photos.size} photographs, for ${site}${hasDomain ? '' : ' (no custom domain yet: canonical address and sitemap left out)'}`);
