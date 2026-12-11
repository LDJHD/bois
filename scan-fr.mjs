import fs from 'fs';
import path from 'path';

const roots = ['src'];
const frenchRe = /[àâäçéèêëîïôöùûüœ'’]|(\b(le|les|des|une|un|et|ou|est|qui|que|dans|pour|avec|pas de|aucun|aucune|nous|vous|votre|leur)\b)/;

function walk(d) {
  let out = [];
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) out = out.concat(walk(p));
    else if (/\.(ts|tsx|js|jsx|md|json|mjs)$/.test(e.name)) out.push(p);
  }
  return out;
}

for (const r of roots) {
  const files = walk(r);
  for (const f of files) {
    let t;
    try { t = fs.readFileSync(f, 'utf8'); } catch { continue; }
    const lines = t.split('\n');
    const hits = [];
    for (let i = 0; i < lines.length; i++) {
      if (frenchRe.test(lines[i])) hits.push((i + 1) + ' ' + lines[i].trim().slice(0, 130));
    }
    if (hits.length) {
      console.log('== ' + f + ' (' + hits.length + ')');
      for (const h of hits) console.log('   ' + h);
    }
  }
}
