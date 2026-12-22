/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 *
 * soru.js: "Soru çöz" sayfası (#/test). Hesapsız ve internetsiz çalışır.
 * Sorular üç kaynaktan gelir: sayıları her seferinde değişenler (soru-uret.js), elle yazılmış sorular (data/sorular.json)
 * ve bilgi tablolarından kurulanlar (soru-bilgi.js; bunlarda b alanı vardır).
 * Adresler: #/test/gun, karisik, yanlis · #/test/Ders · #/test/Ders|Konu · #/test/=kimlik,kimlik (paylaşılan sorular)
 * İlerleme DB.d.test içinde: t konu → [çözülen, doğru], s hazır soru → [gün, doğru mu], g üretici → kaçıncı soruda,
 * w yanlış ya da boş soru → gün, d bugünün 5 sorusu, n kaç soru, x yalnız TYT.
 */
'use strict';

const TS = { ok: false, busy: false, err: '', list: [], map: {}, s: null };
const TS_KEY = 'dersozetim.test', TS_OZEL = ['gun', 'karisik', 'yanlis'];
const TS_AG = { 'Türkçe': 3, 'Matematik': 3, 'İngilizce': 3 }; // karışık testte dersin ağırlığı, diğerleri 1
const tsGun = () => Math.round(fromKey(dayKey()).getTime() / 864e5);
const tsKey = q => q.subject + '|' + q.topic;
function ts(){ const d = DB.d.test = DB.d.test || {}; ['t', 's', 'g', 'w'].forEach(k => { d[k] = d[k] || {}; }); return d; }
/* hesapsızken çözülenler hesaba eklenir (cloud.js > mergeGuest) */
function tsMerge(a, b){
  ['t', 's', 'g', 'w'].forEach(k => { a[k] = a[k] || {}; b[k] = b[k] || {}; });
  Object.keys(b.t).forEach(k => { const x = a.t[k] || [0, 0]; a.t[k] = [x[0] + b.t[k][0], x[1] + b.t[k][1]]; });
  Object.keys(b.s).forEach(k => { if (!a.s[k] || a.s[k][0] < b.s[k][0]) a.s[k] = b.s[k]; });
  Object.keys(b.g).forEach(k => { a.g[k] = Math.max(a.g[k] || 0, b.g[k]); });
  a.w = Object.assign({}, b.w, a.w);
  if (b.d && (!a.d || a.d.day < b.d.day)) a.d = b.d;
}

/* ---------- sorular ---------- */
let tsP = null;
function tsLoad(){
  return tsP = tsP || Promise.all([loadJS('js/soru-uret.js').then(() => loadJS('js/soru-bilgi.js')), fetch(ENV === 'artifact' ? 'sorular.json' : 'data/sorular.json').then(r => { if (!r.ok) throw new Error('sorular ' + r.status); return r.json(); })])
    .then(([, j]) => { TS.list = j.concat(SB.list); TS.list.forEach(q => { TS.map[q.id] = q; }); TS.ok = true; })
    .catch(e => { tsP = null; throw e; });
}
function tsBoot(force){
  if (TS.busy || (!force && Retry.wait('sorular'))) return;
  TS.busy = true;
  tsLoad().then(() => { TS.err = ''; Retry.ok('sorular'); }, () => { TS.err = 'Sorular yüklenemedi. İnternetini kontrol edip tekrar dene.'; Retry.fail('sorular', /^test$/, () => tsBoot()); })
    .then(() => { TS.busy = false; if (route.page === 'test') render(); });
}
function tsQ(id){
  if (id.slice(0, 2) !== 'g:') return TS.map[id] || null;
  const p = id.split(':'), n = +p[2]; return n > 0 && n < 1e7 ? SU.make(p[1], n) : null;
}
function tsTopics(){
  const seen = new Set(), out = [];
  if (TS.ok) TS.list.concat(SU.list).forEach(q => { const k = tsKey(q); if (!seen.has(k)){ seen.add(k); out.push({ exam: q.exam, subject: q.subject, topic: q.topic }); } });
  return out;
}
/* alanının dersleri; 9 ve 10. sınıfta AYT yok */
function tsIzin(){
  if (isTeacher()) return null;
  const s = new Set(), g = DB.d.profile.grade, tyt = ts().x === 'TYT';
  mufList(DB.d.profile.track).forEach(x => { if (x.exam === 'TYT' || (!tyt && g !== '9' && g !== '10')) s.add(x.exam + '|' + x.subject); });
  return s;
}
/* üreticiden yeni bir soru: sayaç ilerler, son sorulanlarla aynı metin çıkmaz */
function tsYeni(id){
  const g = ts().g, son = new Set(); let c = g[id] || 0;
  for (let s = Math.max(1, c - 7); s <= c; s++) son.add((SU.make(id, s) || {}).q);
  for (let k = 0; k < 15; k++){ c++; const q = SU.make(id, c); if (q && !son.has(q.q)) break; }
  g[id] = c; return 'g:' + id + ':' + c;
}
/* f: { subject, topic, yok: alınmayacak sorular } → n soru kimliği. Önce hiç çözülmeyenler, sonra en eskiler;
   karışık testte dersler ağırlığına göre, konular ve soru kalıpları olabildiğince farklı seçilir. */
function tsPick(f, n){
  const T = ts(), izin = f.subject ? null : tsIzin(), yok = f.yok || [];
  const uy = x => f.subject ? x.subject === f.subject && (!f.topic || x.topic === f.topic) : !izin || izin.has(x.exam + '|' + x.subject);
  const eski = x => T.s[x.id] ? T.s[x.id][0] : 0, az = x => { const t = T.t[tsKey(x)]; return t ? Math.min(t[0], 40) / 10 : 0; };
  const st = oyShuffle(TS.list.filter(x => uy(x) && !yok.includes(x.id) && !SOS.gizli.has(x.id))).sort((a, b) => eski(a) - eski(b)), gn = oyShuffle(SU.list.filter(x => uy(x) && !SOS.gizli.has('g:' + x.id))); // hatalı bulunan sorular gösterilmez
  const hak = gn.length > 1 ? 4 : 6, out = [], ders = {}, konu = {}, kul = {}, kalip = {}, subs = [...new Set(st.concat(gn).map(x => x.subject))], bos = new Set();
  while (out.length < n){
    const aday = subs.filter(s => !bos.has(s)); if (!aday.length) break;
    const puan = s => (TS_AG[s] || 1) / ((ders[s] || 0) + 1) + Math.random() * .01, sb = aday.map(s => [puan(s), s]).sort((a, b) => b[0] - a[0])[0][1];
    const S = st.filter(x => x.subject === sb && !kul[x.id] && !(x.b && kalip[x.q] > 1)), // aynı kalıptan en çok iki soru
          G = gn.filter(x => x.subject === sb && (kul[x.id] || 0) < hak);
    if (!S.length && !G.length){ bos.add(sb); continue; }
    const yeni = S.filter(x => !T.s[x.id]), el = yeni.filter(x => !x.b), bil = yeni.length - el.length;
    // bilgi soruları çok olduğu için dörtte bir sayılır; yoksa elle yazılanlar ve sayısal sorular az gelirdi
    const pay = el.length + bil / 4, hazir = S.length && (!G.length || Math.random() < pay / (pay + G.length));
    const havuz = !hazir ? G : !yeni.length ? S : el.length && (!bil || Math.random() < .55) ? el : bil ? yeni.filter(x => x.b) : yeni;
    const sira = x => (kul[x.id] || 0) * 100 + (konu[x.topic] || 0) * 10 + (kalip[x.q] || 0) * 20 + (x.b ? (kalip[x.b] || 0) * 3 : 0) + (f.topic ? 0 : az(x));
    const x = havuz.map((y, i) => [sira(y), i, y]).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0][2];
    kul[x.id] = (kul[x.id] || 0) + 1; konu[x.topic] = (konu[x.topic] || 0) + 1; ders[sb] = (ders[sb] || 0) + 1; [x.q, x.b].forEach(k => { if (k) kalip[k] = (kalip[k] || 0) + 1; });
    out.push(hazir ? x.id : tsYeni(x.id));
  }
  // sorusu az olan konuda test kısa kalmasın: dersin öbür konularından tamamla
  if (f.topic && out.length < Math.min(5, n)) out.push(...tsPick({ subject: f.subject, yok: yok.concat(out) }, Math.min(5, n) - out.length));
  return f.topic ? out : oyShuffle(out);
}
/* kitaplıktaki (dershane programındaki) konu adları → soru konuları */
const TS_KN = {
  'Matematik': { 'Asal Sayılar': 'Bölme ve Bölünebilme', 'Doğal Sayılar ve Tam Sayılar': 'Temel Kavramlar', 'Pozitif Negatif Sayılar': 'Temel Kavramlar', 'Harfli İfadeler': 'Denklem Çözme', 'Ondalık Sayılar': 'Rasyonel Sayılar', 'Basit Denklemler': 'Denklem Çözme', 'EBOB-EKOK': 'EBOB ve EKOK' },
  'Geometri': { 'Dik Üçgen': 'Dik Üçgen ve Pisagor', 'İkizkenar Üçgen': 'Özel Üçgenler', 'Eşkenar Üçgen': 'Özel Üçgenler', 'Üçgende Açı': 'Doğruda ve Üçgende Açılar', 'Açıortay': 'Açıortay ve Kenarortay' },
  'Fizik': { 'Sıvı Basıncı': 'Basınç', 'Katı Basıncı': 'Basınç', 'Gaz Basıncı': 'Basınç', 'Basınç Ölçen Aletler ve Akışkanların Basıncı': 'Basınç' },
  'Kimya': { 'Periyodik Sistem': 'Atom ve Periyodik Sistem', 'Atom Modelleri ve Atom Yapısı': 'Atom ve Periyodik Sistem', 'Güçlü Etkileşimler': 'Kimyasal Türler Arası Etkileşimler', 'Kovalent Bağ': 'Kimyasal Türler Arası Etkileşimler', 'İyonik Bağlı Bileşikler': 'Kimyasal Türler Arası Etkileşimler', 'Güçlü ve Zayıf Etkileşimler': 'Kimyasal Türler Arası Etkileşimler', 'Katılar': 'Maddenin Halleri', 'Kimyanın Sembolik Dili': 'Kimya Bilimi' },
  'Biyoloji': { 'Canlılar ve Çevre': 'Ekosistem Ekolojisi', 'Canlıların Karakteristik Özellikleri': 'Canlıların Ortak Özellikleri', 'Enzimler': 'Canlıların Temel Bileşenleri', 'Proteinler': 'Canlıların Temel Bileşenleri', 'Karbonhidratlar': 'Canlıların Temel Bileşenleri', 'Lipitler': 'Canlıların Temel Bileşenleri', 'Vitaminler': 'Canlıların Temel Bileşenleri', 'Mineraller': 'Canlıların Temel Bileşenleri', 'Hormonlar': 'Canlıların Temel Bileşenleri', 'İnorganik Bileşikler': 'Canlıların Temel Bileşenleri', 'Su, Asit ve Baz': 'Canlıların Temel Bileşenleri', 'Bakteri ve Arke': 'Canlıların Sınıflandırılması', 'Protista': 'Canlıların Sınıflandırılması', 'Virüsler': 'Canlıların Sınıflandırılması' },
  'Türkçe': { 'Kök ve Ek': 'Sözcük Yapısı' },
  // AYT'nin TYT ile ortak konuları
  'Tarih': { 'Tarih Bilimi': 'Tarih ve Zaman', 'Türk-İslam Tarihi': 'Türk-İslam Devletleri', 'Osmanlı Siyasi Tarihi': 'Osmanlı Yükselme Dönemi', 'En Uzun Yüzyıl': 'Osmanlı Dağılma Dönemi', '20. Yüzyıl Başlarında Osmanlı': '20. Yüzyıl Başında Osmanlı', 'Kurtuluş Savaşı': 'Milli Mücadele', 'Atatürk Dönemi İç ve Dış Politika': 'Atatürk İlke ve İnkılapları' },
  'Coğrafya': { 'Nüfus Politikaları': 'Nüfus', 'Türkiye\'de Nüfus ve Yerleşme': 'Yerleşme', 'Ekonomik Faaliyetler ve Doğal Kaynaklar': 'Ekonomik Faaliyetler' }
};
/* soru konusu → laboratuvardaki deney */
const TS_LAB = {
  'Fizik': { 'İş, Güç ve Enerji': 'enerji', 'Isı ve Sıcaklık': 'isi', 'Madde ve Özellikleri': 'yogunluk', 'Basınç': 'sivi', 'Kaldırma Kuvveti': 'kaldirma', 'Elektrik Akımı ve Devreler': 'devre', 'Dalgalar': 'dalga', 'Optik': 'optik', 'Manyetizma': 'manyetik', 'Atışlar': 'atis', 'Hareket ve Kuvvet': 'alan', 'Sabit İvmeli Hareket': 'alan', 'Newton\'un Hareket Yasaları': 'alan', 'İtme ve Momentum': 'alan', 'İş, Enerji ve Korunum': 'alan', 'Düzgün Çembersel Hareket': 'cekim', 'Basit Harmonik Hareket': 'harmonik', 'Dalga Mekaniği': 'dalga', 'Manyetik Alan ve Kuvvet': 'manyetik' },
  'Kimya': { 'Atom ve Periyodik Sistem': 'periyodik', 'Kimyasal Türler Arası Etkileşimler': 'kovalent', 'Maddenin Halleri': 'haller', 'Asitler, Bazlar ve Tuzlar': 'ph', 'Asit-Baz Dengesi': 'ph', 'Modern Atom Teorisi': 'orbital', 'Gazlar': 'gaz', 'Tepkime Hızı': 'hiz', 'Karbon Kimyasına Giriş': 'molekul' },
  'Biyoloji': { 'Hücre ve Organeller': 'hucre', 'Hücre Zarından Madde Geçişi': 'osmoz', 'Mitoz ve Eşeysiz Üreme': 'bolunme', 'Mayoz ve Eşeyli Üreme': 'bolunme', 'Kalıtım': 'caprazlama', 'Nükleik Asitler ve Protein Sentezi': 'dna', 'Genetik Şifre ve Biyoteknoloji': 'dna', 'Fotosentez ve Kemosentez': 'fotosentez', 'Canlıların Temel Bileşenleri': 'enzim', 'Destek ve Hareket Sistemi': 'vucut/s-iskelet', 'Sindirim Sistemi': 'vucut/s-sindirim', 'Solunum Sistemi': 'vucut/s-solunum', 'Dolaşım ve Bağışıklık': 'vucut/s-dolasim', 'Boşaltım Sistemi': 'vucut/s-bosaltim', 'Sinir Sistemi': 'vucut/s-sinir', 'Endokrin Sistem': 'vucut/s-endokrin' },
  'Matematik': { 'Parabol': 'parabol', 'Trigonometri': 'birim', 'Türev': 'turev', 'Türevin Uygulamaları': 'turev', 'Belirli İntegral ve Alan': 'turev', 'Olasılık': 'zar', 'Mutlak Değer': 'mutlak', 'Basit Eşitsizlikler': 'mutlak', 'EBOB ve EKOK': 'ebob', 'Denklem Çözme': 'terazi', 'Rasyonel Sayılar': 'kesir', 'Bölme ve Bölünebilme': 'asal', 'Fonksiyonlar': 'fonk', 'Logaritma': 'fonk', 'Limit ve Süreklilik': 'fonk', 'İkinci Dereceden Eşitsizlikler': 'fonk', 'İkinci Dereceden Denklemler': 'parabol', 'İntegral': 'turev' },
  'Geometri': { 'Katı Cisimler': 'cisimler', 'Noktanın ve Doğrunun Analitiği': 'dogru', 'Doğrunun Analitiği': 'dogru', 'Çember ve Daire': 'cember', 'Dik Üçgen ve Pisagor': 'pisagor', 'Özel Üçgenler': 'pisagor', 'Doğruda ve Üçgende Açılar': 'ucgen', 'Açıortay ve Kenarortay': 'ucgen', 'Çemberin Analitiği': 'fonk' },
  'Coğrafya': { 'Dünya\'nın Şekli ve Hareketleri': 'mevsim', 'Harita Bilgisi': 'izohips' }
};
/* aynı konunun ikinci deneyi: deney sayfasından o konunun sorularına gidilir */
const TS_LAB2 = { devrekur: 'Elektrik Akımı ve Devreler', optikmasa: 'Optik', harmonik: 'İş, Güç ve Enerji', kirilma: 'Optik', orbital: 'Atom ve Periyodik Sistem', atom3d: 'Atom ve Periyodik Sistem', molekul: 'Kimyasal Türler Arası Etkileşimler' };
/* "vucut/s-sindirim": deney, istenen bölümü açık başlar */
const tsSim = q => { const yol = (TS_LAB[q.subject] || {})[q.topic], s = yol && typeof LAB !== 'undefined' ? LAB.sims.find(s => s.id === yol.split('/')[0]) : null; return s ? { yol, sim: s } : null; };
/* sorunun konu özeti: önce adı aynı olan, yoksa kitaplıktaki karşılığı */
function tsOzet(q){
  const m = TS_KN[q.subject] || {}, ad = [q.oz, q.topic].concat(Object.keys(m).filter(k => m[k] === q.topic)).filter(Boolean);
  return ad.map(a => topicSlug(q.subject, a)).find(s => sumFor(s)) || '';
}
/* programdaki konu adını soru konularından en yakınına bağlar */
function tsKonu(subject, name){
  const l = tsTopics().filter(x => x.subject === subject), w = stemWords(name), slug = topicSlug(subject, name), m = TS_KN[subject] || {}, es = Object.keys(m).find(k => topicSlug(subject, k) === slug);
  return l.find(x => topicSlug(x.subject, x.topic) === slug) || (es && l.find(x => x.topic === m[es])) || l.find(x => { const k = stemWords(x.topic); return k.length && w.length && (k.every(a => w.includes(a)) || w.every(a => k.includes(a))); }) || null;
}
/* konu özeti, görev ve deney sayfalarına "soru çöz" bağlantısı: sorular yüklenince yerine konur */
function tsSlot(bul, html){
  const id = 'ts-s' + Math.random().toString(36).slice(2, 9);
  setTimeout(() => tsLoad().then(() => { const el = document.getElementById(id), k = el && bul(); if (!el) return; if (k) el.outerHTML = html(k, '#/test/' + encodeURIComponent(k.subject + '|' + k.topic)); else el.remove(); }, () => {}), 0);
  return `<span id="${id}" hidden></span>`;
}
const tsSerit = (k, h) => `<a class="focus-cta ts-serit" href="${h}" style="--c:${subjColor(k.subject)}"><span class="fc-ic">${I.quiz}</span><span><strong>Soru çöz: ${esc(k.topic)}</strong><span>Anında çözüm, istediğin kadar soru</span></span><span class="fc-go">${I.next}</span></a>`;
const tsKonuLink = (subject, name) => tsSlot(() => tsKonu(subject, name), tsSerit);
const tsKonuBtn = (subject, name) => tsSlot(() => tsKonu(subject, name), (k, h) => `<a class="btn" href="${h}">Soru çöz</a>`);
const tsSimLink = s => { const m = TS_LAB[s.subject] || {}, t = Object.keys(m).filter(k => m[k].split('/')[0] === s.id).concat(TS_LAB2[s.id] || []); return t.length ? tsSlot(() => tsTopics().find(x => x.subject === s.subject && t.includes(x.topic)), tsSerit) : ''; };
/* bugünün 5 sorusu: eski bir yanlış, bugünkü programının konuları, kalanı alanından */
function tsDaily(){
  const T = ts(), day = dayKey(); if (T.d && T.d.day === day && T.d.ids.length && T.d.ids.every(tsQ)) return T.d;
  const g = tsGun(), out = [], w = Object.keys(T.w).filter(id => g - T.w[id] >= 2 && tsQ(id)).sort((a, b) => T.w[a] - T.w[b])[0];
  if (w) out.push(w);
  if (!isTeacher()) todayTopics().forEach(t => { const k = out.length < 3 && tsKonu(t.subject, t.name); if (k) out.push(...tsPick({ subject: k.subject, topic: k.topic, yok: out }, 1)); });
  out.push(...tsPick({ yok: out }, 5 - out.length));
  T.d = { day, ids: out, p: [], r: [] }; return T.d;
}

/* ---------- oturum ---------- */
const tsKeep = () => { try { if (TS.s) localStorage.setItem(TS_KEY, JSON.stringify(TS.s)); else localStorage.removeItem(TS_KEY); } catch(e){} };
function tsSaved(){ // yarım kalan test, bir gün saklanır
  if (TS.s) return TS.s;
  try { const s = JSON.parse(localStorage.getItem(TS_KEY) || 'null'); if (s && Array.isArray(s.ids) && Date.now() - s.at < 864e5 && s.i < s.ids.length && !s.son && s.ids.every(tsQ)) TS.s = s; } catch(e){}
  return TS.s;
}
const tsBitti = s => s.son || s.i >= s.ids.length;
function tsStart(key){
  const T = ts(), n = T.n || 10; let ids, d = null;
  if (key === 'gun'){ d = tsDaily(); ids = d.ids; }
  else if (key === 'yanlis') ids = Object.keys(T.w).filter(tsQ).sort((a, b) => T.w[a] - T.w[b]).slice(0, n);
  else if (key.charAt(0) === '=') ids = [...new Set(key.slice(1).split(','))].filter(tsQ).slice(0, 20);
  else { const [subject, topic] = key === 'karisik' ? ['', ''] : key.split('|'); ids = tsPick({ subject, topic }, n); }
  TS.s = { key, ids, i: d ? d.p.length : 0, p: d ? d.p.slice() : [], r: d ? d.r.slice() : [], at: Date.now(), ms: 0, day: dayKey() };
  TS.t0 = Date.now(); tsKeep(); DB.save();
}
function tsAnswer(k){ // k: seçilen şık, -1 boş
  const s = TS.s, id = s && !tsBitti(s) && s.ids[s.i], q = id && tsQ(id); if (!q || s.p[s.i] != null) return;
  const T = ts(), ok = k === q.answer ? 1 : 0, t = T.t[tsKey(q)] || [0, 0];
  const gec = Math.min(Date.now() - (TS.t0 || Date.now()), 6e5); s.p[s.i] = k; s.r[s.i] = ok; s.ms += gec;
  if (k >= 0){ hrYaz(ok); const Q = DB.d.qt, y = Q[tsKey(q)] = Q[tsKey(q)] || [0, 0]; y[0]++; y[1] += Math.round(gec / 1000); } // saate göre doğruluk ve soru başına süre
  if (!sureNow()){ s.lg = (s.lg || 0) + Math.min(gec, 3e5); s.ln = (s.ln || 0) + 1; } // sayaç çalışıyorsa süreyi zaten o yazar
  T.t[tsKey(q)] = [t[0] + 1, t[1] + ok];
  if (id.slice(0, 2) !== 'g:'){ T.s[id] = [tsGun(), ok]; const l = Object.keys(T.s); if (l.length > 2500) l.sort((a, b) => T.s[a][0] - T.s[b][0]).slice(0, 300).forEach(x => delete T.s[x]); } // en eskiler unutulur: zaten ilk onlar yeniden sorulur
  if (ok) delete T.w[id];
  else { T.w[id] = tsGun(); const l = Object.keys(T.w); if (l.length > 80) l.sort((a, b) => T.w[a] - T.w[b]).slice(0, l.length - 80).forEach(x => delete T.w[x]); }
  if (s.key === 'gun' && T.d && T.d.day === s.day){ T.d.p = s.p.slice(); T.d.r = s.r.slice(); }
  bump(dayKey(), 'test', 1); DB.save(); tsKeep(); tsPaint();
  const r = $('.ts-res'); if (r) r.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const b = $('.ts-foot .btn'); if (b) b.focus({ preventScroll: true });
}
/* test süresi çalışma günlüğüne yazılır (en az bir dakika) */
function tsLogla(){
  const s = TS.s; if (!s || !(s.lg >= 6e4)) return; const l = s.ids.slice(0, s.r.length).map(tsQ).filter(Boolean), t = f => { const n = new Set(l.map(f)); return n.size === 1 ? [...n][0] : ''; };
  logWork(s.lg / 6e4, { s: t(q => q.subject), k: t(q => q.topic), t: 's', n: s.ln }); s.lg = 0; s.ln = 0; DB.save(); tsKeep();
}
window.addEventListener('hashchange', () => { if (route.page !== 'test') tsLogla(); });
window.addEventListener('pagehide', tsLogla);
function tsNext(){
  const s = TS.s; if (!s || tsBitti(s) || s.p[s.i] == null) return;
  s.i++; TS.t0 = Date.now(); tsKeep(); tsPaint(); window.scrollTo(0, 0);
  if (tsBitti(s)){ tsLogla(); if (typeof gzTepki === 'function') gzTepki('test'); const d = s.r.filter(Boolean).length; if (d >= s.r.length * .8 && s.r.length > 3 && typeof confettiBurst === 'function') confettiBurst(); }
}
function tsPaint(){ const el = $('#ts'); if (el && route.page === 'test') el.innerHTML = tsBody(); else if (route.page === 'test') render(); if (typeof aktTest === 'function') aktTest(); }

/* ---------- görünüm ---------- */
const tsBack = (h, t) => `<a class="back" href="${h}">${I.back}${t}</a>`;
const tsAd = key => key === 'gun' ? 'Bugünün 5 sorusu' : key === 'karisik' ? 'Karışık test' : key === 'yanlis' ? 'Yanlışların' : key.charAt(0) === '=' ? 'Sana gönderilen sorular' : key.split('|')[1] || key.split('|')[0];
const tsYuz = t => t && t[0] ? `${t[0]} çözüldü, %${Math.round(t[1] / t[0] * 100)} doğru` : '';
function testView(){
  const a = route.arg;
  if (!TS.ok){
    tsBoot();
    return `<header class="page-head"><h1>Soru çöz</h1></header>` + (TS.err ? `<p class="err">${esc(TS.err)}</p><div class="row"><button class="btn" data-act="ts-reload">Tekrar dene</button></div>` : '<div class="progress"><span class="spinner" aria-hidden="true"></span><span>Sorular hazırlanıyor…</span></div>');
  }
  if (!a) return tsHub();
  if (!/\||^=/.test(a) && !TS_OZEL.includes(a)) return tsDers(a);
  const s = tsSaved();
  if (!s || s.key !== a || (a === 'gun' && s.day !== dayKey())) tsStart(a);
  return `<div id="ts">${tsBody()}</div>`;
}
function tsHub(){
  const T = ts(), w = Object.keys(T.w).filter(tsQ).length, n = T.n || 10, s = tsSaved(), g = DB.d.profile.grade, ayt = isTeacher() || (g !== '9' && g !== '10' && DB.d.profile.track !== 'TYT');
  const izin = tsIzin() || new Set(), by = {}; tsTopics().forEach(x => { (by[x.subject] = by[x.subject] || []).push(x); });
  const top = Object.values(T.t).reduce((a, t) => [a[0] + t[0], a[1] + t[1]], [0, 0]);
  const dersler = Object.keys(by).sort((a, b) => ([...izin].some(k => k.split('|')[1] === b) ? 1 : 0) - ([...izin].some(k => k.split('|')[1] === a) ? 1 : 0) || subjRank(a) - subjRank(b));
  const top2 = d => by[d].reduce((a, x) => { const t = T.t[tsKey(x)]; return t ? [a[0] + t[0], a[1] + t[1]] : a; }, [0, 0]);
  return `<header class="page-head"><h1>Soru çöz</h1></header>
  ${tsCard()}
  ${s && !tsBitti(s) && s.key !== 'gun' && s.r.length && s.r.length < s.ids.length ? `<a class="qz-today open" href="#/test/${esc(encodeURIComponent(s.key))}"><span class="qz-ic ts-ic">${I.play}</span><span class="qz-tb"><strong>Yarım kaldı: ${esc(tsAd(s.key))}</strong><span>${s.r.length}/${s.ids.length} soru çözüldü. Kaldığın yerden devam et.</span></span>${I.next}</a>` : ''}
  <section class="block"><div class="block-head"><h2>Karışık test</h2></div>
    <p class="hint">Alanındaki derslerden, az çözdüğün konulara öncelik vererek seçilir.</p>
    <div class="ts-opt"><div class="seg" role="group" aria-label="Kaç soru">${[5, 10, 20].map(x => `<button class="seg-b${x === n ? ' on' : ''}" data-act="ts-n" data-n="${x}" aria-pressed="${x === n}">${x} soru</button>`).join('')}</div>
    ${ayt ? `<div class="seg" role="group" aria-label="Sınav">${[['', DB.d.profile.track === 'DIL' ? 'TYT ve YDT' : 'TYT ve AYT'], ['TYT', 'Yalnız TYT']].map(x => `<button class="seg-b${(T.x || '') === x[0] ? ' on' : ''}" data-act="ts-x" data-x="${x[0]}" aria-pressed="${(T.x || '') === x[0]}">${x[1]}</button>`).join('')}</div>` : ''}</div>
    <div class="row"><a class="btn primary" href="#/test/karisik">Başla</a>${w ? `<a class="btn" href="#/test/yanlis">Yanlışlarını çöz (${w})</a>` : ''}</div></section>
  <h2 class="menu-h">Ders seç</h2>
  <div class="ts-grid">${dersler.map(d => `<a class="ts-d" href="#/test/${encodeURIComponent(d)}" style="--c:${subjColor(d)}"><strong>${esc(d)}</strong><span>${tsYuz(top2(d)) || by[d].length + ' konu'}</span></a>`).join('')}</div>
  <p class="hint ts-dip">${top[0] ? `Bugüne kadar ${top[0].toLocaleString('tr')} soru çözdün, %${Math.round(top[1] / top[0] * 100)} doğru. ` : ''}Matematik, geometri, fizik ve kimya sorularının sayıları her seferinde değişir; hepsi internetsiz de açılır.</p>`;
}
function tsDers(d){
  const l = tsTopics().filter(x => x.subject === d); if (!l.length) return tsBack('#/test', 'Soru çöz') + emptyBlock('Bu derste henüz soru yok', `Başka bir ders seçebilir ya da sorunu ${mAd('e')} sorabilirsin.`, '<a class="btn" href="#/test">Derslere dön</a>');
  const T = ts(), ex = ['TYT', 'AYT', 'YDT'].filter(e => l.some(x => x.exam === e)), sira = x => { const m = (MUF[x.exam] || {})[d] || [], i = m.indexOf(x.topic); return i < 0 ? 99 : i; };
  return `${tsBack('#/test', 'Soru çöz')}<header class="page-head"><h1>${esc(d)}</h1><a class="btn primary" href="#/test/${encodeURIComponent(d + '|')}">${T.n || 10} karışık soru</a></header>
  ${ex.map(e => `<h2 class="menu-h">${e} konuları</h2><ul class="ts-kl">${l.filter(x => x.exam === e).sort((a, b) => sira(a) - sira(b)).map(x => { const t = T.t[tsKey(x)], p = t && t[0] ? Math.round(t[1] / t[0] * 100) : 0;
    return `<li><a class="ts-k" href="#/test/${encodeURIComponent(tsKey(x))}"><span><strong>${esc(x.topic)}</strong><span>${tsYuz(t) || 'Henüz çözmedin'}</span></span><span class="ts-m" aria-hidden="true"><i style="width:${p}%"></i></span>${I.next}</a></li>`; }).join('')}</ul>`).join('')}`;
}
function tsBody(){
  const s = TS.s, n = s.ids.length, cik = /\|/.test(s.key) ? '#/test/' + encodeURIComponent(s.key.split('|')[0]) : '#/test';
  if (!n) return tsBack(cik, 'Geri') + (s.key === 'yanlis' ? emptyBlock('Yanlışın kalmamış', 'Yanlış yaptığın ya da boş bıraktığın sorular burada birikir.', '<a class="btn primary" href="#/test/karisik">Karışık test çöz</a>')
    : emptyBlock('Soru bulunamadı', s.key.charAt(0) === '=' ? 'Bağlantı eksik kopyalanmış olabilir. Arkadaşından yeniden göndermesini iste.' : 'Bu konuda henüz soru yok.', '<a class="btn primary" href="#/test">Soru çöz sayfasına dön</a>'));
  if (tsBitti(s)) return tsEnd(cik);
  const q = tsQ(s.ids[s.i]), p = s.p[s.i], cv = p != null, ok = s.r[s.i], slug = tsOzet(q), sim = tsSim(q);
  return `<header class="ts-top"><a class="icon-btn ghost" href="${cik}" aria-label="Testten çık">${I.close}</a><span class="ts-bar" aria-hidden="true">${s.ids.map((_, i) => `<i class="${i === s.i ? 'on' : ''}${s.r[i] == null ? '' : s.r[i] ? ' ok' : ' bad'}"></i>`).join('')}</span><b aria-label="${s.i + 1}. soru, toplam ${n}">${s.i + 1}/${n}</b></header>
  <section class="qz-card ts-q"><p class="qz-meta"><span class="ts-dot" style="--c:${subjColor(q.subject)}"></span>${esc(q.exam)} · ${esc(q.subject)} · ${esc(q.topic)}</p><p class="qz-text">${esc(q.q)}</p>
    ${qzChoices(q.choices, cv ? { answer: q.answer, mine: p, n: q.n } : { act: 'ts-pick' })}
    ${cv ? `<div class="ts-res"><p class="qz-big ${ok ? 'win' : 'lose'}" role="status">${ok ? ['Doğru!', 'Bravo, doğru!', 'Evet, doğru!'][s.i % 3] : p < 0 ? 'Doğru cevap ' + QZ_L[q.answer] : 'Yanlış. Doğru cevap ' + QZ_L[q.answer]}</p>
      <p class="qz-expl"><strong>Çözüm:</strong> ${esc(q.expl)}</p>
      ${ok || isTeacher() ? '' : `<div class="ts-nd"><p id="ts-ndh">${p < 0 ? 'Neden yapamadın?' : 'Neden yanlış oldu?'}</p><div class="chips" role="group" aria-labelledby="ts-ndh">${REASONS.map((r, i) => { const on = s.nd && s.nd[s.i] === i; return `<button class="fchip${on ? ' on' : ''}" data-act="ts-neden" data-r="${i}" aria-pressed="${on}">${esc(r)}</button>`; }).join('')}</div></div>`}
      <div class="ts-acts">${slug ? `<a class="fchip" href="#/konu/${encodeURIComponent(slug)}">${I.book}Konu özeti</a>` : ''}${sim ? `<a class="fchip" href="#/lab/${sim.yol}">${I.flask}Deneyi aç</a>` : ''}
        ${ok ? '' : `<button class="fchip" data-act="ts-not">${I.pen}Yanlış defterine ekle</button>`}<button class="fchip" data-act="ts-ai">${I.spark}${mAd()} anlatsın</button><button class="fchip" data-act="ts-sor">${I.share || I.send}Arkadaşına sor</button>${tsSinif() ? `<button class="fchip" data-act="ts-hoca">${I.chat}Hocana sor</button>` : ''}${Cloud.uid && sosVar() ? '<button class="fchip" data-act="ts-hata">Hata bildir</button>' : ''}</div></div>` : ''}</section>
  <div class="ts-foot">${cv ? `<button class="btn primary" data-act="ts-next">${s.i + 1 < n ? 'Sonraki soru' : 'Sonucu gör'}</button>` : `<button class="btn" data-act="ts-bos">Bilmiyorum, çözümü göster</button>${aktTestBtn()}${s.i && s.key !== 'gun' ? '<button class="btn" data-act="ts-bitir">Testi bitir</button>' : ''}`}</div>`;
}
function tsEnd(cik){
  const s = TS.s, m = s.r.length, d = s.r.filter(Boolean).length, konu = {}, yan = [];
  s.r.forEach((r, i) => { const q = tsQ(s.ids[i]); if (!q) return; const k = konu[tsKey(q)] = konu[tsKey(q)] || { q, n: 0, d: 0 }; k.n++; k.d += r; if (!r) yan.push([q, s.p[i]]); });
  const sn = m ? Math.round(s.ms / m / 1000) : 0, or = m ? d / m : 0, gun = s.key === 'gun';
  const soz = or === 1 ? 'Hepsi doğru, tebrikler!' : or >= .8 ? 'Çok iyi gidiyorsun.' : or >= .5 ? 'Fena değil. Yanlışların aşağıda, bir göz at.' : 'Sorun değil, yanlış yaptığın yer öğreneceğin yerdir.';
  return `${tsBack(cik, 'Geri')}<section class="qz-res big ${or >= .5 ? 'win' : ''}">${mascotSVG(or >= .5 ? 'happy' : 'ok', 72)}<div><p class="qz-big">${d}/${m} doğru</p><p>${soz}${sn && sn < 600 && s.ms ? ` Soru başına ortalama ${sn} saniye.` : ''}${gun ? ' Yarın 5 yeni soru gelecek.' : ''}</p></div></section>
  <div class="row ts-son">${gun ? '<a class="btn primary" href="#/test/karisik">Devam et: karışık test</a>' : s.key.charAt(0) === '=' ? '<a class="btn primary" href="#/test/karisik">Sen de test çöz</a>' : `<button class="btn primary" data-act="ts-tekrar">${s.key === 'yanlis' ? 'Kalan yanlışlar' : 'Yeni sorular'}</button>`}
    ${m ? `<button class="btn" data-act="ts-yolla">${I.share || I.send}Aynı soruları arkadaşına gönder</button>` : ''}</div>
  ${m ? `<section class="block"><div class="block-head"><h2>Konulara göre</h2></div><ul class="ts-kl">${Object.keys(konu).sort((a, b) => konu[a].d / konu[a].n - konu[b].d / konu[b].n).map(k => { const x = konu[k], slug = tsOzet(x.q);
    return `<li class="ts-k"><span><strong>${esc(x.q.topic)}</strong><span>${esc(x.q.subject)}, ${x.d}/${x.n} doğru</span></span>${x.d < x.n ? (slug ? `<a class="btn sm" href="#/konu/${encodeURIComponent(slug)}">Özet</a>` : '') + (s.key === k ? '' : `<a class="btn sm" href="#/test/${encodeURIComponent(k)}">Çöz</a>`) : ''}</li>`; }).join('')}</ul></section>` : ''}
  ${yan.length ? `<section class="block"><div class="block-head"><h2>Yanlışların ve boşların</h2></div>${yan.map(([q, p]) => `<details class="ts-w"><summary>${esc(q.q)}</summary>${qzChoices(q.choices, { answer: q.answer, mine: p, n: q.n })}<p class="qz-expl"><strong>Çözüm:</strong> ${esc(q.expl)}</p></details>`).join('')}<p class="hint">Bunlar birkaç gün sonra yeniden sorulacak.</p></section>` : ''}`;
}
/* "Soru çöz" sayfasında ve Bugün'de aynı kart; dosyalar yüklenmeden de çizilir */
function tsCard(){
  const T = DB.d.test, d = T && T.d && T.d.day === dayKey() ? T.d : null, m = d ? d.r.length : 0, ok = d ? d.r.filter(Boolean).length : 0, bitti = d && m >= d.ids.length;
  return `<a class="qz-today ts-today${bitti ? '' : ' open'}" href="#/test/gun"><span class="qz-ic ts-ic">${I.quiz}</span><span class="qz-tb"><strong>Bugünün 5 sorusu</strong><span>${bitti ? `Bitti: ${ok} doğru${m - ok ? `, ${m - ok} yanlış ya da boş` : ''}. Yarın yenisi gelir.` : m ? `${m} soru çözdün, ${d.ids.length - m} kaldı.` : isTeacher() ? 'Her gün değişir, tahtada birlikte çözebilirsiniz.' : 'Programına ve yanlışlarına göre seçilir, 5 dakika sürer.'}</span><span class="ts-bar" aria-hidden="true">${[0, 1, 2, 3, 4].map(i => `<i class="${d && d.r[i] != null ? (d.r[i] ? 'ok' : 'bad') : ''}"></i>`).join('')}</span></span>${I.next}</a>`;
}

/* ---------- olaylar ---------- */
/* öğrencinin sınıfı varsa soruyu hocasına da gönderebilir */
const tsSinif = () => Cloud.uid && !isTeacher() && sosVar('forum') ? Cloud.school.find(m => m.role === 'student' && m.class_id) : null;
const SORU_HATA = ['Doğru cevap yanlış', 'Soru hatalı ya da eksik', 'Çözümü hatalı', 'Yazım hatası var', 'Başka bir şey'];
function soruHata(q){
  const box = openSheet('Hata bildir', `<p class="m-body quote">${esc(q.q.slice(0, 220))}</p><div class="opts">${SORU_HATA.map((t, i) => `<label class="opt"><input type="radio" name="sh" value="${t}"${i ? '' : ' checked'}><span><strong>${t}</strong></span></label>`).join('')}</div><textarea id="sh-t" rows="2" maxlength="300" placeholder="Doğrusunu biliyorsan yaz"></textarea><div class="row"><button class="btn primary" id="sh-go">Gönder</button></div>`);
  $('#sh-go', box).addEventListener('click', e => isYap(e.currentTarget, async () => { await Cloud.rpc('q_report', { p_qid: q.id.split(':').slice(0, 2).join(':'), p_src: 'banka', p_reason: (box.querySelector('input[name="sh"]:checked') || {}).value || '', p_note: $('#sh-t', box).value.trim(), p_q: (q.q + ' [' + q.id + ']').slice(0, 1200) }); closeSheet(); toast('Teşekkürler, soruya bakacağız.'); }));
}
const tsCur = () => TS.s && !tsBitti(TS.s) ? tsQ(TS.s.ids[TS.s.i]) : null;
VIEWS.test = testView;
Object.assign(ACT, {
  'ts-reload': () => { TS.err = ''; tsBoot(true); render(); },
  'ts-n': el => { ts().n = +el.dataset.n; DB.save(); render(); },
  'ts-x': el => { ts().x = el.dataset.x; DB.save(); render(); },
  'ts-pick': el => tsAnswer(+el.dataset.i),
  'ts-bos': () => tsAnswer(-1),
  'ts-next': () => tsNext(),
  'ts-bitir': () => { TS.s.son = 1; tsKeep(); tsPaint(); window.scrollTo(0, 0); },
  'ts-tekrar': () => { tsStart(TS.s.key); tsPaint(); window.scrollTo(0, 0); },
  'ts-not': el => {
    const q = tsCur(); if (!q) return;
    // neden notun içine taşınır; analizde iki kez sayılmasın
    const s = TS.s, r = s.nd && s.nd[s.i], n = newNote('wrong', { title: q.topic, body: qzWrongText(q.q, q.choices, q.answer, q.expl), subject: q.subject, topic: q.topic, reason: r == null ? '' : REASONS[r] });
    if (r != null) ynYaz(tsKey(q), r, -1); (s.nt = s.nt || {})[s.i] = n.id; tsKeep(); DB.save(); ntSave(n, true);
    el.disabled = true; el.innerHTML = I.pen + 'Eklendi'; toast('Yanlış defterine eklendi, yarın tekrar soracağım.');
  },
  'ts-ai': () => { const q = tsCur(); if (!q) return; if (!AI.ready()){ aiNeed(); return; }
    ui.askDraft = 'Bu sorunun çözümünü göster; adım adım, anlayacağım biçimde anlat:\n' + qzWrongText(q.q, q.choices, q.answer, ''); go('#/asistan/sor'); },
  'ts-hata': () => { const q = tsCur(); if (q) soruHata(q); },
  'ts-hoca': () => { const q = tsCur(), m = tsSinif(); if (!q || !m) return; if (!SC.data[m.institution_id]) scLoad(m.institution_id); sfYaz({ inst: m.institution_id, cls: m.class_id, kind: 'soru', title: q.topic, subject: q.subject, body: `${q.q}\n${q.choices.map((c, i) => QZ_L[i] + ') ' + c).join('\n')}\n\nTakıldığım yer: `, bitti: () => {} }); },
  'ts-sor': () => { const q = tsCur(); if (q) qzShare(`${q.q}\n${q.choices.map((c, i) => QZ_L[i] + ') ' + c).join('\n')}\n\nCevabını Ders Özetim'de kontrol et: ${qzLink('#/test/=' + q.id)}`); },
  'ts-yolla': () => { const s = TS.s, d = s.r.filter(Boolean).length; qzShare(`Ders Özetim'de ${s.r.length} soruda ${d} doğru yaptım. Aynı soruları sen de dene: ${qzLink('#/test/=' + s.ids.slice(0, s.r.length).join(','))}`); }
});
document.addEventListener('keydown', e => {
  if (route.page !== 'test' || !$('#ts .ts-q') || sheetEl || e.ctrlKey || e.metaKey || e.altKey || /input|textarea|select/i.test(e.target.tagName || '')) return;
  const s = TS.s, k = 'abcde'.indexOf(e.key.toLowerCase()), n = k >= 0 && e.key.length === 1 ? k : '12345'.indexOf(e.key);
  if (s.p[s.i] == null){ if (n >= 0 && e.key.length === 1){ e.preventDefault(); tsAnswer(n); } }
  else if (e.key === 'ArrowRight' || (e.key === 'Enter' && !/^(a|button)$/i.test(e.target.tagName || ''))){ e.preventDefault(); tsNext(); }
});
/* biten testten çıkınca unut; aynı sayfaya dönünce yeni sorular gelsin */
window.addEventListener('hashchange', () => { if (TS.s && tsBitti(TS.s) && (route.page !== 'test' || route.arg !== TS.s.key)){ TS.s = null; tsKeep(); } TS.t0 = Date.now(); });
