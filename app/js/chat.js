/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 *
 * chat.js: Asistan > Soru sor. Öğrenci yapay zekâya (Kebelek) yazıyla ya da sorunun
 * fotoğrafını çekerek soru sorar; cevap yazılırken ekrana akar. Sohbet bu cihazda saklanır.
 */
'use strict';

const CH_PHOTO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.6l1.3-2h5.2l1.3 2h1.6A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5Z"/><circle cx="12" cy="12.5" r="3.5"/></svg>';
const CH = { msgs: null, img: null, busy: false, ctrl: null, think: false, photos: new Map() };
const chHint = () => !isTeacher() && !!DB.d.ai.hint;
/* fotoğraflı sorunun cevabı yanlış defterine eklenebilir (giriş yapmışsa) */
function chCanSave(i){ const u = CH.msgs[i - 1]; return !!(Cloud.uid && u && u.role === 'user' && (u.thumb || CH.photos.has(CH.msgs[i].at))); }
const chKey = () => 'dersozetim.chat.' + (Cloud.uid || 'yerel');
function chLoad(){
  if (CH.msgs && CH.owner === chKey()) return;
  CH.owner = chKey();
  try { CH.msgs = JSON.parse(localStorage.getItem(chKey()) || '[]'); } catch(e){ CH.msgs = []; }
  if (!Array.isArray(CH.msgs)) CH.msgs = [];
}
function chSave(){
  // en fazla 40 mesaj; yalnızca son 6 fotoğrafın küçük hâli saklanır
  let imgs = 0;
  const keep = CH.msgs.slice(-40).map(m => Object.assign({}, m, { pending: false })).reverse().map(m => { if (m.thumb && ++imgs > 6) { const c = Object.assign({}, m); delete c.thumb; c.hadImg = true; return c; } return m; }).reverse();
  CH.msgs = keep;
  try { localStorage.setItem(chKey(), JSON.stringify(keep)); } catch(e){ try { localStorage.setItem(chKey(), JSON.stringify(keep.map(m => { const c = Object.assign({}, m); delete c.thumb; return c; }))); } catch(_){} }
}

/* ---------- yanıt biçimi: hafif markdown ve LaTeX'i düz yazıya çevirme ---------- */
function texLite(t){
  let s = String(t || '');
  s = s.replace(/\$\$([\s\S]+?)\$\$/g, '$1').replace(/\\\[([\s\S]+?)\\\]/g, '$1').replace(/\\\(([\s\S]+?)\\\)/g, '$1').replace(/\$([^$\n]{1,200})\$/g, '$1');
  for (let i = 0; i < 4; i++) s = s.replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, (m, a, b) => (/^[\w.]+$/.test(a) ? a : '(' + a + ')') + '/' + (/^[\w.]+$/.test(b) ? b : '(' + b + ')'));
  s = s.replace(/\\sqrt\[(\d)\]\{([^{}]*)\}/g, (m, n, x) => (n === '3' ? '∛' : n + '√') + '(' + x + ')').replace(/\\sqrt\{([^{}]*)\}/g, (m, x) => /^\w+$/.test(x) ? '√' + x : '√(' + x + ')');
  s = s.replace(/\\text\{([^{}]*)\}/g, '$1').replace(/\\mathrm\{([^{}]*)\}/g, '$1').replace(/\\(left|right)/g, '').replace(/\\[,;!]/g, ' ');
  const sym = { cdot: '·', times: '×', div: '÷', le: '≤', leq: '≤', ge: '≥', geq: '≥', neq: '≠', ne: '≠', approx: '≈', pm: '±', infty: '∞', pi: 'π', alpha: 'α', beta: 'β', gamma: 'γ', theta: 'θ', lambda: 'λ', mu: 'μ', Delta: 'Δ', delta: 'δ', omega: 'ω', sigma: 'σ', Omega: 'Ω', rightarrow: '→', Rightarrow: '⇒', to: '→', degree: '°', circ: '°', angle: '∠', perp: '⊥', parallel: '∥', in: '∈', cup: '∪', cap: '∩', emptyset: '∅', sum: 'Σ', int: '∫' };
  s = s.replace(/\\([A-Za-z]+)/g, (m, w) => sym[w] != null ? sym[w] : w);
  s = s.replace(/\^\{([^{}]*)\}/g, (m, x) => /^-?\d+$/.test(x) ? toSupS(x) : '^(' + x + ')').replace(/\^(-?\d)/g, (m, x) => toSupS(x)).replace(/_\{([^{}]*)\}/g, '_$1');
  return s;
}
const toSupS = x => String(x).split('').map(c => ({ '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' })[c] || c).join('');
function mdLite(t){
  const inline = x => x.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/__([^_]+)__/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>');
  const lines = esc(texLite(t)).split('\n'), out = [];
  let list = null;
  const close = () => { if (list){ out.push(`</${list}>`); list = null; } };
  lines.forEach(raw => {
    const l = raw.replace(/\s+$/, '');
    let m;
    if ((m = l.match(/^\s*[-*•]\s+(.*)$/))){ if (list !== 'ul'){ close(); out.push('<ul>'); list = 'ul'; } out.push('<li>' + inline(m[1]) + '</li>'); return; }
    if ((m = l.match(/^\s*(\d+)[.)]\s+(.*)$/))){ if (list !== 'ol'){ close(); out.push(`<ol start="${m[1]}">`); list = 'ol'; } out.push('<li>' + inline(m[2]) + '</li>'); return; }
    close();
    if (!l.trim()) return;
    if ((m = l.match(/^#{1,6}\s+(.*)$/))){ out.push('<h4>' + inline(m[1]) + '</h4>'); return; }
    if (/^\s*(-{3,}|\*{3,})\s*$/.test(l)) return;
    out.push('<p>' + inline(l) + '</p>');
  });
  close();
  return out.join('');
}

/* ---------- görüntü: büyükse küçült, JPEG'e çevir ---------- */
async function chImage(file){
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const draw = max => { const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)); const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); return c; };
    return { data: draw(1600).toDataURL('image/jpeg', 0.85), thumb: draw(360).toDataURL('image/jpeg', 0.7) };
  } finally { URL.revokeObjectURL(url); }
}

function chSystem(){
  const p = DB.d.profile, tops = typeof todayTopics === 'function' ? todayTopics() : [];
  const tr = TRACKS[p.track] ? TRACKS[p.track].name : p.track;
  return `Sen ${mAd('sin')}: Ders Özetim uygulamasının yapay zekâ öğretmeni. YKS'ye (TYT ve AYT) hazırlanan bir lise öğrencisine yardım ediyorsun.
Kurallar:
- Her zaman Türkçe yaz. Sade, sıcak ve net ol; gereksiz uzatma.
- Soru çözerken önce sorunun hangi ders ve konudan olduğunu bir cümleyle söyle, sonra çözümü numaralı adımlarla yaz, en sonda "Cevap:" satırında sonucu ver (şıklı soruysa şıkkı da yaz).
- Konu anlatırken kısa paragraflar ve maddeler kullan, mutlaka bir örnek ver.
- Formülleri düz metinle yaz (örnek: a^2 + b^2 = c^2, √x, x/y). LaTeX kullanma.
- Fotoğraftaki yazıyı okuyamıyorsan ya da bir bilgiden emin değilsen bunu açıkça söyle; uydurma.
- Ders dışı konulara kısa cevap ver ve nazikçe derslere dön.
${chHint() ? `- ÖNEMLİ: Öğrenci çözümü hemen görmek istemiyor, kendisi bulmak istiyor. Soru sorduğunda cevabı ve tam çözümü VERME. Konuyu söyle, yalnız ilk adım için tek bir ipucu ver ve onu düşündürecek kısa bir soru sor. Cevabına göre doğruysa sıradaki adıma geç, yanlışsa nerede hata yaptığını göster. Öğrenci "çözümü göster" derse ya da iki kez takılırsa bütün çözümü yaz.
` : ''}${isTeacher() ? `Bu kullanıcı öğrenci değil, dershanede ${p.branch ? p.branch + ' hocası' : 'hoca'}: ${firstName(p.name) || ''} Hoca. Ona meslektaşın gibi konuş; soru çözümü, örnek soru hazırlama, konu anlatım fikri ve sınıf yönetiminde yardım et. Öğrencilere uygun soru isterse zorluk seviyesini ve cevap anahtarını da ver.`
  : `Öğrenci: ${firstName(p.name) || 'öğrenci'}${p.grade ? ', ' + gradeName(p.grade) : ''}, alan: ${tr}, YKS'ye ${daysLeft()} gün var${p.goal && p.goal.dept ? ', hedefi: ' + (p.goal.school ? p.goal.school + ' ' : '') + p.goal.dept : ''}.
${tops.length ? 'Bugünkü konuları: ' + tops.map(t => t.subject + ' - ' + t.name).join(', ') + '.' : 'Bugün programında konu yok.'}`}${typeof calBaglam === 'function' ? calBaglam() : ''}${typeof kcBaglam === 'function' ? kcBaglam() : ''}${CH.ses ? '\nŞu an sesli konuşuyorsunuz: cevabın yüksek sesle okunacak. En çok dört kısa cümle kur; madde işareti, başlık, tablo ve sembol kullanma, formülleri konuşur gibi yaz (örnek: "kuvvet bölü alan"). Uzun çözüm gerekiyorsa önce ana fikri söyle, ayrıntı isteyip istemediğini sor.' : ''}`;
}

function chSuggestions(){
  const tops = typeof todayTopics === 'function' ? todayTopics() : [];
  const out = [], cc = typeof calCur === 'function' && calCur();
  if (cc && cc.k && !isTeacher()) return [`${cc.k} konusunu kısaca anlat`, `Bana ${cc.k} konusundan 3 soru sor`, `${cc.k} sorularında en çok hangi hatalar yapılır?`, 'Fotoğraftaki soruyu adım adım çöz'];
  if (isTeacher()){ const b = DB.d.profile.branch || 'Matematik'; return [`${b} için 5 soruluk kısa bir sınav hazırla, cevap anahtarıyla`, 'Fotoğraftaki soruyu adım adım çöz', `${b} dersinde zor bir konuyu öğrencilere nasıl anlatırım?`, 'Programını yapmayan öğrenciyle nasıl konuşurum?']; }
  if (tops[0]) out.push(`${tops[0].name} konusunu kısaca anlat`);
  out.push('Fotoğraftaki soruyu adım adım çöz');
  if (tops[1]) out.push(`Bana ${tops[1].name} konusundan 3 soru sor`);
  else out.push('Türev nedir? Basit bir örnekle anlat');
  out.push('Paragraf sorularında nasıl hızlanırım?');
  return out;
}

function chMsgHTML(m, i){
  if (m.role === 'user') return `<div class="ch-msg user">${m.thumb ? `<img class="ch-thumb" src="${m.thumb}" alt="Gönderdiğin fotoğraf">` : m.hadImg ? '<span class="hint">[fotoğraf]</span>' : ''}${m.text ? `<p>${esc(m.text)}</p>` : ''}</div>`;
  const body = m.err ? `<p class="err">${esc(m.err)}</p>${m.retry ? `<button class="link sm" data-act="ch-retry">Tekrar dene</button>` : ''}`
    : m.text ? mdLite(m.text) : `<p class="ch-wait"><span class="spinner" aria-hidden="true"></span>${m.thinking ? 'Düşünüyor…' : 'Yazıyor…'}</p>`;
  return `<div class="ch-msg bot" data-i="${i}"><div class="ch-av" aria-hidden="true">${mascotSVG(m.pending ? 'think' : 'ok', 30)}</div><div class="ch-b">${body}${!m.pending && m.text ? `<div class="ch-acts">${chHint() && i === CH.msgs.length - 1 ? '<button class="link sm" data-act="ch-full">Çözümü göster</button>' : ''}${typeof ttsOk === 'function' && ttsOk() ? `<button class="link sm ch-oku" data-act="ch-oku" data-i="${i}">Sesli oku</button>` : ''}<button class="link sm" data-act="ch-copy" data-i="${i}">Kopyala</button>${chCanSave(i) ? (m.saved ? '<span class="hint">Yanlış defterine eklendi</span>' : `<button class="link sm" data-act="ch-wrong" data-i="${i}">Yanlış defterime ekle</button>`) : ''}</div>` : ''}</div></div>`;
}

function askHTML(){
  chLoad();
  const empty = !CH.msgs.length;
  return `<section class="ask">
    <div class="ask-top"><span class="hint" id="ask-q">${esc(AI.quotaText())}</span>${typeof SES_SR !== 'undefined' && SES_SR ? `<button class="fchip ses-ac" data-act="ses-ac">${SES_MIK}Sesli konuş</button>` : ''}${empty ? '' : '<button class="link sm" data-act="ch-new">Yeni sohbet</button>'}</div>
    <div class="ch-log" id="ch-log" aria-live="polite">${empty ? `<div class="ch-empty">${mascotSVG('ok', 64)}<p><strong>Merhaba${DB.d.profile.name ? ' ' + esc(firstName(DB.d.profile.name)) : ''}!</strong> Takıldığın soruyu yaz ya da fotoğrafını çek; adım adım çözelim. Konu anlatmamı da isteyebilirsin.</p>
      <div class="ch-sugs">${chSuggestions().map(s => `<button class="fchip" data-act="ch-sug" data-t="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>` : CH.msgs.map(chMsgHTML).join('')}</div>
    <form class="ch-form" id="ch-f">
      <div class="ch-pic" id="ch-pic"${CH.img ? '' : ' hidden'}>${CH.img ? `<img src="${CH.img.thumb}" alt="Eklenen fotoğraf">` : ''}<button type="button" class="icon-btn sm" data-act="ch-pic-x" aria-label="Fotoğrafı kaldır">${I.close}</button></div>
      <div class="ch-row">
        <label class="icon-btn ch-cam" for="ch-file" title="Sorunun fotoğrafını ekle" aria-label="Sorunun fotoğrafını ekle">${CH_PHOTO}</label>
        <input type="file" id="ch-file" accept="image/*" hidden>${aktBtn('#ch-file', 'ikon')}
        <textarea id="ch-t" rows="1" maxlength="4000" placeholder="Sorunu buraya yaz" aria-label="Sorun"></textarea>
        ${typeof SES_SR !== 'undefined' && SES_SR ? `<button type="button" class="icon-btn ch-mik" data-act="ch-mik" aria-label="Sesle yaz" title="Sesle yaz">${SES_MIK}</button>` : ''}
        <button class="btn primary ch-send" id="ch-send" aria-label="Gönder"${CH.busy ? ' disabled' : ''}>${I.send}</button>
      </div>
      <div class="ch-opts"><label class="ch-think" title="Daha yavaş ama matematik ve fen sorularında daha doğru"><input type="checkbox" id="ch-think"${CH.think ? ' checked' : ''}> Adım adım düşün</label>${isTeacher() ? '' : `
      <label class="ch-think" title="Cevabı hemen söylemez, seni sorularla çözüme götürür"><input type="checkbox" id="ch-hint"${chHint() ? ' checked' : ''}> Önce ipucu ver</label>`}</div>
    </form>
  </section>`;
}

function chPaintLog(scroll){
  const log = $('#ch-log'); if (!log) return;
  log.innerHTML = CH.msgs.map(chMsgHTML).join('');
  const top = $('.ask-top');
  if (top && !$('[data-act="ch-new"]', top)) top.insertAdjacentHTML('beforeend', '<button class="link sm" data-act="ch-new">Yeni sohbet</button>');
  if (scroll !== false) chScroll();
}
document.addEventListener('change', e => { if (e.target.id === 'ch-hint'){ DB.d.ai.hint = e.target.checked; DB.save(); } });
ACT['ch-full'] = () => chSend('Çözümü göster, bütün adımlarıyla anlat.');
function chScroll(){ const last = $('#ch-log .ch-msg:last-child'); if (last) last.scrollIntoView({ block: 'end', behavior: 'smooth' }); }
function chPaintLast(){
  const log = $('#ch-log'); if (!log) return;
  const i = CH.msgs.length - 1, el = log.querySelector(`.ch-msg[data-i="${i}"]`);
  if (el) el.outerHTML = chMsgHTML(CH.msgs[i], i); else chPaintLog();
}

async function chSend(text){
  chLoad();
  if (CH.busy) return;
  text = String(text || '').trim();
  const img = CH.img;
  if (!text && !img) return;
  const km = !img && !CH.ses && typeof komut === 'function' ? komut(text) : null;
  if (km){ CH.msgs.push({ role: 'user', text, at: Date.now() }, { role: 'assistant', text: km.y, at: Date.now() + 1, km: 1 }); const k = $('#ch-t'); if (k){ k.value = ''; k.style.height = ''; } chSave(); chPaintLog(); if (km.git || km.f) setTimeout(() => komutGit(km), 900); return; }
  if (!AI.ready()){ aiNeed(); if (CH.akis) CH.akis('', true, 'Bunun için giriş yapman gerekiyor.'); return; }
  if (img && DB.d.ai.engine !== 'bulut'){ toast('Fotoğraflı soru için Ayarlar\'dan "Ders Özetim yapay zekâsı"nı seç.'); return; }
  const think = !!($('#ch-think') && $('#ch-think').checked);
  CH.think = think;
  const q = text || 'Fotoğraftaki soruyu adım adım çöz.';
  CH.msgs.push({ role: 'user', text: text, thumb: img ? img.thumb : '', at: Date.now() });
  const bot = { role: 'assistant', text: '', pending: true, at: Date.now() };
  CH.msgs.push(bot);
  if (img) CH.photos.set(bot.at, img.data);
  CH.img = null; const pic = $('#ch-pic'); if (pic){ pic.hidden = true; pic.innerHTML = ''; }
  const ta = $('#ch-t'); if (ta){ ta.value = ''; ta.style.height = ''; }
  CH.busy = true; const sb = $('#ch-send'); if (sb) sb.disabled = true;
  chPaintLog();
  const hist = CH.msgs.slice(0, -2).slice(-10).filter(m => (m.text || m.thumb || m.hadImg) && !m.err && !m.km).map(m => ({ role: m.role, content: m.role === 'user' ? ((m.thumb || m.hadImg) ? '[Fotoğraflı bir soru gönderdi] ' : '') + (m.text || '') : m.text }));
  const cur = img ? { role: 'user', content: [{ type: 'text', text: q }, { type: 'image_url', image_url: { url: img.data } }] } : { role: 'user', content: q };
  const messages = [{ role: 'system', content: chSystem() }].concat(hist, [cur]);
  let lastPaint = 0;
  try {
    CH.ctrl = new AbortController();
    const txt = await AI.chat(messages, { think, maxTokens: think ? 6000 : 2000, signal: CH.ctrl.signal, onText: (s, th) => {
      bot.text = s; bot.thinking = !!th && !s;
      const now = Date.now(); if (now - lastPaint > 60){ lastPaint = now; chPaintLast(); if (CH.akis && s) CH.akis(s, false); }
    } });
    bot.text = String(txt || bot.text || '').trim() || 'Buna bir cevap üretemedim. Soruyu biraz farklı yazar mısın?';
  } catch(e){
    if (e && e.name === 'AbortError'){ if (!bot.text) bot.err = 'Cevabı durdurdun.'; } else bot.err = aiErrText(e); bot.retry = !/quota|busy_day|not_signed_in/.test(String(e && e.message));
    CH.lastQ = { text, img };
  }
  bot.pending = false; bot.thinking = false; CH.busy = false; CH.ctrl = null; if (CH.akis) CH.akis(bot.text, true, bot.err);
  chSave();
  if ($('#ch-log')){ chPaintLog(); const s2 = $('#ch-send'); if (s2) s2.disabled = false; const qq = $('#ask-q'); if (qq) qq.textContent = AI.quotaText(); }
}

async function chSetImage(file){
  if (!file || !/^image\//.test(file.type)) return;
  try {
    CH.img = await chImage(file);
    const pic = $('#ch-pic');
    if (pic){ pic.hidden = false; pic.innerHTML = `<img src="${CH.img.thumb}" alt="Eklenen fotoğraf"><button type="button" class="icon-btn sm" data-act="ch-pic-x" aria-label="Fotoğrafı kaldır">${I.close}</button>`; }
    const th = $('#ch-think'); if (th && !th.checked) th.checked = true;
    const ta = $('#ch-t'); if (ta) ta.focus();
  } catch(e){ toast('Bu fotoğraf açılamadı. Başka bir fotoğraf dene.'); }
}

function askAfter(){
  chLoad();
  if (DB.d.ai.engine === 'bulut' && Cloud.uid && !AI.quota) AI.refreshQuota().then(() => { const q = $('#ask-q'); if (q) q.textContent = AI.quotaText(); });
  const ta = $('#ch-t');
  if (ta){
    const grow = () => { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 180) + 'px'; };
    ta.addEventListener('input', grow);
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer: fine)').matches){ e.preventDefault(); chSend(ta.value); } });
    ta.addEventListener('paste', e => { const f = Array.from((e.clipboardData && e.clipboardData.files) || []).find(x => /^image\//.test(x.type)); if (f){ e.preventDefault(); chSetImage(f); } });
    if (ui.askDraft){ ta.value = ui.askDraft; ui.askDraft = ''; grow(); ta.focus(); }
  }
  const f = $('#ch-file'); if (f) f.addEventListener('change', () => { const x = f.files && f.files[0]; f.value = ''; chSetImage(x); });
  const form = $('#ch-f'); if (form) form.addEventListener('submit', e => { e.preventDefault(); chSend($('#ch-t').value); });
  if (CH.msgs.length) setTimeout(() => { const log = $('#ch-log .ch-msg:last-child'); if (log) log.scrollIntoView({ block: 'end' }); }, 30);
}

Object.assign(ACT, {
  'ch-sug': el => { const t = el.dataset.t; if (/fotoğraf/i.test(t)){ const f = $('#ch-file'); if (f) f.click(); return; } chSend(t); },
  'ch-new': () => { if (CH.ctrl) CH.ctrl.abort(); CH.msgs = []; CH.busy = false; chSave(); const h = $('.cal-ask'); if (h){ h.innerHTML = askHTML(); askAfter(); } else render(); },
  'ch-wrong': el => chToWrong(Number(el.dataset.i)),
  'ch-pic-x': () => { CH.img = null; const pic = $('#ch-pic'); if (pic){ pic.hidden = true; pic.innerHTML = ''; } },
  'ch-copy': async el => { const m = CH.msgs[Number(el.dataset.i)]; if (!m) return; try { await navigator.clipboard.writeText(texLite(m.text)); toast('Kopyalandı'); } catch(e){ toast('Kopyalanamadı'); } },
  'ch-retry': () => { const bot = CH.msgs[CH.msgs.length - 1]; if (!bot || !bot.err) return; const q = CH.lastQ || {}; CH.msgs.splice(-2, 2); CH.img = q.img || null; chSend(q.text || ''); }
});

/* Kebelek'in çözdüğü soruyu fotoğrafı ve çözümüyle yanlış defterine ekle; aralıklı tekrara girer */
async function chToWrong(i){
  const bot = CH.msgs[i], u = CH.msgs[i - 1]; if (!bot || !u || !Cloud.uid || bot.saving) return;
  bot.saving = true;
  const data = CH.photos.get(bot.at) || u.thumb; if (!data){ bot.saving = false; toast('Fotoğraf bulunamadı.'); return; }
  try {
    const blob = await (await fetch(data)).blob();
    const sol = texLite(bot.text).trim(), g = guessTask(sol.slice(0, 300) + ' ' + (u.text || ''));
    const m = libraryMatch([{ text: sol.split('\n')[0].slice(0, 200), subject: g.subject }], libIndex()).tasks[0] || {};
    const n = newNote('wrong', { title: `${mAd('in')} çözdüğü soru`, subject: m.subject || g.subject || '', topic: m.topic || '', body: (`${mAd('in')} çözümü:\n` + sol).slice(0, 20000), paper: 'plain' });
    const path = Cloud.uid + '/' + n.id + '-' + Date.now().toString(36) + '.jpg';
    const { error } = await Cloud.sb.storage.from('notes').upload(path, blob, { contentType: 'image/jpeg', upsert: true });
    if (error) throw error;
    n.image_path = path; NT.urls[path] = { url: data, exp: Date.now() + 3500e3 };
    if (!NT.list) NT.list = (NT.readCache() || {}).list || [];
    ntSave(n, true);
    bot.saved = true; chSave(); chPaintLog();
    toast('Yanlış defterine eklendi. Yarın tekrar soracağım.');
  } catch(e){ toast('Eklenemedi. İnternet bağlantını kontrol et.'); }
  bot.saving = false;
}
/* Bugün sayfasından tek dokunuşla: fotoğrafı seç, Kebelek çözsün */
async function chQuickSolve(file){
  if (!file) return;
  if (!Cloud.uid){ aiNeed(); return; }
  if (DB.d.ai.engine !== 'bulut'){ DB.d.ai.engine = 'bulut'; DB.save(); }
  chLoad();
  try { CH.img = await chImage(file); } catch(e){ toast('Bu fotoğraf açılamadı. Başka bir fotoğraf dene.'); return; }
  CH.think = true;
  go('#/asistan/sor');
  setTimeout(() => { const th = $('#ch-think'); if (th) th.checked = true; chSend(''); }, 120);
}
document.addEventListener('change', e => { if (e.target && e.target.id === 'qs-file'){ const f = e.target.files && e.target.files[0]; e.target.value = ''; chQuickSolve(f); } });
