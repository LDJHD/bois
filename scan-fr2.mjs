import fs from 'fs';
import path from 'path';

const root = path.resolve('src');
const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name === 'node_modules') continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(ts|tsx|mjs|js)$/.test(e.name)) files.push(p);
  }
})(root);

const frRe = /\b(le|les|des|une|et|ou|est|pour|avec|dans|nous|vous|votre|pas de|au|aux|ce|cela)\b/;
const frChars = /[àâôûœÿ]/;

const out = {};
for (const f of files) {
  const t = fs.readFileSync(f, 'utf8');
  const hits = [...new Set((t.match(frRe) || []))];
  const ch = t.match(frChars) || [];
  if (hits.length || ch.length) {
    out[f] = { words: hits.slice(0, 20), chars: ch.slice(0, 5) };
  }
}
fs.writeFileSync('fr-files.json', JSON.stringify(out, null, 1));
console.log('files with hits:', Object.keys(out).length);
for (const f of Object.keys(out)) console.log(' -', f);
