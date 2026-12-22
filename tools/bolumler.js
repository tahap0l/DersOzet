/* Üniversite ve bölüm verisini üretir: app/data/bolumler.json (İlerleme > Hedef sayfası kullanır).
 *
 * Kaynak: ÖSYM, "2026-YKS Yerleştirme Sonuçlarına İlişkin Sayısal Bilgiler"
 *   https://osym.gov.tr/2026-yks-yerlestirme-sonuclarina-iliskin-sayisal-bilgiler
 *   En Küçük ve En Büyük Puanlar: Tablo-4 (lisans) ve Tablo-3 (ön lisans), Excel dosyaları.
 * Her yıl ağustosta yenisi çıkar. Dosyaları indir, YIL'ı değiştir, sonra:
 *   node tools/bolumler.js tablo4.xlsx tablo3.xlsx
 * puan.js içindeki PN_YEAR, PN_K ve PN_CUM da aynı yılın olmalıdır.
 *
 * Çıktı: { yil, u: [[ad, şehir, tür]], f: [fakülte], a: [bölüm], e: [ek: dil, burs…], l: lisans, o: ön lisans }
 *   l ve o: [üniversite, [fakülte, [kod, bölüm, ek, puan türü, kontenjan, taban×100, yerleşen?]…]…]
 *   taban 0: o yıl yerleşen olmadı. Yerleşen yalnızca kontenjan dolmadıysa yazılır.
 */
'use strict';
const fs = require('fs'), path = require('path');
const fflate = require('../app/vendor/fflate.min.js');
const YIL = 2026;

const un = s => s.replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n)).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, '\'').replace(/&amp;/g, '&');
function oku(dosya){
  const z = fflate.unzipSync(new Uint8Array(fs.readFileSync(dosya))), td = new TextDecoder(), metin = x => un([...x.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(m => m[1]).join(''));
  const ss = z['xl/sharedStrings.xml'] ? [...td.decode(z['xl/sharedStrings.xml']).matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m => metin(m[1])) : [];
  return [...td.decode(z['xl/worksheets/sheet1.xml']).matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)].map(r => {
    const row = [];
    for (const c of r[1].matchAll(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)){
      const i = [...c[1]].reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0) - 1, v = ((c[3] || '').match(/<v>([\s\S]*?)<\/v>/) || [])[1], t = (c[2].match(/t="(\w+)"/) || [])[1];
      row[i] = t === 's' ? ss[+v] : t === 'inlineStr' ? metin(c[3] || '') : v == null ? '' : un(v);
    }
    return row;
  }).filter(r => /^\d{9}$/.test(r[0] || ''));
}

/* BÜYÜK HARFLİ ad → Büyük Harfli Ad */
const KISA = new Set(['KTO', 'MEF', 'TED', 'TOBB', 'KKTC', 'ODTÜ', 'İTÜ', 'ASBÜ', 'OSTİM', 'SANKO', 'SUNY', 'THK', 'GAP']);
const buyuk = w => w ? w.charAt(0).toLocaleUpperCase('tr') + w.slice(1).toLocaleLowerCase('tr') : w;
function baslik(s){
  return s.replace(/\s+/g, ' ').trim().split(' ').map((w, i) => w.split(/([-(/.,])/).map((p, j, l) => /^[-(/.,]$/.test(p) || !p ? p : KISA.has(p.replace(/\)$/, '')) ? p : i && /^(VE|İLE)$/.test(p) ? p.toLocaleLowerCase('tr') : p === 'İ' && l[j - 1] === '-' ? 'i' : buyuk(p)).join('')).join(' ');
}
const TUR = { DEVLET: 0, VAKIF: 1, KKTC: 2, 'YURTDISI KAMU': 3, 'YURTDISI VAKIF': 3 };
const SEHIR = { 'GEBZE TEKNİK ÜNİVERSİTESİ': 'Kocaeli', 'TÜRK-JAPON BİLİM VE TEKNOLOJİ ÜNİVERSİTESİ': 'İstanbul' };
const PT = { SAY: 0, EA: 1, 'SÖZ': 2, 'DİL': 3, TYT: 4 };
/* ÖSYM dosyasında bozuk yazılmış birkaç yabancı ad */
const DUZ = [[/\bsuny\b/gi, 'SUNY'], [/^uolp/, 'UOLP'], [/North Carolına Wılmıngton Üniversitesi \(uncw\)/, 'North Carolina Wilmington Üniversitesi'], [/Kıng's Western Unıversıty/, 'King\'s Western University'], [/Fh Kıel/, 'FH Kiel'], [/ \(SUNY Albany\)/, ' (SUNY Albany)']];
const duz = s => DUZ.reduce((a, [r, y]) => a.replace(r, y), s);

const T = { u: [], f: [], a: [], e: [] }, M = { u: {}, f: {}, a: {}, e: {} };
const no = (k, ad, deger) => { if (M[k][ad] == null){ M[k][ad] = T[k].length; T[k].push(deger || ad); } return M[k][ad]; };
let atla = 0;
function grup(satir){
  const out = []; let u0 = -1, f0 = -1, U, F;
  satir.forEach(r => {
    const [kod, tur, uni, fak, program, pt, kon, yer, min] = r;
    if (/KKTC Uyruklu/.test(program)){ atla++; return; } // yalnızca KKTC uyruklular içindir
    const m = uni.match(/^(.*?)\s*\((.+)\)$/), ad = baslik(m ? m[1] : uni), sehir = SEHIR[uni] || (m ? m[2].replace(/BOSNA - HERSEK/, 'BOSNA/HERSEK').split(/\s*-\s*/).map(p => baslik(p).replace('/', '-')).join(', ') : baslik(uni.split(' ')[0]));
    if (TUR[tur] == null || PT[pt] == null) throw new Error('tanınmayan tür: ' + tur + ' ' + pt);
    const u = no('u', uni, [ad, TUR[tur] === 2 ? sehir.replace('KKTC, ', '') + ', KKTC' : sehir, TUR[tur]]), f = no('f', baslik(fak));
    const i = program.indexOf('('), b = (i < 0 ? program : program.slice(0, i)).trim(), ek = i < 0 ? '' : duz(program.slice(i).replace(/\(\(?uolp/g, '(UOLP').replace(/^\(|\)$/g, '').replace(/\)\s*\(/g, ', '));
    if (u !== u0){ U = [u]; out.push(U); u0 = u; f0 = -1; } if (f !== f0){ F = [f]; U.push(F); f0 = f; }
    const k = Number(kon) || 0, y = Number(yer) || 0, p = Number(min) ? Math.round(Number(min) * 100) : 0, s = [Number(kod), no('a', b), no('e', ek), PT[pt], k, p]; if (y < k) s.push(y);
    F.push(s);
  });
  return out;
}
const [d4, d3] = process.argv.slice(2); if (!d4 || !d3){ console.error('Kullanım: node tools/bolumler.js tablo4.xlsx tablo3.xlsx'); process.exit(1); }
no('e', ''); const l = grup(oku(d4)), o = grup(oku(d3)), yaz = path.join(__dirname, '../app/data/bolumler.json');
fs.writeFileSync(yaz, JSON.stringify(Object.assign({ yil: YIL }, T, { l, o })));
const say = g => g.reduce((a, u) => a + u.slice(1).reduce((b, f) => b + f.length - 1, 0), 0);
console.log(`${T.u.length} kurum, ${say(l)} lisans, ${say(o)} ön lisans programı (${atla} KKTC uyruklu kontenjanı alınmadı), ${Math.round(fs.statSync(yaz).size / 1024)} KB`);
