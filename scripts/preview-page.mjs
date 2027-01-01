// Packs the built site into one HTML file, so that it can be opened from a single private link.
// Each page becomes a <section>, and links between pages become #links.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';

const root = '.preview/site';
const types = { '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.woff2': 'font/woff2' };
const data = (path) => `data:${types[extname(path)]};base64,${readFileSync(join(root, decodeURI(path))).toString('base64')}`;
const files = readdirSync(root, { recursive: true }).filter((f) => f.endsWith('index.html')).sort();
const pageId = (path) => path.replace(/^\/|\/$/g, '').replace(/[^a-z0-9]+/gi, '-') || 'home';
const pages = files.map((f) => ({ path: '/' + f.replace(/index\.html$/, ''), html: readFileSync(join(root, f), 'utf8') }));
const known = new Map(pages.map((p) => [p.path, pageId(p.path)]));
const pick = (html, re) => html.match(re)?.[0] ?? '';

const fix = (html) =>
  html
    .replace(/ (srcset|sizes)="[^"]*"/g, '')
    .replace(/src="(\/[^"]+)"/g, (_, p) => `src="${data(p)}"`)
    .replace(/href="(\/[^"]*)"/g, (_, p) => (known.has(p) ? `href="#${known.get(p)}"` : 'href="#home"'));

const home = pages.find((p) => p.path === '/').html;
let css = [...home.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => readFileSync(join(root, m[1]), 'utf8')).join('\n');
css += [...home.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
css = css
  .replace(/@font-face\s*{[^}]*}/g, (f) => (/latin-ext|cyrillic|greek|vietnamese/.test(f) ? '' : f))
  .replace(/,\s*url\([^)]+\.woff\)\s*format\(["']?woff["']?\)/g, '')
  .replace(/url\(["']?(\/[^)"']+)["']?\)/g, (_, p) => `url(${data(p)})`);

const sections = pages.map((p) => {
  const title = pick(p.html, /<title>[^<]*/).slice(7);
  const main = p.html.match(/<main[^>]*>([\s\S]*)<\/main>/)[1];
  return `<section data-page="${known.get(p.path)}" data-title="${title.replace(/"/g, '&quot;')}"${p.path === '/' ? '' : ' hidden'}>${fix(main)}</section>`;
});
const title = pick(home, /<title>[^<]*/).slice(7);

writeFileSync('.preview/index.html', `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>${title} preview</title>
<meta name="claude:search" content="A working preview of a blog about the science in TV shows and films. Visitors read posts and browse them by show or topic. It looks like a science magazine, in black, white and blue with serif headlines.">
<meta name="viewport" content="width=device-width, initial-scale=1"><style>${css}
[hidden]{display:none!important}</style></head><body>
${fix(pick(home, /<header class="top"[\s\S]*?<\/header>/)).replace(' aria-current="page"', '')}
<main id="main">${sections.join('\n')}</main>
${fix(pick(home, /<footer[\s\S]*<\/footer>/)).replace(/<p><a[^>]*>RSS feed<\/a><\/p>/, '')}
<script>{
const pages = [...document.querySelectorAll('[data-page]')];
const show = () => {
  const id = decodeURIComponent(location.hash.slice(1)) || 'home';
  const inner = document.getElementById(id);
  const page = pages.find((p) => p.dataset.page === id) || inner?.closest('[data-page]') || pages.find((p) => p.dataset.page === 'home');
  for (const p of pages) p.hidden = p !== page;
  for (const a of document.querySelectorAll('.top nav a')) a.getAttribute('href') === '#' + page.dataset.page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  document.title = page.dataset.title;
  inner && page.contains(inner) ? inner.scrollIntoView() : scrollTo(0, 0);
};
addEventListener('hashchange', show);
show();
}</script></body></html>
`);
console.log(`Packed ${pages.length} pages into .preview/index.html`);
