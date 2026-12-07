import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outPath = resolve(__dirname, '../public/og-card.png');
const elksUsaPath = resolve(__dirname, '../public/images/elks-usa-logo.png');
const emblemPath = resolve(__dirname, '../public/images/elks-11oclock-emblem.png');

mkdirSync(dirname(outPath), { recursive: true });

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1C3F94"/>
      <stop offset="100%" stop-color="#102559"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="12" fill="#EF4135"/>
  <rect x="56" y="52" width="1088" height="526" rx="24" fill="#FFFFFF"/>

  <!-- Title beside Elks USA Logo (mixed-case medium italic descriptor per BPOE rules) -->
  <text x="218" y="138" font-family="Helvetica, Arial, system-ui, sans-serif" font-size="30" font-weight="500" font-style="italic" fill="#1C3F94">
    Weymouth-Braintree Lodge No. 2232
  </text>
  <text x="218" y="172" font-family="system-ui, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="20" font-weight="600" fill="#3D4B66">
    Instituted June 25, 1961 &#8226; 788 Liberty Street, Braintree, MA
  </text>
  <rect x="106" y="220" width="96" height="6" rx="3" fill="#EF4135"/>
  <text x="106" y="290" font-family="system-ui, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="45" font-weight="800" fill="#172033">
    Function Hall Rentals, Veterans Support,
  </text>
  <text x="106" y="348" font-family="system-ui, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="45" font-weight="800" fill="#1C3F94">
    &amp; South Shore Community Charity
  </text>
  <text x="106" y="412" font-family="system-ui, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="23" font-weight="600" fill="#3D4B66">
    175-Seat Elevator Hall &#8226; Members Lounge &#8226; Elks Riders &#8226; Dream Come True
  </text>
  <rect x="106" y="464" width="988" height="72" rx="14" fill="#EFF3FA"/>
  <text x="132" y="507" font-family="system-ui, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="20" font-weight="700" fill="#1C3F94">
    Community &#8226; Friendship &#8226; Charity — elks2232.org
  </text>
</svg>`;

const elksUsaBuf = await sharp(elksUsaPath).resize({ height: 108 }).toBuffer();
const emblemBuf = await sharp(emblemPath).resize({ width: 108, height: 108 }).toBuffer();

await sharp(Buffer.from(svg))
  .composite([
    { input: elksUsaBuf, left: 104, top: 88 },
    { input: emblemBuf, left: 990, top: 88 },
  ])
  .png({ compressionLevel: 9 })
  .toFile(outPath);

console.log('Generated', outPath);
