import sharp from 'sharp';
import {readdir} from 'node:fs/promises';
for(const name of await readdir('public/images'))if(name.endsWith('.jpg')&&name!=='rvp-social.jpg')await sharp(`public/images/${name}`).webp({quality:82}).toFile(`public/images/${name.replace('.jpg','.webp')}`);
const svg=Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg"><rect width="1200" height="630" fill="#092243"/><circle cx="1050" cy="200" r="340" fill="#14509e"/><path d="M0 580H1200" stroke="#e59833" stroke-width="12"/><text x="80" y="275" fill="white" font-family="Arial,sans-serif" font-size="82" font-weight="bold">RVP REFINERY</text><text x="80" y="360" fill="#c8d7ea" font-family="Arial,sans-serif" font-size="40">A new life for used oil.</text><text x="80" y="465" fill="#e59833" font-family="Arial,sans-serif" font-size="28">TUMAKURU, KARNATAKA · SINCE 2018</text></svg>`);
await sharp(svg).jpeg({quality:90}).toFile('public/images/rvp-social.jpg');
console.log('Converted stock photos to WebP and created 1200×630 social image.');
