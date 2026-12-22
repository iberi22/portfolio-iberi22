// Verifies that every same-site link in the built site points to a file that
// was actually generated, and that #fragments exist in the target page.
// Usage: node scripts/check-links.mjs [distDir]
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { JSDOM } from 'jsdom';

const ORIGIN = 'https://iberi22.github.io';

function htmlFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(path);
    return entry.name.endsWith('.html') ? [path] : [];
  });
}

export function checkLinks(distDir, base = '/') {
  const dist = resolve(distDir);
  const prefix = `/${base.replace(/^\/+|\/+$/g, '')}/`.replace('//', '/');
  const files = htmlFiles(dist);
  const documents = new Map(files.map((file) => [file, new JSDOM(readFileSync(file)).window.document]));
  const broken = [];
  let checked = 0;

  for (const [file, document] of documents) {
    const page = relative(dist, file).split(sep).join('/');
    const pageUrl = new URL(prefix + page.replace(/(^|\/)index\.html$/, '$1'), ORIGIN);
    for (const element of document.querySelectorAll('[href], [src]')) {
      const link = (element.getAttribute('href') ?? element.getAttribute('src')).trim();
      const report = (reason) => broken.push({ page, link, reason });
      let url;
      try {
        url = new URL(link, pageUrl);
      } catch {
        report('invalid URL');
        continue;
      }
      if (url.origin !== ORIGIN) continue;
      const insideBase = url.pathname === prefix.slice(0, -1) || url.pathname.startsWith(prefix);
      // A full URL to another GitHub Pages project is an external link. A local
      // build served from / cannot tell those apart from its own, so it skips both.
      if (/^https?:/i.test(link) && (!insideBase || prefix === '/')) continue;
      checked++;

      if (!insideBase) {
        report(`outside the site base ${prefix}`);
        continue;
      }
      let target;
      try {
        target = join(dist, decodeURIComponent(url.pathname.slice(prefix.length)));
      } catch {
        report('invalid URL encoding');
        continue;
      }
      if (existsSync(target) && statSync(target).isDirectory()) target = join(target, 'index.html');
      if (!existsSync(target)) {
        report('target does not exist');
        continue;
      }
      if (url.hash.length > 1 && documents.has(target)) {
        const id = decodeURIComponent(url.hash.slice(1));
        if (!documents.get(target).getElementById(id)) report(`missing anchor #${id}`);
      }
    }
  }
  return { pages: files.length, checked, broken };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  // Same base as the build: it depends on the environment (see astro.config.mjs).
  const { default: config } = await import('../astro.config.mjs');
  const { pages, checked, broken } = checkLinks(process.argv[2] ?? 'dist', config.base);
  for (const { page, link, reason } of broken) console.error(`BROKEN ${page}: ${link} (${reason})`);
  console.log(`${checked} internal links checked in ${pages} pages, ${broken.length} broken`);
  // A run that checked nothing proves nothing.
  if (checked === 0 || broken.length > 0) process.exit(1);
}
