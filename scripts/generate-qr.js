const fs = require('fs');
const path = require('path');
const { toQR } = require('toqr');

const url = 'exp://10.148.219.93:8081';
const matrix = toQR(url);
const size = Math.round(Math.sqrt(matrix.length));
const quiet = 2;
const total = size + quiet * 2;

let rects = [];
for (let r = 0; r < size; r++) {
  for (let c = 0; c < size; c++) {
    if (matrix[r * size + c] === 1) {
      rects.push(`<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1" fill="#111413" />`);
    }
  }
}

const svg = `<svg viewBox="0 0 ${total} ${total}" width="260" height="260" xmlns="http://www.w3.org/2000/svg">
  <rect width="${total}" height="${total}" fill="#FFFFFF" rx="2" />
  ${rects.join('\n  ')}
</svg>`;

// Save SVG to assets
fs.writeFileSync(path.resolve(__dirname, '../apps/mobile/assets/expo-qr.svg'), svg);

// Also generate unicode text representation for console
let unicodeQR = '';
const grid = Array.from({ length: total }, () => Array(total).fill(0));
for (let r = 0; r < size; r++) {
  for (let c = 0; c < size; c++) {
    grid[r + quiet][c + quiet] = matrix[r * size + c];
  }
}
for (let r = 0; r < total; r += 2) {
  let line = '';
  for (let c = 0; c < total; c++) {
    const top = grid[r][c];
    const bottom = r + 1 < total ? grid[r + 1][c] : 0;
    if (top === 1 && bottom === 1) line += ' ';
    else if (top === 0 && bottom === 0) line += '█';
    else if (top === 0 && bottom === 1) line += '▀';
    else if (top === 1 && bottom === 0) line += '▄';
  }
  unicodeQR += line + '\n';
}

console.log('--- EXPO QR CODE (SCAN WITH EXPO GO OR PHONE CAMERA) ---');
console.log(unicodeQR);
console.log(`URL: ${url}`);

