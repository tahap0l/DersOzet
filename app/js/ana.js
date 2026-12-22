/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 *
 * ana.js: Bugün sayfasının yan sütunu (telefonda görevlerin altına iner).
 *  - Günün soruları: kişiye özel 5 soru ile herkese aynı yarış sorusu tek kartta.
 *  - Gelişim: bu haftanın çalışması, hedefe kalan yol ve deneme netleri; geniş ekranda görevlerin altında son yarım yılın takvimi.
 * Bütün sayılar öğrencinin kendi kayıtlarından gelir; kayıt yoksa kart ne yapılacağını söyler.
 */
'use strict';

/* ---------- günün soruları ---------- */
const gsSatir = o => `<a class="gs-r${o.s ? ' ' + o.s : ''}" href="${o.h}"><span class="gs-i" aria-hidden="true">${o.ic}</span><span class="gs-b"><strong>${o.ad}</strong><span>${o.alt}</span>${o.ek || ''}</span>${o.go ? `<span class="gs-g">${o.go}</span>` : I.next}</a>`;
function soruKart(){
  const T = DB.d.test, d = T && T.d && T.d.day === dayKey() ? T.d : null, m = d ? d.r.length : 0, ok = d ? d.r.filter(Boolean).length : 0, bitti = !!d && m >= d.ids.length, y = typeof qzGun === 'function' ? qzGun() : null;
  const bes = gsSatir({ h: '#/test/gun', s: bitti ? 'bitti' : 'acik', ic: bitti ? I.check : I.quiz, ad: 'Sana özel 5 soru', alt: bitti ? `${ok} doğru${m - ok ? `, ${m - ok} yanlış ya da boş` : ''}. Yarın yenisi gelir.` : m ? `${m} soru çözdün, ${d.ids.length - m} kaldı.` : 'Programına ve yanlışlarına göre seçilir, 5 dakika sürer.',
    ek: `<span class="ts-bar" aria-hidden="true">${[0, 1, 2, 3, 4].map(i => `<i class="${d && d.r[i] != null ? (d.r[i] ? 'ok' : 'bad') : ''}"></i>`).join('')}</span>`, go: bitti ? '' : m ? 'Devam et' : 'Başla' });
  return `<section class="block gs"><div class="block-head"><h2>Günün soruları</h2>${bitti && y && y.bitti ? '<span class="hint">ikisi de tamam</span>' : ''}</div>${bes}${y ? gsSatir(y) : ''}${y && y.du ? '<button class="link sm" data-act="du-open">Arkadaşını düelloya çağır</button>' : ''}</section>`;
}

/* ---------- gelişim ---------- */
function gelHafta(){
  const v = haftaVeri(thisWeek()), f = v.dk - v.odk, bug = dayKey(), bos = !v.dk && !v.oncVar;
  return `<section class="block ge"><div class="block-head"><h2>Bu hafta</h2><a class="link sm" href="#/hafta/${v.wk}">Ayrıntı</a></div>
    <p class="ge-b"><strong>${fmtMin(v.dk)}</strong><span>${!v.oncVar ? 'çalışma' : f ? `<span class="delta ${f > 0 ? 'up' : 'down'}">${f > 0 ? '+' : '-'}${fmtMin(Math.abs(f))}</span>geçen haftanın aynı gününe göre` : 'geçen haftanın aynı günüyle eşit'}</span></p>
    ${grSutun(v.g.map((x, i) => ({ ad: x.ad, alt: DAYS_S[i], v: x.dk, on: x.k === bug, tip: `${x.ileri ? 'Henüz gelmedi' : fmtMin(x.dk)}|${x.ad}, ${fmtDay(fromKey(x.k))}` })), { ad: 'Bu hafta gün gün çalışma', dk: true, soluk: true, boy: 104, tablo: false, ref: { v: v.hedef, ad: 'hedef ' + fmtMin(v.hedef) } })}
    ${bos ? '<p class="hint">Odak sayacıyla ya da kronometreyle çalıştıkça sütunlar dolar.</p>' : `<ul class="ge-s"><li><strong>${v.soru}</strong>soru</li><li><strong>${v.bitti.length}${v.ts.length ? '/' + v.ts.length : ''}</strong>görev</li><li><strong>${v.aktif}/${v.say}</strong>çalıştığın gün</li></ul>`}</section>`;
}
function gelHedef(){
  const g = hdG(), ex = myExams().length; if (!g && !ex) return `<section class="block ge"><div class="block-head"><h2>Hedefin ve netlerin</h2></div><p>Bölümünü seç, denemeni ekle; hedefe ne kadar kaldığını her gün burada gör.</p><div class="row"><a class="btn sm primary" href="#/hedef">Hedef seç</a><button class="btn sm" data-act="ex-new">Deneme ekle</button></div></section>`;
  if (!g) return `<a class="card-link ge-l" href="#/hedef">${I.target}<span><strong>Hedef bölümünü seç</strong><span>Netlerinle arasındaki farkı gösterelim.</span></span>${I.next}</a>`;
  const N = hdNet(g.t), P = hdPlan(g.t, N.n, g.m || 0, g.kap), var1 = P.puan != null && !!g.m, yol = var1 ? Math.max(0, Math.min(100, Math.round((P.puan - P.taban) / (g.m - P.taban) * 100))) : 0;
  return `<section class="block ge"><div class="block-head"><h2>Hedefin</h2><a class="link sm" href="#/ilerleme/hedef">Ayrıntı</a></div><p class="ge-a"><strong>${esc(g.b)}</strong><span>${esc(g.u)}</span></p>
    ${var1 ? `<div class="hd-yol" role="img" aria-label="Hedef puana giden yolun yüzde ${yol} kadarı tamam"><i style="width:${yol}%"></i></div><p class="ge-p"><span>Tahminin <strong>${Math.round(P.puan)}</strong></span><span>${P.fark <= 0 ? 'hedefin içindesin' : `kalan <strong>${Math.ceil(P.fark)} puan</strong>`}</span><span>Taban <strong>${Math.round(g.m)}</strong></span></p>`
      : g.m ? `<p class="hint">Taban puanı ${Math.round(g.m)}. ${ex ? 'Tahmin için hem TYT hem alan denemesi gerekiyor.' : 'Deneme ekleyince sana ne kadar kaldığını burada görürsün.'}</p><div class="row"><button class="btn sm primary" data-act="ex-new">Deneme ekle</button></div>` : '<p class="hint">Bu programın taban puanı yok.</p>'}</section>`;
}
function gelDeneme(){
  const l = Object.keys(EXAM_DEF).map(s => ({ s, l: examsOf(s) })).filter(x => x.l.length).sort((a, b) => b.l[0].on.localeCompare(a.l[0].on)).slice(0, 2); if (!l.length) return '';
  return `<section class="block ge"><div class="block-head"><h2>Deneme netlerin</h2><a class="link sm" href="#/ilerleme/deneme">Ayrıntı</a></div>${l.map(({ s, l }) => { const a = l[0], b = l[1], f = b ? a.total - b.total : 0; return `<div class="ge-d"><p class="ge-b"><strong>${fmtNet(a.total)}</strong><span>${b ? `<span class="delta ${f >= 0 ? 'up' : 'down'}">${f >= 0 ? '+' : ''}${fmtNet(f)}</span>` : ''}${SET_NAME[s]} neti, ${trDate(a.on)}</span></p>${b ? lineChart(l.slice(0, 6), s, true) : '<p class="hint">İkinci denemeden sonra gidişatın burada çizilir.</p>'}</div>`; }).join('')}</section>`;
}
function gelTakvim(){
  const n = 26, bas = addDays(mondayOf(new Date()), -7 * (n - 1)), st = streakInfo(); let h = '', gun = 0;
  for (let i = 0; i < n * 7; i++){ const d = addDays(bas, i); h += ytKare(d, 'sure'); if ((DB.d.stats.days[dayKey(d)] || {}).focus) gun++; }
  return `<section class="block ge ge-w"><div class="block-head"><h2>Son ${n} hafta</h2><a class="link sm" href="#/ilerleme/analiz">Bütün yıl</a></div><div class="yt ge-t" style="--n:${n}" role="img" aria-label="Son ${n} haftada ${gun} gün çalıştın">${h}</div>
    <p class="hint">${gun ? `${gun} gün çalıştın.${st.cur > 1 ? ` Serin ${st.cur} gün.` : ''}${st.best > st.cur && st.best > 1 ? ` En uzun serin ${st.best} gün.` : ''}` : 'Çalıştığın her gün bir kare dolar.'}</p></section>`;
}
const gelisim = () => kmpKart() + ktpKart() + gelHafta() + gelHedef() + gelDeneme();
