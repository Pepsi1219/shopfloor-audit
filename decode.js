// decode.js
const fs = require('fs');

const raw = fs.readFileSync('index.html', 'utf8');

let out = raw
  .replace(/\\x([0-9a-fA-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
  .replace(/\\n/g, '\n')
  .replace(/\\"/g, '"')
  .replace(/\\\//g, '/')
  .replace(/\\t/g, '\t')
  .replace(/&#43;/g, '+')
  .replace(/&amp;/g, '&');

fs.writeFileSync('decoded.txt', out, 'utf8');
console.log('✅ decoded.txt');
console.log('ขนาด:', out.length, 'ตัวอักษร');