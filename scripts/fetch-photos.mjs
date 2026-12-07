import sharp from 'sharp';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(__dirname, '../public/images/photos');
const manifestPath = resolve(__dirname, '../src/data/photo-manifest.json');

mkdirSync(outDir, { recursive: true });
mkdirSync(dirname(manifestPath), { recursive: true });

const photos = [
  // Upstairs Rental Hall (albumid=2691)
  { key: 'hall-wedding-1', category: 'hall', file: '2232_ElksWeddingn.jpg', alt: 'Upstairs Function Hall at Weymouth-Braintree Elks Lodge 2232 set up for a wedding reception' },
  { key: 'hall-wedding-2', category: 'hall', file: '2232_ElksWedding3_n.jpg', alt: 'Decorated reception tables and seating inside the Upstairs Rental Hall' },
  { key: 'hall-wedding-3', category: 'hall', file: '2232_ElksWedding_n.jpg', alt: 'Bright remodeled Upstairs Function Hall ready for banquets, showers, and family gatherings' },
  { key: 'hall-wedding-4', category: 'hall', file: '2232_ElsWedding43_n.jpg', alt: 'Wide view of the 175-seat Upstairs Function Hall at 788 Liberty Street, Braintree' },
  { key: 'hall-event-1', category: 'hall', file: '2232_20251012_100812.jpg', alt: 'Upstairs Function Hall arranged for a community banquet and celebration' },
  { key: 'hall-event-2', category: 'hall', file: '2232_20251012_100856.jpg', alt: 'Spacious dining tables and clear walkways in the elevator-accessible Upstairs Hall' },
  // Members Lounge (albumid=2693)
  { key: 'lounge-dance', category: 'lounge', file: '2232_MembersLoungeDanceFloor.jpg', alt: 'Downstairs Members Lounge dance floor and band entertainment area' },
  { key: 'lounge-shuffleboard', category: 'lounge', file: '2232_ShuffleboardTables.jpg', alt: 'Two full-size shuffleboard tables inside the Lodge 2232 Members Lounge' },
  { key: 'lounge-pool', category: 'lounge', file: '2232_PooTablel.jpg', alt: 'Pool table area in the downstairs Members Lounge' },
  { key: 'lounge-riders-wall', category: 'lounge', file: '2232_ElkRidersWall.jpg', alt: 'Weymouth-Braintree Elks Riders tribute wall in the Members Lounge' },
  // Elks Riders (albumid=2799)
  { key: 'riders-ellie-ride', category: 'riders', file: '2232_LandscapeEllieRide.png', alt: 'Weymouth-Braintree Elks Riders 2232 Association charity ride group photo' },
  // Community & Charitable Giving (albumid=2740 & 2798)
  { key: 'community-arc', category: 'community', file: '2232_ArcofSoShore1of1-2.jpg', alt: 'Weymouth-Braintree Elks Lodge 2232 supporting The Arc of the South Shore' },
  { key: 'community-christmas', category: 'community', file: '2232_ChristmaspartyCommittee.jpg', alt: 'Lodge 2232 Christmas Party Committee volunteers preparing holiday celebrations' },
  { key: 'community-lodge', category: 'community', file: '2232_IMG_8681FireflyUpscaler2xscale.jpg', alt: 'Weymouth-Braintree Elks Lodge 2232 community gathering and service' },
];

const manifest = {};

for (const item of photos) {
  const url = `https://www.elks.org/SharedElksOrg/lodges/images/${item.file}`;
  console.log(`Fetching ${url}...`);
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Lodge2232Sandbox/1.0' },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: ${res.status} ${res.statusText}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());

  const webpPath = resolve(outDir, `${item.key}.webp`);
  const jpgPath = resolve(outDir, `${item.key}.jpg`);

  const pipeline = sharp(buf)
    .rotate()
    .resize({ width: 1200, withoutEnlargement: true });

  const webpInfo = await pipeline.clone().webp({ quality: 82 }).toFile(webpPath);
  await pipeline.clone().jpeg({ quality: 84, mozjpeg: true }).toFile(jpgPath);

  manifest[item.key] = {
    key: item.key,
    category: item.category,
    webp: `/images/photos/${item.key}.webp`,
    jpg: `/images/photos/${item.key}.jpg`,
    width: webpInfo.width,
    height: webpInfo.height,
    alt: item.alt,
    sourceFile: item.file,
  };
}

writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
console.log(`Saved ${Object.keys(manifest).length} photos and wrote ${manifestPath}`);
