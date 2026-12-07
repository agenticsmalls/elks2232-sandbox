import fs from 'node:fs';
import path from 'node:path';

const requiredFiles = [
  'dist/robots.txt',
  'dist/llms.txt',
  'dist/sitemap-index.xml',
  'dist/og-card.png',
  'dist/favicon.svg',
  'dist/images/lodge-brand.svg',
  'dist/images/lodge-brand-white.svg',
];
for (const f of requiredFiles) {
  if (!fs.existsSync(f)) throw new Error(`Missing required file: ${f}`);
}

function walkHtml(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, acc);
    else if (entry.name.endsWith('.html')) acc.push(full);
  }
  return acc;
}

const htmlFiles = walkHtml('dist');
const titles = new Set();
let errors = 0;

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const h1Count = (html.match(/<h1\b/g) || []).length;
  if (h1Count !== 1) { console.error(file, 'h1 count =', h1Count); errors++; }

  const titleMatch = html.match(/<title>([^<]+)<\/title>/);
  if (!titleMatch || !titleMatch[1].trim()) { console.error(file, 'missing title'); errors++; }
  else {
    if (titles.has(titleMatch[1])) { console.error(file, 'duplicate title:', titleMatch[1]); errors++; }
    titles.add(titleMatch[1]);
  }

  const isPrintSheet = file.includes('flyer-') || file.includes('dues-voucher');
  if (!isPrintSheet) {
    const descMatch = html.match(/<meta name="description" content="([^"]+)"/);
    if (!descMatch || !descMatch[1].trim()) { console.error(file, 'missing meta description'); errors++; }
    if (!html.includes('<link rel="canonical"')) { console.error(file, 'missing canonical'); errors++; }
    if (!html.includes('og:image')) { console.error(file, 'missing og:image'); errors++; }

    const ldMatches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    if (ldMatches.length === 0) { console.error(file, 'missing JSON-LD'); errors++; }
    for (const m of ldMatches) {
      try { JSON.parse(m[1]); } catch (e) { console.error(file, 'invalid JSON-LD:', e.message); errors++; }
    }
  }

  const imgTags = [...html.matchAll(/<img\b[^>]*>/g)];
  for (const [tag] of imgTags) {
    if (tag.includes('fetchpriority="high"') && tag.includes('loading="lazy"')) {
      console.error(file, 'fetchpriority=high with loading=lazy:', tag);
      errors++;
    }
    if (!tag.includes('alt=') || !tag.includes('width=') || !tag.includes('height=')) {
      console.error(file, 'img missing alt/width/height:', tag);
      errors++;
    }
  }
}

function walkExt(dir, ext, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkExt(full, ext, acc);
    else if (entry.name.endsWith(ext)) acc.push(full);
  }
  return acc;
}

const svgFiles = walkExt('dist', '.svg');
for (const svgFile of svgFiles) {
  const svg = fs.readFileSync(svgFile, 'utf8');
  if (/&(bull|nbsp|mdash|ndash|copy|reg|trade);/i.test(svg)) {
    console.error(svgFile, 'contains undeclared HTML entity in SVG');
    errors++;
  }
}

console.log(`Audited ${htmlFiles.length} HTML files, ${svgFiles.length} SVG files, ${titles.size} unique titles, ${errors} errors.`);
if (errors > 0) process.exit(1);
