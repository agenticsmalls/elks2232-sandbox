import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');

const rawBase = (process.env.BASE_PATH || '').trim();
const base = rawBase === '/' ? '' : rawBase.replace(/\/+$/, '');
const siteUrl = (process.env.SITE_URL || 'https://agenticsmalls.github.io').replace(/\/+$/, '');

if (!base) {
  console.log('BASE_PATH is empty or "/"; skipping sandbox prefixing.');
  process.exit(0);
}

function walkHtml(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, acc);
    else if (entry.name.endsWith('.html')) acc.push(full);
  }
  return acc;
}

const htmlFiles = walkHtml(distDir);
const escapedBase = base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const alreadyPrefixedRe = new RegExp(`^${escapedBase}(?:/|$)`);

for (const file of htmlFiles) {
  let html = fs.readFileSync(file, 'utf8');

  // Rewrite root-relative href="/..." and src="/..." (skipping "//" and already-prefixed paths)
  html = html.replace(/\b(href|src)=["'](\/[^"']*)["']/g, (match, attr, val) => {
    if (val.startsWith('//') || alreadyPrefixedRe.test(val)) return match;
    return `${attr}="${base}${val}"`;
  });

  // Rewrite root-relative srcset="/..."
  html = html.replace(/\bsrcset=["']([^"']+)["']/g, (match, val) => {
    const updated = val
      .split(',')
      .map((part) => {
        const trimmed = part.trim();
        if (trimmed.startsWith('/') && !trimmed.startsWith('//') && !alreadyPrefixedRe.test(trimmed)) {
          return `${base}${trimmed}`;
        }
        return trimmed;
      })
      .join(', ');
    return `srcset="${updated}"`;
  });

  // Update canonical / og:url / og:image / twitter:image pointing to elks2232.org
  const domainRe = new RegExp(`https:\\/\\/elks2232\\.org(?:${escapedBase})?\\/`, 'g');
  html = html.replace(domainRe, `${siteUrl}${base}/`);

  // Inject noindex, nofollow for temporary sandbox preview
  if (!html.includes('name="robots"')) {
    html = html.replace('</head>', '  <meta name="robots" content="noindex, nofollow" />\n</head>');
  }

  fs.writeFileSync(file, html, 'utf8');
}

// Disallow crawling on temporary sandbox preview
fs.writeFileSync(path.join(distDir, 'robots.txt'), 'User-agent: *\nDisallow: /\n', 'utf8');
// Ensure GitHub Pages serves _astro/ assets cleanly
fs.writeFileSync(path.join(distDir, '.nojekyll'), '', 'utf8');

console.log(`Prefixed ${htmlFiles.length} HTML files with base "${base}" and added noindex + .nojekyll.`);
