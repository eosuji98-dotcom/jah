const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

function generateIcon(size, fontSize) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#1a2635';
  ctx.fillRect(0, 0, size, size);

  // Center "J"
  ctx.fillStyle = '#C9D4DA';
  ctx.font = `bold ${fontSize}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('J', size / 2, size / 2);

  return canvas.toBuffer('image/png');
}

const publicDir = path.join(__dirname, '..', 'public');

fs.writeFileSync(path.join(publicDir, 'icon-192.png'), generateIcon(192, 110));
console.log('Written: public/icon-192.png');

fs.writeFileSync(path.join(publicDir, 'icon-512.png'), generateIcon(512, 290));
console.log('Written: public/icon-512.png');
