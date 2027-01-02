import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { isIndexingBlocked, resolveSiteUrl } from './indexing-policy.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../dist');
const NOINDEX_META = '<meta name="robots" content="noindex, nofollow" />';

function listHtml(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return listHtml(full);
    return entry.name.endsWith('.html') ? [full] : [];
  });
}

if (!isIndexingBlocked()) {
  console.log('Indexing policy: search engines may index this build.');
} else {
  let updated = 0;
  for (const file of listHtml(DIST_DIR)) {
    const html = fs.readFileSync(file, 'utf-8');
    const robots = /<meta\s+name=["']robots["'][^>]*>/i;
    let next = robots.test(html)
      ? html.replace(robots, NOINDEX_META)
      : html.replace(/<\/head>/i, `  ${NOINDEX_META}\n  </head>`);
    // Strip canonical and hreflang tags so search engines don't get conflicting signals on noindex pages
    next = next.replace(/\s*<link\s+rel=["']canonical["'][^>]*>/gi, '');
    next = next.replace(/\s*<link\b(?=[^>]*\brel=["']alternate["'])(?=[^>]*\bhreflang=["'][^"']+["'])[^>]*>/gi, '');
    if (next !== html) {
      fs.writeFileSync(file, next);
      updated++;
    }
  }
  const distSitemap = path.join(DIST_DIR, 'sitemap.xml');
  if (fs.existsSync(distSitemap)) {
    fs.unlinkSync(distSitemap);
    console.log(`Indexing policy: removed ${distSitemap}`);
  }
  console.log(
    `Indexing policy: SITE_URL is ${resolveSiteUrl()}, so ${updated} pages were marked noindex, nofollow (canonical/hreflang stripped, sitemap removed).`
  );
}
