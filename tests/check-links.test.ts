// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { checkLinks } from '../scripts/check-links.mjs';

const BASE = '/portfolio-iberi22';
let dist: string;

function page(path: string, body: string) {
  const file = join(dist, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, body);
}

const reasons = () => checkLinks(dist, BASE).broken.map((item) => item.reason);

beforeEach(() => {
  dist = mkdtempSync(join(tmpdir(), 'check-links-'));
  page('index.html', '<section id="about"></section>');
  page('blog/post/index.html', '<h1 id="intro">Post</h1>');
});

afterEach(() => rmSync(dist, { recursive: true, force: true }));

describe('check-links', () => {
  it('accepts valid internal links and ignores other sites', () => {
    page(
      'blog/index.html',
      `<a href="${BASE}/blog/post/#intro">a</a><a href="post/">b</a><a href="${BASE}/#about">c</a>
       <a href="https://example.com/x">d</a><a href="https://iberi22.github.io/other-project/">e</a>
       <a href="mailto:a@example.com">f</a>`,
    );
    expect(checkLinks(dist, BASE)).toEqual({ pages: 3, checked: 3, broken: [] });
  });

  it('accepts sibling-relative links with either base and rejects a hardcoded base locally', () => {
    page('blog/other/index.html', '<a href="../post/">a</a><a href="https://iberi22.github.io/other-project/">b</a>');
    expect(checkLinks(dist, BASE)).toMatchObject({ checked: 1, broken: [] });
    expect(checkLinks(dist, '/')).toMatchObject({ checked: 1, broken: [] });
    page('blog/other/index.html', `<a href="${BASE}/blog/post/">a</a>`);
    expect(checkLinks(dist, '/').broken).toHaveLength(1);
  });

  it('rejects links that omit the site base', () => {
    page('blog/index.html', '<a href="/blog/post/">a</a>');
    expect(reasons()).toEqual([`outside the site base ${BASE}/`]);
  });

  it('rejects links to pages that were not built', () => {
    page('blog/index.html', `<a href="${BASE}/blog/missing/">a</a>`);
    expect(reasons()).toEqual(['target does not exist']);
  });

  it('ignores links in comments and scripts and decodes entities', () => {
    page(
      'blog/index.html',
      `<!-- <a href="/gone/">a</a> --><script>const a = '<a href="/gone/">a</a>';</script >
       <a href="${BASE}/blog/post/?a=1&amp;b=2#intro">b</a>`,
    );
    expect(checkLinks(dist, BASE)).toEqual({ pages: 3, checked: 1, broken: [] });
  });

  it('rejects anchors that only exist on another page', () => {
    page('blog/index.html', '<a href="#about">a</a>');
    expect(reasons()).toEqual(['missing anchor #about']);
  });
});
