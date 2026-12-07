import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pdfPath = 'C:\\Gemi\\Dream Come True\\emblemusageguidelines.pdf';
const outDir = path.resolve(__dirname, '../public/images');
const publicDir = path.resolve(__dirname, '../public');

const pdfBytes = fs.readFileSync(pdfPath);

function extractStream(objId) {
  const headerRe = new RegExp(`\\b${objId}\\s+0\\s+obj\\s*<<(.*?)>>\\s*stream\\r?\\n`, 's');
  const latin = pdfBytes.toString('latin1');
  const m = headerRe.exec(latin);
  if (!m) throw new Error(`Object ${objId} stream not found`);
  const dict = m[1];
  const lenMatch = /\/Length\s+(\d+)/.exec(dict);
  const wMatch = /\/Width\s+(\d+)/.exec(dict);
  const hMatch = /\/Height\s+(\d+)/.exec(dict);
  const start = m.index + m[0].length;
  const end = lenMatch ? start + Number(lenMatch[1]) : latin.indexOf('endstream', start);
  const rawCompressed = pdfBytes.subarray(start, end);
  const raw = zlib.inflateSync(rawCompressed);
  return {
    raw,
    width: Number(wMatch[1]),
    height: Number(hMatch[1]),
  };
}

async function buildPngWithMask(colorObjId, maskObjId, outBaseName, forceSolidColor = null) {
  const color = extractStream(colorObjId);
  const mask = extractStream(maskObjId);
  const pxCount = color.width * color.height;
  const channels = color.raw.length / pxCount;
  console.log(`${outBaseName}: ${color.width}x${color.height}, channels=${channels}, maskLen=${mask.raw.length}`);

  let srgbBuf;
  if (forceSolidColor) {
    srgbBuf = Buffer.alloc(pxCount * 3);
    for (let i = 0; i < pxCount; i++) {
      srgbBuf[i * 3] = forceSolidColor[0];
      srgbBuf[i * 3 + 1] = forceSolidColor[1];
      srgbBuf[i * 3 + 2] = forceSolidColor[2];
    }
  } else if (channels === 4) {
    // CMYK -> sRGB via sharp
    srgbBuf = await sharp(color.raw, {
      raw: { width: color.width, height: color.height, channels: 4 },
    })
      .toColorspace('srgb')
      .removeAlpha()
      .raw()
      .toBuffer();
  } else if (channels === 3) {
    srgbBuf = color.raw;
  } else {
    throw new Error(`Unexpected channel count ${channels} for ${outBaseName}`);
  }

  const rgba = Buffer.alloc(pxCount * 4);
  for (let i = 0; i < pxCount; i++) {
    rgba[i * 4] = srgbBuf[i * 3];
    rgba[i * 4 + 1] = srgbBuf[i * 3 + 1];
    rgba[i * 4 + 2] = srgbBuf[i * 3 + 2];
    rgba[i * 4 + 3] = mask.raw[i];
  }

  const trimmed = sharp(rgba, {
    raw: { width: color.width, height: color.height, channels: 4 },
  }).trim({ threshold: 1 });

  const pngPath = path.join(outDir, `${outBaseName}.png`);
  const webpPath = path.join(outDir, `${outBaseName}.webp`);

  const pngInfo = await trimmed.clone().png({ compressionLevel: 9 }).toFile(pngPath);
  await trimmed.clone().webp({ lossless: true }).toFile(webpPath);
  console.log(`Saved ${outBaseName}: ${pngInfo.width}x${pngInfo.height}`);
  return pngInfo;
}

await buildPngWithMask(133, 1462, 'elks-usa-logo');
await buildPngWithMask(179, 1560, 'elks-usa-logo-white', [255, 255, 255]);
await buildPngWithMask(145, 1486, 'elks-11oclock-emblem');

// Also generate a crisp 64x64 favicon.png from the 11 O'Clock Emblem
await sharp(path.join(outDir, 'elks-11oclock-emblem.png'))
  .resize(64, 64, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png({ compressionLevel: 9 })
  .toFile(path.join(publicDir, 'favicon.png'));
console.log('Saved favicon.png');
