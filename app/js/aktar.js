/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 *
 * aktar.js: iki cihaz arasında soru, fotoğraf, yazı ve canlı çizim (#/aktar).
 *  - Bir cihaz kare kod gösterir, öteki kamerasıyla okutur. Öteki cihazda hesap açmak gerekmez.
 *  - Kod adresin # kısmındadır, sunucuya gitmez. Kanalın adı ve şifre anahtarı bu koddan türer; her şey AES-GCM ile
 *    şifrelenip gönderilir, sunucuda saklanmaz.
 *  - Olursa iki cihaz doğrudan (WebRTC), olmazsa Supabase'in canlı kanalı üzerinden konuşur.
 *  - Bilgisayardaki "Fotoğraf ekle" düğmeleri telefonu kamera olarak kullanabilir (aktBtn), test sorusu telefonda çözülebilir.
 */
'use strict';
const AKT_IC = I.aktar;
const AKT_H = '23456789ABCDEFGHJKMNPQRSTVWXYZ'; // birbirine karışan harfler (0 O, 1 I L, U) yok
const AKT_YAZ = 6000, AKT_COK = 40, AKT_BOS = 45 * 60000;
const AKT = { kod: '', rol: '', d: '', ben: '', es: null, ch: null, key: null, konu: '', q: Promise.resolve(), gq: Promise.resolve(), par: {}, onay: {}, l: [], pc: null, dc: null, ice: [], rn: 0, ist: null, uzak: null, test: false, testH: '', soru: null, sek: 'al', yeni: false, say: 0, z: {}, at: 0 };
const AKC = { l: [], sil: {}, hist: { undo: [], redo: [] }, pen: null, ze: null, i: 0, at: 0, rf: {} };

const aktVar = () => Cloud.enabled && !!(window.crypto && crypto.subtle);
const aktMasa = () => aktVar() && matchMedia('(hover: hover) and (pointer: fine)').matches; // telefonu kamera olarak kullanma yalnız bilgisayarda önerilir
const aktBagliMi = () => AKT.d === 'bagli';
const aktYalin = () => !DB.d.onboarded || (Cloud.enabled && !Cloud.uid && !DB.d.guest); // hesapsız açılan telefon: menüsüz, yalnız aktarım
const aktKodDuz = s => { const k = String(s || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); return k.length === 10 && [...k].every(h => AKT_H.includes(h)) ? k : ''; };
function aktCihaz(){ const u = navigator.userAgent; return /iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1) ? 'iPad' : /iPhone/.test(u) ? 'iPhone' : /Android/.test(u) ? (/Mobile/.test(u) ? 'Android telefon' : 'Android tablet') : /CrOS/.test(u) ? 'Chromebook' : /Windows/.test(u) ? 'Windows bilgisayar' : /Macintosh/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux bilgisayar' : 'Öteki cihaz'; }
const aktEs = () => AKT.es ? AKT.es.ad : 'Öteki cihaz', aktBek = ms => new Promise(r => setTimeout(r, ms));

/* ---------- şifre ---------- */
async function aktTuret(kod){
  const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(kod), 'PBKDF2', false, ['deriveBits']);
  const b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode('dersozetim/aktar/1'), iterations: 150000 }, k, 384));
  return { konu: Array.from(b.subarray(0, 16), x => ('0' + x.toString(16)).slice(-2)).join(''), key: await crypto.subtle.importKey('raw', b.subarray(16), 'AES-GCM', false, ['encrypt', 'decrypt']) };
}
function aktB64(b){ let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); return btoa(s); }
function aktB64c(s){ const t = atob(s), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return b; }
/* paket: 4 bayt başlık boyu + JSON başlık + varsa dosya */
async function aktSifre(o, ek){
  const h = new TextEncoder().encode(JSON.stringify(o)), b = new Uint8Array(4 + h.length + (ek ? ek.length : 0)), iv = crypto.getRandomValues(new Uint8Array(12)); new DataView(b.buffer).setUint32(0, h.length); b.set(h, 4); if (ek) b.set(ek, 4 + h.length);
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, AKT.key, b)), y = new Uint8Array(12 + c.length); y.set(iv); y.set(c, 12); return aktB64(y);
}
async function aktCoz(s){ const y = aktB64c(s), b = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: y.subarray(0, 12) }, AKT.key, y.subarray(12))), n = new DataView(b.buffer).getUint32(0); return [JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), b.subarray(4 + n)]; }

/* ---------- bağlantı ---------- */
const aktDcAcik = () => !!AKT.dc && AKT.dc.readyState === 'open' && !!AKT.pc && AKT.pc.connectionState === 'connected';
const aktYol = () => aktDcAcik() ? 'dc' : AKT.ch && AKT.ch.state === 'joined' ? 'ch' : '';
/* sırayla gider; büyük paket parçalanır (canlı kanalda bir haber en çok 250 KB) */
function aktGonder(o, ek, yol){ o.u = AKT.ben; const no = AKT.say; return AKT.q = AKT.q.then(() => no === AKT.say ? aktYolla(o, ek, yol) : false).catch(() => false); }
async function aktYolla(o, ek, zor){
  const s = await aktSifre(o, ek), id = Math.random().toString(36).slice(2, 10), no = AKT.say; let yol = zor || aktYol(); if (!yol || (yol === 'ch' && (!AKT.ch || AKT.ch.state !== 'joined'))) return false;
  const boy = yol === 'dc' ? 48000 : 150000, n = Math.ceil(s.length / boy);
  for (let k = 0; k < n; k++){
    if (no !== AKT.say) return false; const p = { i: id, k, n, v: s.slice(k * boy, (k + 1) * boy) };
    if (yol === 'dc'){ while (aktDcAcik() && AKT.dc.bufferedAmount > 6e5) await aktBek(20); if (!aktDcAcik()) return zor ? false : aktYolla(o, ek, 'ch'); AKT.dc.send(JSON.stringify(p)); }
    else { AKT.ch.send({ type: 'broadcast', event: 'a', payload: p }); if (n > 1) await aktBek(80); }
    if (n > 1 && o.id) aktIlerle(o.id, (k + 1) / n);
  }
  return true;
}
/* onay gelene kadar en çok üç kez gönderilir; bağlantı yoksa gelince gider */
function aktKalici(x, o, ek){
  const k = AKT.onay[x.id] = { n: 0, z: 0 }; k.dene = () => {
    clearTimeout(k.z); if (AKT.onay[x.id] !== k) return; if (!aktBagliMi()){ x.d = 'bekliyor'; aktListe(); return; } if (k.n >= 3){ delete AKT.onay[x.id]; x.d = 'gitmedi'; aktListe(); return; }
    k.n++; x.d = 'gidiyor'; x.p = 0; aktListe(); const dc = k.n === 1 && aktDcAcik(); aktGonder(o, ek, dc ? '' : 'ch').then(ok => { clearTimeout(k.z); if (AKT.onay[x.id] !== k) return; if (!ok) k.n--; k.z = setTimeout(k.dene, ok ? (dc ? 7000 : 12000) : 2500); }); };
  k.dene();
}
function aktParca(p){
  if (!p || typeof p.v !== 'string' || typeof p.i !== 'string' || !(p.n > 0 && p.n <= 200) || !(p.k >= 0 && p.k < p.n) || p.v.length > 260000) return; let s = p.v;
  if (p.n > 1){ const x = Object.prototype.hasOwnProperty.call(AKT.par, p.i) ? AKT.par[p.i] : (AKT.par[p.i] = { l: [], s: 0, n: p.n }); x.at = Date.now(); if (x.l[p.k] == null){ x.l[p.k] = p.v; x.s++; } aktGelen(x.s / x.n); if (x.s < x.n) return; delete AKT.par[p.i]; s = x.l.join(''); }
  const no = AKT.say; AKT.gq = AKT.gq.then(() => aktCoz(s)).then(r => { if (no === AKT.say) aktMesaj(r[0], r[1]); }).catch(() => {}); // başka anahtarla gelen ya da bozuk paket yok sayılır
}

/* aynı adla yeni kanal açılabilsin diye eskisinin kalkması beklenir */
async function aktBirak(ch){ if (!ch) return; await Promise.race([Promise.resolve(Cloud.sb.removeChannel(ch)).catch(() => {}), aktBek(1200)]); try { const R = Cloud.sb.realtime; if (R.getChannels().includes(ch)){ ch.teardown(); R._remove(ch); } } catch(e){} }
function aktSifirla(){ // bağlantıyı bırakır; alınanlar listede kalır
  AKT.say++; if (AKT.kod) AKT.son = AKT.kod; Object.values(AKT.z).forEach(clearTimeout); clearInterval(AKT.z.selam); AKT.z = {}; aktRtcKapat(); const ch = AKT.ch; AKT.ch = null; if (ch) AKT.giden = aktBirak(ch);
  Object.values(AKT.onay).forEach(k => clearTimeout(k.z)); AKT.l.forEach(x => { if (AKT.onay[x.id]) x.d = 'gitmedi'; }); Object.assign(AKT, { es: null, d: '', kod: '', rol: '', key: null, par: {}, onay: {}, uzak: null, soru: null, test: false, testH: '', rn: 0, ice: [], q: Promise.resolve(), gq: Promise.resolve() }); if (AKT.sek === 'soru') AKT.sek = 'al'; try { sessionStorage.removeItem('do-aktar'); } catch(e){}
}
async function aktKapat(){ if (AKT.d === 'bagli'){ await Promise.race([aktGonder({ t: 'bay' }), aktBek(600)]); await aktBek(60); } aktSifirla(); }
function aktBas(){ const r = crypto.getRandomValues(new Uint8Array(64)), k = Array.from(r).filter(x => x < 240).slice(0, 10).map(x => AKT_H[x % 30]).join(''); aktSifirla(); aktAc(k, 'ev'); }
async function aktAc(kod, rol, ben){
  aktSifirla(); Object.assign(AKT, { kod, rol, ben: ben || newId(), d: 'hazir', at: Date.now() }); const no = AKT.say; aktCiz();
  if (!aktVar() || !Cloud.sb){ AKT.d = 'hata'; aktCiz(); return; }
  try { const t = await aktTuret(kod); if (no !== AKT.say) return; AKT.key = t.key; AKT.konu = t.konu; } catch(e){ if (no === AKT.say){ AKT.d = 'hata'; aktCiz(); } return; }
  aktHatirla(); aktKanal();
}
const aktHatirla = () => { try { sessionStorage.setItem('do-aktar', JSON.stringify({ kod: AKT.kod, rol: AKT.rol, ben: AKT.ben, at: Date.now() })); } catch(e){} };
async function aktKanal(){
  const no = AKT.say, eski = AKT.ch; AKT.ch = null; if (eski) AKT.giden = aktBirak(eski); await AKT.giden; if (no !== AKT.say || AKT.ch) return;
  const ch = AKT.ch = Cloud.sb.channel('aktar:' + AKT.konu, { config: { presence: { key: AKT.ben }, broadcast: { self: false } } });
  ch.on('broadcast', { event: 'a' }, m => { if (AKT.ch === ch) aktParca(m && m.payload); }).on('presence', { event: 'sync' }, () => { if (AKT.ch === ch) aktVarlik(); })
    .subscribe(s => {
      if (AKT.ch !== ch) return; if (s === 'SUBSCRIBED'){ clearTimeout(AKT.z.tekrar); ch.track({}); if (AKT.rol === 'ev'){ if (AKT.d !== 'bagli'){ AKT.d = AKT.es ? 'koptu' : 'bekle'; aktCiz(); } aktGonder({ t: 'ev', ad: aktCihaz() }, null, 'ch'); } else aktSelamla(); }
      else if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT'){ if (AKT.d !== 'bagli'){ AKT.d = AKT.es ? 'koptu' : 'hata'; aktCiz(); } clearTimeout(AKT.z.tekrar); AKT.z.tekrar = setTimeout(() => { if (AKT.ch === ch && ch.state !== 'joined') aktKanal(); }, 5000); }
    });
}
/* misafir, ev sahibini bulana kadar seslenir */
function aktSelamla(){
  if (AKT.d === 'bagli') AKT.d = 'koptu'; if (!AKT.es && AKT.d !== 'ara'){ AKT.d = 'ara'; aktCiz(); } let n = 0; clearInterval(AKT.z.selam); const git = () => { if (AKT.d === 'bagli' || AKT.d === 'dolu'){ clearInterval(AKT.z.selam); return; } if (++n > 8){ clearInterval(AKT.z.selam); if (!AKT.es){ AKT.d = 'yok'; aktCiz(); } return; } aktGonder({ t: 'selam', ad: aktCihaz() }, null, 'ch'); }; AKT.z.selam = setInterval(git, 1500); git();
}
/* karşıdaki sayfa kapandı mı, ekranı mı kilitlendi */
function aktVarlik(){
  if (!AKT.es || !AKT.ch) return; const v = Object.prototype.hasOwnProperty.call(AKT.ch.presenceState(), AKT.es.id); clearTimeout(AKT.z.varlik); if (v){ if (AKT.d === 'koptu') AKT.rol === 'el' ? aktSelamla() : aktBaglandi(); return; }
  AKT.z.varlik = setTimeout(() => { if (AKT.d === 'bagli' && !aktDcAcik()){ AKT.d = 'koptu'; aktRtcKapat(); aktCiz(); } }, 5000);
}
function aktBaglandi(){
  AKT.d = 'bagli'; AKT.rn = 0; clearInterval(AKT.z.selam); if (AKT.ist && AKT.ist.test){ AKT.ist = null; AKT.test = true; } aktCiz(); Object.values(AKT.onay).forEach(k => { k.n = 0; k.dene(); });
  if (AKC.l.length || AKC.ze) aktGonder({ t: 'cizhep', l: AKC.l.filter(s => !s.canli).map(thPaket), x: Object.keys(AKC.sil).slice(-400), z: AKC.ze ? AKC.ze.id : '' }); if (AKT.ist) aktGonder({ t: 'ist', k: AKT.ist.k, ad: AKT.ist.ad }); aktTest(true); if (AKT.rol === 'ev') setTimeout(aktRtc, 400);
}
/* ekranı kapanan ya da kameraya geçen telefon geri gelince: ölü bağlantı beklenmeden yeniden tanışılır */
function aktUyan(){
  if (!AKT.kod || !AKT.key || document.hidden) return; const uzun = AKT.gz && Date.now() - AKT.gz > 5000; AKT.gz = 0; if (uzun) aktRtcKapat(); if (!AKT.ch) return; if (AKT.ch.state !== 'joined'){ try { Cloud.sb.realtime.connect(); } catch(e){} clearTimeout(AKT.z.tekrar); AKT.z.tekrar = setTimeout(() => { if (AKT.ch && AKT.ch.state !== 'joined') aktKanal(); }, 4000); return; }
  if (uzun || AKT.d === 'koptu') AKT.rol === 'el' ? aktSelamla() : aktGonder({ t: 'ev', ad: aktCihaz() }, null, 'ch');
}
document.addEventListener('visibilitychange', () => { if (document.hidden) AKT.gz = Date.now(); else setTimeout(aktUyan, 500); }); window.addEventListener('online', () => setTimeout(aktUyan, 1200));
setInterval(() => { const n = Date.now(); Object.keys(AKT.par).forEach(k => { if (n - AKT.par[k].at > 6e4){ delete AKT.par[k]; aktGelen(1); } }); if (AKT.kod && n - AKT.at > AKT_BOS){ aktKapat().then(aktCiz); } }, 30000);

/* ---------- doğrudan bağlantı ---------- */
function aktRtcKapat(){ const { pc, dc } = AKT; AKT.pc = AKT.dc = null; AKT.ice = []; clearTimeout(AKT.z.rtc); if (dc) try { dc.close(); } catch(e){} if (pc) try { pc.close(); } catch(e){} }
function aktPc(){
  const pc = AKT.pc = new RTCPeerConnection({ iceServers: (window.DO_CONFIG || {}).iceServers || [] }); pc.onicecandidate = e => { if (e.candidate && AKT.pc === pc) aktGonder({ t: 'rtc', c: { candidate: e.candidate.candidate, sdpMid: e.candidate.sdpMid, sdpMLineIndex: e.candidate.sdpMLineIndex } }, null, 'ch'); };
  pc.onconnectionstatechange = () => { if (AKT.pc !== pc) return; if (pc.connectionState === 'failed' || pc.connectionState === 'closed'){ aktRtcKapat(); if (AKT.rol === 'ev' && AKT.rn < 3) AKT.z.rtc = setTimeout(aktRtc, 8000); } aktUst(); aktVarlik(); }; return pc;
}
function aktDc(dc){ dc.onopen = () => { AKT.dc = dc; aktUst(); }; dc.onclose = () => { if (AKT.dc === dc) AKT.dc = null; aktUst(); }; dc.onmessage = e => { try { aktParca(JSON.parse(e.data)); } catch(x){} }; }
const aktTarif = pc => ({ t: 'rtc', s: { type: pc.localDescription.type, sdp: pc.localDescription.sdp } });
async function aktRtc(){ // ev sahibi başlatır; kurulamazsa her şey canlı kanaldan gitmeye devam eder
  if (!window.RTCPeerConnection || !aktBagliMi() || aktDcAcik()) return; aktRtcKapat(); AKT.rn++; try { const pc = aktPc(); aktDc(pc.createDataChannel('a')); await pc.setLocalDescription(await pc.createOffer()); if (AKT.pc === pc) aktGonder(aktTarif(pc), null, 'ch'); } catch(e){ aktRtcKapat(); }
}
async function aktRtcAl(m){
  try {
    if (m.s && m.s.type === 'offer'){ if (!window.RTCPeerConnection || AKT.rol === 'ev') return; const l = AKT.ice.slice(); aktRtcKapat(); const pc = aktPc(); pc.ondatachannel = e => aktDc(e.channel); await pc.setRemoteDescription(m.s); for (const c of l.concat(AKT.ice.splice(0))) await pc.addIceCandidate(c).catch(() => {}); await pc.setLocalDescription(await pc.createAnswer()); if (AKT.pc === pc) aktGonder(aktTarif(pc), null, 'ch'); }
    else if (m.s && m.s.type === 'answer' && AKT.pc){ await AKT.pc.setRemoteDescription(m.s); for (const c of AKT.ice.splice(0)) await AKT.pc.addIceCandidate(c).catch(() => {}); }
    else if (m.c){ if (AKT.pc && AKT.pc.remoteDescription) await AKT.pc.addIceCandidate(m.c).catch(() => {}); else AKT.ice.push(m.c); }
  } catch(e){ aktRtcKapat(); }
}

/* ---------- gelen haberler ---------- */
const aktYazi = (s, n) => String(s == null ? '' : s).slice(0, n);
function aktMesaj(m, ek){
  if (!m || typeof m.u !== 'string' || m.u === AKT.ben) return; AKT.at = Date.now(); const es = () => { AKT.es = { id: m.u, ad: aktYazi(m.ad, 30) || 'Öteki cihaz' }; };
  if (m.t === 'selam'){ if (AKT.rol !== 'ev') return; if (AKT.es && AKT.es.id !== m.u && AKT.d === 'bagli'){ aktGonder({ t: 'dolu', es: m.u }, null, 'ch'); return; } const yeni = !AKT.es || AKT.es.id !== m.u; es(); aktGonder({ t: 'hos', es: m.u, ad: aktCihaz() }, null, 'ch'); aktRtcKapat(); aktBaglandi(); if (yeni && route.page !== 'aktar' && !AKT.ist && !AKT.test) toast(`${aktEs()} bağlandı.`); return; }
  if (m.t === 'hos'){ if (AKT.rol === 'el' && m.es === AKT.ben){ es(); aktBaglandi(); } return; } if (m.t === 'dolu'){ if (AKT.rol === 'el' && m.es === AKT.ben && !AKT.es){ AKT.d = 'dolu'; aktCiz(); } return; }
  if (m.t === 'ev'){ if (AKT.rol === 'el' && (!AKT.es || AKT.es.id === m.u) && AKT.d !== 'dolu') aktSelamla(); return; } if (!AKT.es || AKT.es.id !== m.u) return;
  if (m.t === 'bay'){ const ad = aktEs(); if (AKT.rol === 'ev'){ aktRtcKapat(); Object.assign(AKT, { es: null, d: 'bekle', uzak: null, test: false }); } else aktSifirla(), AKT.d = 'bitti'; aktCiz(); toast(`${ad} bağlantıyı kesti.`); return; }
  if (AKT.d === 'koptu'){ AKT.d = 'bagli'; aktCiz(); } if (m.t === 'rtc'){ aktRtcAl(m); return; }
  if (m.t === 'onay'){ const x = AKT.l.find(x => x.id === m.id), k = AKT.onay[m.id]; if (k){ clearTimeout(k.z); delete AKT.onay[m.id]; } if (x && x.ben){ x.d = 'gitti'; aktListe(); } return; }
  if (m.t === 'foto' || m.t === 'yazi'){ if (typeof m.id !== 'string' || !/^[\w-]{1,40}$/.test(m.id)) return; aktGelen(1); aktGonder({ t: 'onay', id: m.id }); if (AKT.l.some(x => x.id === m.id)) return; if (m.t === 'yazi'){ aktGeldi({ id: m.id, t: 'yazi', y: aktYazi(m.y, AKT_YAZ) }); return; }
    if (!ek || ek.length < 100 || !/^image\/(jpeg|png|webp|gif)$/.test(m.tur)) return; aktGeldi({ id: m.id, t: 'foto', b: new Blob([ek], { type: m.tur }) }); return; }
  if (m.t === 'ist'){ AKT.uzak = m.k ? { k: aktYazi(m.k, 40), ad: aktYazi(m.ad, 60) } : null; aktUst(); return; }
  if (m.t === 'iste'){ const x = AKT.l.find(x => x.id === m.id && x.t === 'foto'); if (x) aktFotoYolla(x); return; }
  if (m.t === 'soru'){ aktSoruAl(m); return; } if (m.t === 'cevap'){ aktCevapAl(m); return; } if (m.t === 'ciz' || m.t === 'cizhep' || m.t === 'zemin') akcAl(m);
}
/* listeye ekler; bir sayfa fotoğraf bekliyorsa ona verir */
function aktEkle(x){ x.at = Date.now(); if (x.b) x.url = URL.createObjectURL(x.b); AKT.l.unshift(x); AKT.l.splice(AKT_COK).forEach(y => { if (y.url && !(AKC.ze && AKC.ze.id === y.id)) URL.revokeObjectURL(y.url); }); aktListe(); }
function aktGeldi(x){
  aktEkle(x); if (AKC.ze && AKC.ze.bek === x.id) akcZemin(x.id, true); if (x.t === 'foto' && AKT.ist && AKT.ist.cb){ const i = AKT.ist; AKT.ist = null; aktGonder({ t: 'ist', k: '' }); aktPencere(); i.cb(aktDosya(x)); return; }
  if (route.page === 'aktar' || $('#akt')){ if (AKT.sek !== 'al'){ AKT.yeni = true; aktUst(); } } else toast(x.t === 'foto' ? `${aktEs()} fotoğraf gönderdi.` : `${aktEs()} yazı gönderdi.`, { label: 'Aç', fn: () => { AKT.sek = 'al'; go('#/aktar'); } });
}
const aktDosya = x => new File([x.b], 'aktarim.jpg', { type: x.b.type || 'image/jpeg' });

/* ---------- gönderme ---------- */
async function aktFotoGonder(f, sonra){
  if (!f || !/^image\//.test(f.type || 'image/')) return toast('Yalnız fotoğraf ve resim gönderilebilir.'); let b; try { b = await compressImage(f); } catch(e){} if (!b) return toast('Bu fotoğraf açılamadı. Başka bir fotoğraf dene.');
  const x = { id: newId(), t: 'foto', b, ben: 1 }; aktEkle(x); await aktFotoYolla(x); if (sonra) sonra(x);
}
async function aktFotoYolla(x){ aktKalici(x, { t: 'foto', id: x.id, tur: x.b.type }, new Uint8Array(await new Response(x.b).arrayBuffer())); }
function aktYaziGonder(y){ y = y.trim().slice(0, AKT_YAZ); if (!y) return; const x = { id: newId(), t: 'yazi', y, ben: 1 }; aktEkle(x); aktKalici(x, { t: 'yazi', id: x.id, y }); }

/* ---------- telefonu kamera olarak kullanma ---------- */
/* fotoğraf seçilen yerlerin yanına konur; sel: gizli dosya kutusu */
const aktBtn = (sel, tur) => !aktMasa() ? '' : tur === 'opt' ? `<button type="button" class="opt" data-act="akt-foto" data-for="${sel}"><span><strong>Telefonla çek</strong><span>Telefonunda çek, fotoğraf buraya gelsin</span></span></button>` : tur === 'ikon' ? `<button type="button" class="icon-btn" data-act="akt-foto" data-for="${sel}" aria-label="Telefonla çek" title="Telefonla çek">${I.phone}</button>` : `<button type="button" class="btn${tur ? ' ' + tur : ''}" data-act="akt-foto" data-for="${sel}">${I.phone}<span>Telefonla çek</span></button>`;
const aktLink = () => aktVar() ? `<a class="btn" href="#/aktar">${I.phone}${aktMasa() ? 'Telefondan aktar' : 'Bilgisayara aktar'}</a>` : '';
function aktGir(inp, f){ const d = new DataTransfer(); d.items.add(f); inp.files = d.files; inp.dispatchEvent(new Event('change', { bubbles: true })); }
function aktIste(o){ // o: { cb, ad } fotoğraf bekler, { test } soruyu gönderir
  AKT.ist = Object.assign({ k: newId() }, o); if (!AKT.kod || !/^(hazir|bekle|ara|bagli|koptu)$/.test(AKT.d)) aktBas(); else if (aktBagliMi()) aktGonder({ t: 'ist', k: AKT.ist.k, ad: AKT.ist.ad }); aktPencere();
}
function aktIstBitir(){ if (!AKT.ist) return; AKT.ist = null; if (aktBagliMi()) aktGonder({ t: 'ist', k: '' }); else if (AKT.d === 'bekle' && route.page !== 'aktar' && !$('#akt')) aktSifirla(); aktPencere(); }
function aktPencere(){
  let w = $('#akt-pen'); const i = AKT.ist; if (!i){ if (w){ const o = w.odak; w.remove(); if (o && o.isConnected) o.focus({ preventScroll: true }); } return; }
  if (!w){ w = document.createElement('div'); w.id = 'akt-pen'; w.className = 'akt-pen'; w.odak = document.activeElement; w.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="akt-pb" tabindex="-1"><button class="icon-btn" data-act="akt-vaz" aria-label="Vazgeç">' + I.close + '</button><h2 id="akt-pb"></h2><div id="akt-pi"></div></div>'; document.body.appendChild(w); w.addEventListener('click', e => { if (e.target === w) aktIstBitir(); }); w.firstChild.focus({ preventScroll: true }); }
  const b = aktBagliMi(), im = AKT.d + AKT.kod; if (w.dataset.im === im) return; w.dataset.im = im; $('#akt-pb').textContent = b ? `${aktEs()} hazır` : i.test ? 'Soruyu telefonda çöz' : 'Telefonla çek'; $('#akt-pi').innerHTML = b ? `<p>Öteki cihazda <strong>Fotoğraf çek</strong> düğmesi açıldı. Çektiğin fotoğraf buraya gelecek.</p><p class="akt-b"><span class="spinner" aria-hidden="true"></span><span id="akt-gl" role="status">Fotoğraf bekleniyor</span></p>` : aktKare(); aktQr();
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && AKT.ist && $('#akt-pen')){ e.preventDefault(); e.stopPropagation(); aktIstBitir(); } }, true);

/* ---------- soruyu telefonda çözme ---------- */
/* soru.js her çizimde çağırır; doğru cevap ancak işaretlenince gider */
function aktTest(zorla){
  if (!AKT.test || !aktBagliMi() || route.page !== 'test' || !TS.s) return; const s = TS.s; let o;
  if (tsBitti(s)) o = { t: 'soru', bit: 1, ok: s.r.filter(Boolean).length, n: s.r.length };
  else { const q = tsQ(s.ids[s.i]), p = s.p[s.i]; if (!q) return; o = { t: 'soru', i: s.i + 1, n: s.ids.length, m: q.exam + ' · ' + q.subject + ' · ' + q.topic, s: q.subject, q: q.q, c: q.choices, son: s.i + 1 >= s.ids.length ? 1 : 0 }; if (p != null) Object.assign(o, { v: p, a: q.answer, x: q.expl, h: q.n || null }); }
  const h = JSON.stringify(o); if (h === AKT.testH && !zorla) return; AKT.testH = h; aktGonder(o);
}
const aktTestBtn = () => AKT.test && aktBagliMi() ? `<button class="btn" data-act="akt-test" aria-pressed="true">${I.phone}Telefonda açık</button>` : aktMasa() ? `<button class="btn" data-act="akt-test">${I.phone}Telefonda çöz</button>` : '';
function aktTestBitir(){ if (!AKT.test) return; AKT.test = false; AKT.testH = ''; if (aktBagliMi()) aktGonder({ t: 'soru', yok: 1 }); }
function aktSoruAl(m){
  if (m.yok){ AKT.soru = null; if (AKT.sek === 'soru') AKT.sek = 'al'; aktCiz(); return; } const say = x => Number.isInteger(x) ? x : 0; let s;
  if (m.bit) s = { bit: 1, ok: say(m.ok), n: say(m.n) }; else { if (!Array.isArray(m.c) || m.c.length < 2 || m.c.length > 5) return; s = { i: say(m.i), n: say(m.n), son: !!m.son, m: aktYazi(m.m, 160), s: aktYazi(m.s, 40), q: aktYazi(m.q, 6000), c: m.c.map(x => aktYazi(x, 1200)), v: Number.isInteger(m.v) ? m.v : null, a: Number.isInteger(m.a) ? m.a : null, x: aktYazi(m.x, 6000), h: Array.isArray(m.h) ? m.h.map(x => aktYazi(x, 600)) : null }; }
  const ilk = !AKT.soru, baska = AKT.soru && AKT.soru.i !== s.i; AKT.soru = s; if (ilk) AKT.sek = 'soru'; aktCiz(); aktSoruCiz(); if (baska && AKT.sek === 'soru'){ const e = $('#akt-s'); if (e) e.scrollIntoView({ block: 'nearest' }); }
}
function aktSoruCiz(){
  const el = $('#akt-s'), s = AKT.soru; if (!el || !s) return;
  if (s.bit){ el.innerHTML = `<section class="qz-card"><p class="qz-big win">${s.n} soruda ${s.ok} doğru</p><p>Test bitti. Ayrıntısı öteki cihazda açık.</p></section>`; return; } const cv = s.v != null && s.a != null, ok = s.v === s.a;
  el.innerHTML = `<section class="qz-card"><p class="qz-meta"><span class="ts-dot" style="--c:${subjColor(s.s)}"></span>${esc(s.m)}<b class="akt-si">${s.i}/${s.n}</b></p><p class="qz-text">${esc(s.q)}</p>${qzChoices(s.c, cv ? { answer: s.a, mine: s.v, n: s.h } : { act: 'akt-cevap' })}
    ${cv ? `<p class="qz-big ${ok ? 'win' : 'lose'}" role="status">${ok ? 'Doğru!' : (s.v < 0 ? 'Doğru cevap ' : 'Yanlış. Doğru cevap ') + (QZ_L[s.a] || '')}</p><p class="qz-expl"><strong>Çözüm:</strong> ${esc(s.x)}</p><button class="btn primary" data-act="akt-ileri">${s.son ? 'Sonucu gör' : 'Sonraki soru'}</button>` : '<button class="btn" data-act="akt-cevap" data-i="-1">Bilmiyorum, çözümü göster</button>'}</section>`;
}
function aktCevapAl(m){ const s = TS.s; if (!AKT.test || route.page !== 'test' || !s || tsBitti(s) || m.i !== s.i + 1) return; if (m.ileri){ tsNext(); return; } const q = tsQ(s.ids[s.i]); if (q && Number.isInteger(m.c) && m.c >= -1 && m.c < q.choices.length) tsAnswer(m.c); }

/* ---------- canlı çizim ---------- */
const akcOran = i => i === 0 && AKC.ze && AKC.ze.w ? AKC.ze.h / AKC.ze.w : TH_ORAN;
function akcYay(o, s){
  if (o === 'bas'){ s.id = newId(); AKC.i = s.p.length; AKC.at = Date.now(); aktGonder(Object.assign({ t: 'ciz', o }, thAd(s))); }
  if (o === 'sur' && Date.now() - AKC.at > (aktDcAcik() ? 33 : 110)){ const i = AKC.i; AKC.at = Date.now(); AKC.i = s.p.length; aktGonder({ t: 'ciz', o, id: s.id, i, p: s.p.slice(i) }); }
  if (o === 'bit') aktGonder(Object.assign({ t: 'ciz', o }, thAd(s))); if (o === 'ekle') s.forEach(x => { delete AKC.sil[x.id]; aktGonder(Object.assign({ t: 'ciz', o: 'bit' }, thAd(x))); });
  if (o === 'vazgec') aktGonder({ t: 'ciz', o: 'sil', ids: [s.id] }); if (o === 'sil'){ const ids = s.map(x => x.id); ids.forEach(x => { AKC.sil[x] = 1; }); aktGonder({ t: 'ciz', o, ids }); } akcBos();
}
const thAd = s => { const p = thPaket(s); p.tur = p.t; delete p.t; return p; }, akcTemiz = m => thTemiz({ id: m.id, g: m.g, t: m.tur || m.t, c: m.c, w: m.w, p: m.p }, 'es');
function akcParca(s, j){
  const c = AKC.pen && AKC.pen.canvas(s.g); if (!c) return; if (s.t === 'mark'){ if (!AKC.rf[s.g]) AKC.rf[s.g] = requestAnimationFrame(() => { AKC.rf[s.g] = 0; if (AKC.pen) AKC.pen.ciz(s.g); }); return; }
  const g = c.getContext('2d'), k = c.width / PAGE_W; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = s.c; for (; j < s.p.length; j += 3) j ? drawSeg(g, s, j, k, true) : drawDot(g, s, k);
}
const akcHepsi = () => { if (AKC.pen) for (let i = 0; i < TH_SAYFA; i++) AKC.pen.ciz(i); akcBos(); };
const akcBos = () => { const d = $('#akt-cd'); if (d) d.textContent = AKC.l.length || AKC.ze ? '' : 'Çizmeye başla; öteki cihazda anında görünür.'; };
function akcAl(m){
  if (m.t === 'zemin'){ if (m.id) akcZemin(aktYazi(m.id, 40), true); else { AKC.ze = null; if (AKC.pen) AKC.pen.tazele(); akcBos(); } return; }
  if (m.t === 'cizhep'){ const v = new Set(AKC.l.map(s => s.id)); (Array.isArray(m.x) ? m.x : []).forEach(id => { AKC.sil[id] = 1; }); AKC.l = AKC.l.filter(s => !AKC.sil[s.id]); (Array.isArray(m.l) ? m.l.slice(0, 3000) : []).forEach(x => { const s = akcTemiz(x || {}); if (s && !v.has(s.id) && !AKC.sil[s.id]) AKC.l.push(s); }); if (m.z && (!AKC.ze || (AKC.ze.id !== m.z && AKT.rol === 'el'))) akcZemin(aktYazi(m.z, 40), true); akcHepsi(); return; }
  const bul = id => AKC.l.find(s => s.id === id && s.canli);
  if (m.o === 'bas'){ const s = akcTemiz(m); if (!s || AKC.l.some(x => x.id === s.id)) return; AKC.l = AKC.l.filter(x => !x.canli); s.canli = 1; AKC.l.push(s); akcParca(s, 0); akcGoster(s); }
  else if (m.o === 'sur'){ const s = bul(m.id); if (!s || !Array.isArray(m.p) || m.i !== s.p.length || m.p.length % 3 || s.p.length + m.p.length > 9000) return; const p = m.p.map(Number); if (p.some(x => !isFinite(x))) return; const j = s.p.length; s.p.push(...p); akcParca(s, j); }
  else if (m.o === 'bit'){ const s = akcTemiz(m); if (!s) return; delete AKC.sil[s.id]; const i = AKC.l.findIndex(x => x.id === s.id); if (i >= 0) AKC.l[i] = s; else AKC.l.push(s); if (AKC.pen) AKC.pen.ciz(s.g); }
  else if (m.o === 'sil'){ const ids = new Set(Array.isArray(m.ids) ? m.ids : []), sf = new Set(); AKC.l = AKC.l.filter(s => !ids.has(s.id) || !sf.add(s.g)); ids.forEach(x => { if (typeof x === 'string') AKC.sil[x] = 1; }); if (AKC.pen) sf.forEach(i => AKC.pen.ciz(i)); }
  else if (m.o === 'temiz') akcSil(true); akcBos();
}
/* karşıda çizilen yer burada görünür olsun */
function akcGoster(s){
  if (AKC.pen){ if (AKC.pen.cizim || Date.now() - (AKC.gz || 0) < 1500) return; const p = $$('#akt-p .page')[s.g], k = p && p.closest('.pg-sc'); if (!p) return; const a = p.getBoundingClientRect(), b = k.getBoundingClientRect(), y = a.top + s.p[1] / PAGE_W * a.width; if (y < b.top + 10 || y > b.bottom - 20){ AKC.gz = Date.now(); k.scrollTo({ top: k.scrollTop + y - b.top - b.height * .4, behavior: 'smooth' }); } return; }
  const y = document.activeElement && /^(input|textarea)$/i.test(document.activeElement.tagName); if ($('#akt') && AKT.sek === 'al' && !y){ AKT.sek = 'ciz'; aktCiz(); } else if (!$('#akt') && Date.now() - (AKC.ht || 0) > 60000){ AKC.ht = Date.now(); toast(`${aktEs()} çizmeye başladı.`, { label: 'Gör', fn: () => { AKT.sek = 'ciz'; go('#/aktar'); } }); } else if ($('#akt')){ AKT.yeniC = true; aktUst(); }
}
function akcSil(uzak){ AKC.l.forEach(s => { AKC.sil[s.id] = 1; }); AKC.l = []; AKC.hist.undo.length = AKC.hist.redo.length = 0; const k = Object.keys(AKC.sil); if (k.length > 800) k.slice(0, k.length - 800).forEach(x => delete AKC.sil[x]); akcHepsi(); penBarState(); if (!uzak) aktGonder({ t: 'ciz', o: 'temiz' }); }
/* fotoğrafı ilk sayfanın altına koyar: iki cihaz da üstüne çizer */
function akcZemin(id, uzak){
  const x = AKT.l.find(x => x.id === id && x.t === 'foto'); if (!x){ AKC.ze = { id: '', bek: id }; aktGonder({ t: 'iste', id }); return; }
  const im = new Image(); im.onload = () => { AKC.ze = { id, im, w: im.naturalWidth, h: im.naturalHeight }; if (AKC.pen){ AKC.pen.tazele(); akcBos(); } else if ($('#akt') && AKT.sek === 'al'){ AKT.sek = 'ciz'; aktCiz(); } }; im.src = x.url; if (!uzak){ aktGonder({ t: 'zemin', id }); AKT.sek = AKT.soru && AKT.sek === 'soru' ? 'soru' : 'ciz'; }
}
function akcFoto(id){ // sayfada çizim varsa üstüne binmesin
  if (!AKC.l.some(s => !s.g)){ akcZemin(id); if ($('#akt')) aktCiz(); else go('#/aktar'); return; }
  openSheet('Tahtada çizim var', `<p>Fotoğraf ilk sayfaya konur, oradaki çizim silinir.</p><div class="row"><button class="btn primary" data-act="akt-ustune" data-id="${esc(id)}">Sil ve fotoğrafı koy</button><button class="btn" data-act="sheet-close">Vazgeç</button></div>`);
}
/* dolu sayfalar alt alta tek resim olur */
function akcResim(){
  const S = []; for (let i = 0; i < TH_SAYFA; i++) if ((i === 0 && AKC.ze && AKC.ze.im) || AKC.l.some(s => (s.g || 0) === i)) S.push(i); if (!S.length) return Promise.resolve(null);
  const W = Math.min(1600, Math.sqrt(9e6 / S.reduce((t, i) => t + akcOran(i), 0))), c = document.createElement('canvas'); c.width = Math.round(W); c.height = Math.round(S.reduce((t, i) => t + akcOran(i), 0) * c.width); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); let y = 0;
  S.forEach(i => { const h = akcOran(i) * c.width; g.save(); g.beginPath(); g.rect(0, y, c.width, h); g.clip(); g.translate(0, y); if (i === 0 && AKC.ze && AKC.ze.im) g.drawImage(AKC.ze.im, 0, 0, c.width, h); AKC.l.forEach(s => { if ((s.g || 0) === i) drawStroke(g, s, c.width / PAGE_W); }); g.restore(); y += h; }); return new Promise(r => c.toBlob(r, 'image/jpeg', .88));
}
function aktTahta(){
  const el = $('#akt-t'); if (!el) return; if (AKC.pen){ AKC.pen.stop(); AKC.pen = null; } AKT.yeniC = false; if (PAD.tool === 'erase' && !AKC.l.length) PAD.tool = 'pen';
  el.innerHTML = `${penBar()}<div class="akt-tu"><p class="hint" id="akt-cd" role="status"></p><button class="btn sm" data-act="akt-koy">Fotoğraf koy</button><button class="btn sm" data-act="akt-temiz">Temizle</button><button class="btn sm" data-act="akt-kaydet">Kaydet</button></div><div class="pg-sc" tabindex="0" aria-label="Çizim alanı"><div class="pages" id="akt-p">${Array.from({ length: TH_SAYFA }, (_, i) => `<div class="page paper-dots" data-pg="${i}"><canvas></canvas></div>`).join('')}</div></div>`;
  AKC.pen = penStack('aktar', { wrap: $('#akt-p'), pane: true, enCok: 4, enGenis: 1700, hist: AKC.hist, oran: akcOran, strokes: () => AKC.l, set: l => { AKC.l = l; }, silinir: s => !s.canli, arka: (g, i, k) => { if (i === 0 && AKC.ze && AKC.ze.im) g.drawImage(AKC.ze.im, 0, 0, PAGE_W * k, akcOran(0) * PAGE_W * k); }, yay: akcYay }); penBarState(); akcBos();
}

/* ---------- görünüm ---------- */
const aktKodYaz = k => k.slice(0, 5) + ' ' + k.slice(5), aktAdres = () => location.origin + location.pathname + '#/aktar/' + AKT.kod;
function aktQr(){
  $$('.akt-qr').forEach(el => { if (!AKT.kod || el.dataset.k === AKT.kod) return; if (typeof QRK === 'undefined'){ if (!AKT.qy && !Retry.wait('qr')){ AKT.qy = true; loadJS('js/qr.js').then(() => { AKT.qy = false; Retry.ok('qr'); aktQr(); }, () => { AKT.qy = false; Retry.fail('qr', /./, aktQr); }); } return; } el.dataset.k = AKT.kod; el.innerHTML = QRK.svg(aktAdres(), 'Öteki cihazla okutulacak kare kod'); });
}
const aktKare = () => /^(hata)$/.test(AKT.d) ? `<p class="err">Bağlantı kurulamadı. İnternetini kontrol et; gelince kendiliğinden yeniden denenir.</p><button class="btn" data-act="akt-yeni">Tekrar dene</button>` : `<div class="akt-kur"><div class="akt-qr"></div><div><ol><li>Telefonunun ya da tabletinin kamerasını kareye tut.</li><li>Çıkan bağlantıya dokun, iki cihaz bağlansın.</li></ol><p class="akt-b"><span class="akt-n"></span><span role="status">${AKT.d === 'hazir' ? 'Hazırlanıyor…' : 'Öteki cihaz bekleniyor'}</span></p>
    <p class="hint">Kamera bağlantıyı açmıyorsa öteki cihazda Ders Özetim'in menüsünden Cihazlar arası aktar'ı aç ve kodu yaz:</p><p class="akt-kod" aria-label="Kod: ${AKT.kod.split('').join(' ')}">${aktKodYaz(AKT.kod)}</p></div></div>`;
const aktKodForm = () => `<form class="akt-f" id="akt-f" novalidate><input class="input" id="akt-ki" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="14" placeholder="K7QM2 XPD9F" aria-label="Öteki cihazdaki kod"><button class="btn primary">Bağlan</button></form>`;
function aktKurHTML(){
  const y = aktYalin(), gizli = '<p class="hint">Aktarılanlar iki cihaz arasında şifreli gider, sunucuda saklanmaz. Öteki cihazda hesap açman gerekmez.</p>', yeni = y ? '' : '<button class="btn" data-act="akt-yeni">Kareyi bu cihaz göstersin</button>';
  if (AKT.rol === 'el' || AKT.d === 'bitti'){
    if (AKT.d === 'hazir' || AKT.d === 'ara') return '<div class="akt-orta"><span class="spinner" aria-hidden="true"></span><p role="status">Öteki cihaza bağlanıyor…</p></div>';
    const [b, a] = { yok: ['Öteki cihaz bulunamadı', 'Kareyi gösteren sayfa kapanmış olabilir. Orada sayfayı yeniden açıp yeni kareyi okut.'], dolu: ['Bu koda başka bir cihaz bağlı', 'Öteki cihazda bağlantıyı kesip yeni bir kare oluştur.'], bitti: ['Bağlantı kesildi', 'Yeniden bağlanmak için öteki cihazdaki kareyi okut.'], hata: ['Bağlantı kurulamadı', 'İnternetini kontrol et.'] }[AKT.d] || ['', ''];
    return `<div class="akt-orta">${AKT_IC}<h2>${b}</h2><p>${a}</p><div class="row">${AKT.d === 'yok' || AKT.d === 'hata' ? '<button class="btn primary" data-act="akt-tekrar">Tekrar dene</button>' : ''}${yeni}</div></div>${AKT.d === 'bitti' && AKT.l.length ? '<section class="akt-l" id="akt-l"></section>' : ''}`;
  }
  const el = matchMedia('(pointer: coarse)').matches && innerWidth < 700, kod = b => `<section class="block"><h2 class="f-h">${b}</h2>${aktKodForm()}</section>`;
  return el ? `<p>Fotoğrafı telefonunda çek, bilgisayarında açılsın. Tablette çiz, bilgisayarda canlı görün.</p>${kod('Bilgisayarındaki kodu yaz')}<p class="hint">Bilgisayarında Ders Özetim'in menüsünden Cihazlar arası aktar'ı aç. Çıkan kareyi telefonunun kamerasıyla okutabilir ya da altındaki kodu buraya yazabilirsin.</p><details class="block akt-dt"><summary>Kareyi bu cihaz göstersin</summary>${aktKare()}</details>${gizli}`
    : `<p>Fotoğrafı telefonunda çek, burada açılsın. Tablette çiz, burada canlı görün. Soruyu telefonunda çöz.</p><section class="block">${aktKare()}</section>${kod('Kareyi öteki cihaz mı gösteriyor?')}${gizli}`;
}
function aktBagliHTML(){
  const S = (AKT.soru ? [['soru', 'Soru']] : []).concat([['al', AKT.soru ? 'Fotoğraf' : 'Fotoğraf ve yazı'], ['ciz', AKT.soru ? 'Çizim' : 'Canlı çizim']]), el = matchMedia('(pointer: coarse)').matches;
  return `<div class="akt-d" id="akt-d"></div><div id="akt-i"></div><div class="seg akt-sg" role="tablist" aria-label="Aktarım">${S.map(([k, n]) => `<button class="seg-b${AKT.sek === k ? ' on' : ''}" role="tab" aria-selected="${AKT.sek === k}" data-act="akt-sek" data-k="${k}">${n}<i hidden></i></button>`).join('')}</div>
    ${AKT.sek === 'al' ? `<section class="block akt-g"><div class="row">${el ? `<label class="btn primary">${I.camera}Fotoğraf çek<input type="file" accept="image/*" capture="environment" class="sr" data-aktf></label>` : ''}<label class="btn${el ? '' : ' primary'}">${el ? '' : I.camera}Fotoğraf seç<input type="file" accept="image/*" multiple class="sr" data-aktf></label></div>${el ? '' : '<p class="hint">Resmi buraya sürükleyebilir ya da Ctrl+V ile yapıştırabilirsin.</p>'}<form class="akt-f" id="akt-y" novalidate><textarea class="input" rows="1" id="akt-yi" maxlength="${AKT_YAZ}" placeholder="Yazı ya da bağlantı" aria-label="Öteki cihaza yazı"></textarea><button class="btn">Gönder</button></form></section><p class="akt-b" id="akt-gl2" role="status" hidden></p><section class="akt-l" id="akt-l"></section>`
      : `${AKT.sek === 'soru' ? '<div id="akt-s"></div><h2 class="f-h">Karalama</h2>' : ''}<div class="akt-t" id="akt-t" data-pen="aktar"></div>`}`;
}
/* üst satır, istek kartı ve sekme noktaları */
function aktUst(){
  const d = $('#akt-d'); if (d){ const b = aktBagliMi(); d.classList.toggle('kisa', AKT.sek !== 'al'); d.innerHTML = `<span class="akt-n${b ? ' on' : ''}"></span><p><strong>${esc(aktEs())} ${b ? 'bağlı' : 'uykuda'}</strong><span>${!b ? 'Ekranı açılıp sayfaya dönülünce kendiliğinden bağlanır.' : AKT.rol === 'el' ? 'Kareyi sen okutmadıysan bağlantıyı kes.' : aktDcAcik() ? 'Cihazlar doğrudan konuşuyor.' : 'Şifreli bağlantı.'}</span></p><button class="btn sm" data-act="akt-kes">Bağlantıyı kes</button>`; }
  const i = $('#akt-i'), u = AKT.uzak; if (i && i.dataset.k !== (u ? u.k : '')){ i.dataset.k = u ? u.k : ''; i.innerHTML = u ? `<section class="akt-is"><h2>${esc(aktEs())} fotoğraf bekliyor</h2>${u.ad ? `<p>${esc(u.ad)}</p>` : ''}<div class="row"><label class="btn primary">${I.camera}Fotoğraf çek<input type="file" accept="image/*" capture="environment" class="sr" data-aktf></label><label class="btn">Galeriden seç<input type="file" accept="image/*" class="sr" data-aktf></label></div></section>` : ''; }
  $$('.akt-sg [data-k]').forEach(b => { $('i', b).hidden = b.dataset.k === 'al' ? !AKT.yeni : b.dataset.k === 'ciz' ? !AKT.yeniC : true; });
}
const AKT_D = { gidiyor: 'Gönderiliyor', bekliyor: 'Bağlanınca gidecek', gitti: 'Ulaştı', gitmedi: 'Gitmedi' };
function aktKartHTML(x){
  const y = !DB.d.onboarded || aktYalin(), bag = s => esc(s).replace(/https?:\/\/[^\s<]+/g, u => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`), b = (a, n) => `<button class="fchip" data-act="${a}" data-id="${esc(x.id)}">${n}</button>`;
  return `<article class="akt-k" data-id="${esc(x.id)}">${x.t === 'foto' ? `<button class="akt-f1" data-act="akt-buyut" data-id="${esc(x.id)}" aria-label="Fotoğrafı büyüt"><img src="${x.url}" alt="${x.ben ? 'Gönderdiğin fotoğraf' : 'Gelen fotoğraf'}"></button>` : `<p class="akt-m">${bag(x.y)}</p>`}
    <p class="akt-s"></p><div class="chips">${x.t === 'foto' ? b('akt-uste', 'Üstüne çiz') + (y ? '' : b('akt-sor', `${esc(mAd('e'))} sor`) + (Cloud.uid ? b('akt-yanlis', 'Yanlış defterine ekle') : '')) + b('akt-indir', 'İndir') : b('akt-kopya', 'Kopyala') + (y ? '' : b('akt-sor', `${esc(mAd('e'))} sor`))}</div></article>`;
}
function aktListe(){
  const el = $('#akt-l'); if (!el) return; AKT.yeni = false; if (!AKT.l.length){ el.innerHTML = AKT.d === 'bitti' ? '' : `<p class="hint akt-bos">Gönderilen ve gelenler burada görünür. Sayfayı kapatınca silinir; saklamak istediğini ${aktYalin() ? 'indir' : 'defterine ekle ya da indir'}.</p>`; return; } const bos = $('.akt-bos', el); if (bos) bos.remove();
  const v = {}; $$('.akt-k', el).forEach(e => { if (AKT.l.some(x => x.id === e.dataset.id)) v[e.dataset.id] = e; else e.remove(); }); AKT.l.slice().reverse().forEach(x => { if (!v[x.id]){ el.insertAdjacentHTML('afterbegin', aktKartHTML(x)); v[x.id] = el.firstElementChild; } });
  AKT.l.forEach(x => { const s = $('.akt-s', v[x.id]), t = x.ben ? AKT_D[x.d] || '' : 'Geldi', h = `${x.ben ? 'Senden' : esc(aktEs())} · ${new Date(x.at).toLocaleTimeString('tr', { hour: '2-digit', minute: '2-digit' })} · ${t}${x.d === 'gidiyor' && x.p > 0 && x.p < 1 ? ' %' + Math.round(x.p * 100) : ''}${x.d === 'gitmedi' ? ` <button class="link sm" data-act="akt-tekrarla" data-id="${esc(x.id)}">Tekrar dene</button>` : ''}`; if (s.innerHTML !== h) s.innerHTML = h; });
}
function aktIlerle(id, p){ const x = AKT.l.find(x => x.id === id); if (x){ x.p = p; aktListe(); } }
function aktGelen(p){ const t = p < 1 ? `Fotoğraf geliyor, %${Math.round(p * 100)}` : 'Fotoğraf bekleniyor', a = $('#akt-gl'), b = $('#akt-gl2'); if (a) a.textContent = t; if (b){ b.hidden = p >= 1; b.innerHTML = p < 1 ? `<span class="spinner" aria-hidden="true"></span><span>${t}</span>` : ''; } }
function aktCiz(){
  aktPencere(); if (typeof aktTestBtn === 'function' && route.page === 'test'){ const b = $('[data-act="akt-test"]'); if (b && (b.getAttribute('aria-pressed') === 'true') !== (AKT.test && aktBagliMi())) b.outerHTML = aktTestBtn(); }
  const el = $('#akt'); if (!el) return; const bag = /^(bagli|koptu)$/.test(AKT.d) && !!AKT.es, im = bag ? 'b|' + AKT.sek + '|' + !!AKT.soru : ['k', AKT.rol, AKT.d, AKT.kod].join('|');
  if (el.dataset.im !== im){ el.dataset.im = im; if (AKC.pen){ AKC.pen.stop(); AKC.pen = null; } const o = document.activeElement && el.contains(document.activeElement) ? document.activeElement.dataset.k : ''; el.innerHTML = bag ? aktBagliHTML() : aktKurHTML(); if (bag && AKT.sek !== 'al') aktTahta(); if (o){ const b = $(`.akt-sg [data-k="${o}"]`, el); if (b) b.focus({ preventScroll: true }); } aktListe(); }
  aktQr(); if (bag){ aktUst(); if (AKT.sek === 'soru') aktSoruCiz(); }
}
function aktarView(){
  const y = aktYalin(); return `<header class="page-head"><h1>Cihazlar arası aktar</h1></header><div class="akt" id="akt"></div>${y ? '<p class="hint akt-ta">Ders Özetim, YKS\'ye hazırlananlar için ücretsiz bir çalışma uygulaması. <a href="#/bugun">Uygulamayı aç</a></p>' : ''}`;
}
aktarView.after = () => {
  const k = aktKodDuz(route.arg); if (route.arg && !k){ Object.assign(AKT, { rol: 'el' }); if (!aktBagliMi()) AKT.d = 'yok'; } else if (k){ if (AKT.kod !== k && !(AKT.d === 'bitti' && AKT.son === k)) aktAc(k, 'el'); } else if (!AKT.kod || (AKT.rol === 'el' && !/^(bagli|koptu)$/.test(AKT.d))) aktBas(); aktCiz();
};
VIEWS.aktar = aktarView;
/* sayfa açıkken arka plandaki yenilemeler çizimi ve yazılanı bozmasın */
const aktAcikMi = () => { const k = aktKodDuz(route.arg); return !!$('#akt') && !!AKT.kod && (!route.arg || k === AKT.kod); };

/* çalışma ekranındaki bölme: videoyu izlerken telefonda ya da tablette çiz */
CAL_T.aktar = { ad: 'Telefon', ic: () => AKT_IC, kur: el => { el.innerHTML = '<div class="akt bol" id="akt"></div>'; if (!AKT.kod || !/^(hazir|bekle|ara|bagli|koptu)$/.test(AKT.d)) aktBas(); if (AKT.sek === 'al' && !AKT.l.length) AKT.sek = 'ciz'; aktCiz(); }, kapat: () => { if (AKC.pen){ AKC.pen.stop(); AKC.pen = null; } if (AKT.d === 'bekle' || AKT.d === 'hazir') aktSifirla(); } };

/* ---------- eylemler ---------- */
const aktBul = el => AKT.l.find(x => x.id === el.dataset.id);
Object.assign(ACT, {
  'akt-foto': el => { const i = $(el.dataset.for); if (!i) return; const h = el.closest('[role="dialog"]'), b = h && $('h2', h); aktIste({ ad: b ? b.textContent : $('h1') ? $('h1').textContent : '', cb: f => { if (i.isConnected) aktGir(i, f); else toast('Fotoğrafı bekleyen pencere kapanmış.', { label: 'Fotoğrafı aç', fn: () => { AKT.sek = 'al'; go('#/aktar'); } }); } }); },
  'akt-vaz': aktIstBitir, 'akt-yeni': () => { if (route.page === 'aktar' && route.arg){ aktSifirla(); go('#/aktar'); } else aktBas(); }, 'akt-tekrar': () => { const k = aktKodDuz(route.arg) || AKT.kod; if (k) aktAc(k, 'el'); else go('#/aktar'); },
  'akt-kes': () => { const el = AKT.rol === 'el'; aktKapat().then(() => { if (el || !$('#akt') || route.page !== 'aktar'){ AKT.d = 'bitti'; AKT.rol = 'el'; } else aktBas(); aktCiz(); }); },
  'akt-sek': el => { AKT.sek = el.dataset.k; if (AKT.sek === 'al') AKT.yeni = false; aktCiz(); }, 'akt-tekrarla': el => { const x = aktBul(el); if (!x) return; if (x.t === 'foto') aktFotoYolla(x); else aktKalici(x, { t: 'yazi', id: x.id, y: x.y }); },
  'akt-buyut': el => { const x = aktBul(el); if (x) openSheet('Fotoğraf', `<img class="akt-bf" src="${x.url}" alt="">`); }, 'akt-indir': el => { const x = aktBul(el); if (x) saveBlob(x.b, 'ders-ozetim-' + dayKey(new Date(x.at)) + '.jpg'); },
  'akt-kopya': async el => { const x = aktBul(el); try { await navigator.clipboard.writeText(x.y); toast('Kopyalandı.'); } catch(e){ toast('Kopyalanamadı.'); } },
  'akt-sor': async el => { const x = aktBul(el); if (!x) return; if (!Cloud.uid){ aiNeed(); return; } if (x.t === 'yazi'){ go('#/asistan/sor'); setTimeout(() => { const t = $('#ch-t'); if (t){ t.value = x.y; t.focus(); t.dispatchEvent(new Event('input', { bubbles: true })); } }, 150); return; } chLoad(); try { CH.img = await chImage(aktDosya(x)); } catch(e){ toast('Bu fotoğraf açılamadı.'); return; } CH.think = true; go('#/asistan/sor'); },
  'akt-yanlis': el => { const x = aktBul(el); if (!x) return; ui.notePhoto = aktDosya(x); ui.noteSeed = null; go('#/not/yeni-yanlis'); }, 'akt-uste': el => akcFoto(el.dataset.id), 'akt-ustune': el => { closeSheet(); const l = AKC.l.filter(s => !s.g), ids = l.map(s => s.id); ids.forEach(i => { AKC.sil[i] = 1; }); AKC.l = AKC.l.filter(s => s.g); AKC.hist.undo.length = AKC.hist.redo.length = 0; aktGonder({ t: 'ciz', o: 'sil', ids }); akcZemin(el.dataset.id); if ($('#akt')) aktCiz(); else go('#/aktar'); },
  'akt-test': () => { if (AKT.test && aktBagliMi()){ aktTestBitir(); aktCiz(); return; } if (aktBagliMi()){ AKT.test = true; aktTest(true); aktCiz(); toast(`Soru öteki cihazda açıldı.`); } else aktIste({ test: 1 }); },
  'akt-cevap': el => { if (AKT.soru && AKT.soru.v == null) aktGonder({ t: 'cevap', i: AKT.soru.i, c: Number(el.dataset.i) }); el.classList.add('sel'); }, 'akt-ileri': el => { el.disabled = true; aktGonder({ t: 'cevap', i: AKT.soru.i, ileri: 1 }); setTimeout(() => { if (el.isConnected) el.disabled = false; }, 2500); },
  'akt-temiz': el => { if (!AKC.l.length && !AKC.ze) return; if (el.dataset.armed !== '1'){ el.dataset.armed = '1'; el.textContent = 'İki cihazda da silinir, tekrar dokun'; setTimeout(() => { if (el.isConnected){ el.dataset.armed = ''; el.textContent = 'Temizle'; } }, 4000); return; } el.dataset.armed = ''; el.textContent = 'Temizle'; if (AKC.ze){ AKC.ze = null; aktGonder({ t: 'zemin', id: '' }); if (AKC.pen) AKC.pen.tazele(); } akcSil(); },
  'akt-koy': () => { const F = AKT.l.filter(x => x.t === 'foto'), el = matchMedia('(pointer: coarse)').matches; openSheet('Fotoğraf koy', `<p class="hint">Fotoğraf ilk sayfaya konur, iki cihaz da üstüne çizer.</p><div class="row">${el ? `<label class="btn primary">${I.camera}Fotoğraf çek<input type="file" accept="image/*" capture="environment" class="sr" data-aktz></label>` : ''}<label class="btn">Fotoğraf seç<input type="file" accept="image/*" class="sr" data-aktz></label></div>${F.length ? `<h3 class="f-h">Aktarılanlar</h3><div class="akt-sec">${F.map(x => `<button data-act="akt-sec" data-id="${esc(x.id)}"><img src="${x.url}" alt="Fotoğraf"></button>`).join('')}</div>` : ''}`); },
  'akt-sec': el => { const id = el.dataset.id; closeSheet(); akcFoto(id); },
  'akt-kaydet': async () => {
    if (!AKC.l.some(s => !s.canli) && !AKC.ze) return toast('Çizim alanı boş, kaydedilecek bir şey yok.'); const y = aktYalin(), f = !!(AKC.ze && AKC.ze.im); if (y){ ACT['akt-ci'](); return; }
    openSheet('Çizimi kaydet', `<div class="opts">${f ? '' : '<button class="opt" data-act="akt-cn"><span><strong>Defterime not olarak</strong><span>Sonra açıp çizmeye devam edebilirsin</span></span></button>'}${Cloud.uid ? `<button class="opt" data-act="akt-cy"><span><strong>Yanlış defterime</strong><span>${f ? 'Fotoğraf ve çizimler tek resim olur' : 'Çizim, sorunun fotoğrafı olarak eklenir'}</span></span></button>` : ''}<button class="opt" data-act="akt-ci"><span><strong>Resim olarak indir</strong><span>Bu cihaza JPEG kaydeder</span></span></button></div>`);
  },
  'akt-cn': () => { closeSheet(); const c = route.page === 'calis' ? calCur() : null, st = AKC.l.filter(s => !s.canli).map(s => { const y = (s.g % 2) * PAGE_W * TH_ORAN; return { g: Math.floor(s.g / 2), t: s.t, c: s.c, w: s.w, p: s.p.map((v, i) => i % 3 === 1 ? Math.round((v + y) * 10) / 10 : v) }; }), n = newNote('note', { title: 'Telefondan çizim' + (c && c.k ? ': ' + c.k : ''), subject: c ? c.s : '', topic: c ? c.k : '', strokes: st, pages: Math.max(...st.map(s => s.g)) + 1, paper: 'plain' }); ntSave(n, true); toast('Çizim defterine kaydedildi.', { label: 'Aç', fn: () => go('#/not/' + n.id) }); },
  'akt-cy': async () => { closeSheet(); const b = await akcResim(); if (!b) return; ui.notePhoto = new File([b], 'cizim.jpg', { type: 'image/jpeg' }); ui.noteSeed = null; go('#/not/yeni-yanlis'); }, 'akt-ci': async () => { closeSheet(); const b = await akcResim(); if (b) saveBlob(b, 'ders-ozetim-cizim.jpg'); }
});
document.addEventListener('change', e => {
  const t = e.target; if (!t.matches || !t.matches('[data-aktf], [data-aktz]')) return; const l = Array.from(t.files || []).slice(0, 10), z = t.hasAttribute('data-aktz'); t.value = ''; if (z){ closeSheet(); if (l[0]) aktFotoGonder(l[0], x => akcFoto(x.id)); return; } l.reduce((p, f) => p.then(() => aktFotoGonder(f)), Promise.resolve());
});
document.addEventListener('submit', e => {
  if (e.target.id === 'akt-f'){ e.preventDefault(); const i = $('#akt-ki'), k = aktKodDuz(i.value); if (!k){ toast('Kod 10 harf ve rakamdan oluşur. Karenin altındakini aynen yaz.'); i.focus(); return; } if (k === AKT.kod && AKT.rol === 'ev'){ toast('Bu kod bu cihazın kendi kodu. Öteki cihaza yaz.'); return; } go('#/aktar/' + k); }
  if (e.target.id === 'akt-y'){ e.preventDefault(); const t = $('#akt-yi'); aktYaziGonder(t.value); t.value = ''; t.style.height = ''; }
});
document.addEventListener('input', e => { if (e.target.id === 'akt-yi'){ const t = e.target; t.style.height = 'auto'; t.style.height = Math.min(200, t.scrollHeight + 2) + 'px'; } });
document.addEventListener('keydown', e => { if (e.target.id === 'akt-yi' && e.key === 'Enter' && !e.shiftKey && !matchMedia('(pointer: coarse)').matches){ e.preventDefault(); $('#akt-y').requestSubmit ? $('#akt-y').requestSubmit() : $('#akt-y button').click(); } });
const aktResimler = d => Array.from((d && d.files) || []).filter(f => /^image\//.test(f.type));
document.addEventListener('paste', e => { if (route.page !== 'aktar' || !aktBagliMi()) return; const l = aktResimler(e.clipboardData); if (l.length){ e.preventDefault(); aktFotoGonder(l[0]); } });
document.addEventListener('dragover', e => { if (route.page === 'aktar' && aktBagliMi()) e.preventDefault(); });
document.addEventListener('drop', e => { if (route.page !== 'aktar' || !aktBagliMi()) return; e.preventDefault(); aktResimler(e.dataTransfer).slice(0, 10).reduce((p, f) => p.then(() => aktFotoGonder(f)), Promise.resolve()); });
window.addEventListener('hashchange', () => { if (route.page !== 'test') aktTestBitir(); if (route.page !== 'aktar'){ if (AKC.pen && !$('#akt')){ AKC.pen.stop(); AKC.pen = null; } if (/^(hazir|bekle|ara|yok|hata|dolu|bitti)$/.test(AKT.d) && !AKT.ist && !$('#akt.bol')) aktSifirla(); } });
window.addEventListener('pagehide', () => { if (AKT.kod && AKT.key) aktHatirla(); });
/* sayfa yenilenince aynı kodla geri bağlanır */
window.addEventListener('load', () => setTimeout(() => { if (AKT.kod || route.page === 'aktar' && route.arg) return; try { const x = JSON.parse(sessionStorage.getItem('do-aktar') || 'null'); if (x && aktKodDuz(x.kod) && Date.now() - x.at < AKT_BOS && (x.rol === 'ev' || x.rol === 'el')) aktAc(x.kod, x.rol, x.ben); } catch(e){} }, 1500));
