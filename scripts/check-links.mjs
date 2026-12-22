// Verifies that every same-site link in the built site points to a file that
// was actually generated, and that #fragments exist in the target page.
// Usage: node scripts/check-links.mjs [distDir] [base]
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const ORIGIN = 'https://iberi22.github.io';

function htmlFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(path);
    return entry.name.endsWith('.html') ? [path] : [];
  });
}

const decode = (value) =>
  value.replace(/&amp;|&#38;|&#x26;/gi, '&').replace(/&quot;|&#34;/g, '"').replace(/&#39;/g, "'");

export function checkLinks(distDir, base = '/') {
  const dist = resolve(distDir);
  const prefix = `/${base.replace(/^\/+|\/+$/g, '')}/`.replace('//', '/');
  const files = htmlFiles(dist);
  const html = new Map(files.map((file) => [file, readFileSync(file, 'utf8')]));
  const broken = [];
  let checked = 0;

  for (const [file, source] of html) {
    const page = relative(dist, file).split(sep).join('/');
    const pageUrl = new URL(prefix + page.replace(/(^|\/)index\.html$/, '$1'), ORIGIN);
    const markup = source.replace(/<!--[\s\S]*?-->/g, '').replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, '$1');

    for (const [, , raw] of markup.matchAll(/<[a-z][^>]*?\s(?:href|src)=(["'])(.*?)\1/gi)) {
      const link = decode(raw.trim());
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
      // A full URL to another GitHub Pages project is an external link.
      if (!insideBase && /^https?:/i.test(link)) continue;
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
      if (url.hash.length > 1 && html.has(target)) {
        const id = decodeURIComponent(url.hash.slice(1));
        const ids = [...html.get(target).matchAll(/\sid=(["'])(.*?)\1/gi)].map((match) => decode(match[2]));
        if (!ids.includes(id)) report(`missing anchor #${id}`);
      }
    }
  }
  return { pages: files.length, checked, broken };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { pages, checked, broken } = checkLinks(process.argv[2] ?? 'dist', process.argv[3] ?? '/');
  for (const { page, link, reason } of broken) console.error(`BROKEN ${page}: ${link} (${reason})`);
  console.log(`${checked} internal links checked in ${pages} pages, ${broken.length} broken`);
  // A run that checked nothing proves nothing.
  if (checked === 0 || broken.length > 0) process.exit(1);
}
