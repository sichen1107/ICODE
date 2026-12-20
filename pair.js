'use strict';
// Generate pairing URL + QR image from config and public base URL.
// Usage: node pair.js [https://your-machine.tailxxxx.ts.net]
const fs = require('fs');
const path = require('path');
const QRCode = require('qrcode');

const ROOT = __dirname;
const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.json'), 'utf8'));

let base = process.argv[2] || process.env.MYKKCODE_PUBLIC_URL || '';
if (!base) {
  console.error('Usage: node pair.js https://your-machine.tailxxxx.ts.net');
  process.exit(2);
}
base = base.replace(/\/+$/, '');
const pairUrl = `${base}/pair/${encodeURIComponent(config.token)}`;
const outDir = path.join(ROOT, 'pairing');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'pairing-url.txt'), pairUrl + '\n', 'utf8');
const pngPath = path.join(outDir, 'pairing-qr.png');
const svgPath = path.join(outDir, 'pairing-qr.svg');
(async () => {
  await QRCode.toFile(pngPath, pairUrl, { type: 'png', width: 720, margin: 2, errorCorrectionLevel: 'M' });
  const svg = await QRCode.toString(pairUrl, { type: 'svg', width: 720, margin: 2, errorCorrectionLevel: 'M' });
  fs.writeFileSync(svgPath, svg, 'utf8');
  console.log('Pairing URL:', pairUrl);
  console.log('QR image:', pngPath);
  console.log('QR svg:', svgPath);
})().catch((e) => { console.error('QR generation failed:', e.message); process.exit(1); });
