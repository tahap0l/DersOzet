/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 * app/sw.js içindeki CORE dosyalarının özetini, aynı sırayla OZET satırına yazar. Çalışan, yeni sürümü indirirken bununla
 * sunucunun verdiği dosyanın bu sürüme ait olduğunu anlar. build-legacy.sh kendisi çalıştırır.
 *   node tools/sw-ozet.js app          yazar
 *   node tools/sw-ozet.js app --bak    yalnız bakar; güncel değilse 1 ile çıkar */
const fs = require('fs'), path = require('path'), { createHash } = require('crypto');
const app = path.resolve(process.argv[2] || 'app'), sw = path.join(app, 'sw.js'), t = fs.readFileSync(sw, 'utf8');
const core = [...t.match(/const CORE = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
// satır sonu farkı (Windows kopyasındaki CRLF) sayılmaz; çalışan da saymaz
const ozet = f => createHash('sha256').update(Buffer.from(fs.readFileSync(f).filter(x => x !== 13))).digest('hex').slice(0, 8);
const yeni = `const OZET = '${core.map(p => ozet(path.join(app, p === './' ? 'index.html' : p))).join(' ')}'.split(' ');`, eski = t.match(/const OZET = '[^']*'\.split\(' '\);/);
if (!eski) throw new Error('sw.js içinde OZET satırı yok');
if (process.argv[3] === '--bak'){ const ok = eski[0] === yeni; console.log(ok ? `özet güncel: ${core.length} dosya` : 'özet eski: sh tools/build-legacy.sh çalıştır'); process.exit(ok ? 0 : 1); }
fs.writeFileSync(sw, t.replace(eski[0], () => yeni)); console.log(`özet yazıldı: ${core.length} dosya`);
