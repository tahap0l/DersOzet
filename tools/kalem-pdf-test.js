/* Yalnızca ayrı bir localhost kökeninde, kendi geçici veritabanında çalıştırın. */
const Cloud = { uid: 'test' }, denemeCal = {}, calCur = () => denemeCal;
const calBekle = s => s, mAd = () => 'Kebelek';
async function deney(){
  if (!['127.0.0.1','localhost'].includes(location.hostname)) return;
  const rapor = document.querySelector('#rapor'), sonuclar = [];
  const dogru = (kosul, ad) => {
    if (!kosul) throw new Error(ad);
    sonuclar.push(ad); rapor.textContent = sonuclar.length + ' başarılı · ' + sonuclar.join(' · ');
  };
  const bekle = async f => {
    for (let i = 0; i < 240; i++){
      if (f()) return true;
      await new Promise(r=>setTimeout(r,30));
    }
    return false;
  };
  const eski = localStorage.getItem(PT_KEY); PT_A.gen.dolma = 6; PT_A.fav = []; PT_A.cetvel = PT_A.ayar = false;
  const dbAd = 'kalem-test-' + Date.now();
  Kasa.p = new Promise((r,j)=>{
    const q = indexedDB.open(dbAd,1);
    q.onupgradeneeded = () => ['pdf','cizim'].forEach(k => q.result.createObjectStore(k));
    q.onsuccess = () => r(q.result); q.onerror = () => j(q.error);
  });
  DB.save = () => {};
  const mesaj = [];
  toast = s => mesaj.push(s);
  const dosya = (ad, parola) => {
    const p = new jspdf.jsPDF(parola ? { encryption: { userPassword: 'test', ownerPassword: 'test' } } : {});
    p.setFillColor(70,90,160); p.rect(12,10,115,10,'F');
    p.setFontSize(22); p.text('Ders Ozetim  /  Matematik',12,36);
    p.text('x + 5 = 11',12,55); p.addPage('a4','landscape'); p.text('2',16,20);
    return new File([p.output('arraybuffer')],ad,{type:''});
  };
  try {
    pkKur(document.getElementById('yer'), denemeCal);
    await bekle(()=>document.getElementById('pk-f'));
    const f = dosya('İşlem.PDF');
    await pkEkle(new File([],'boş.pdf')); await pkEkle(new File(['%PDF-1.5\nbozuk'],'bozuk.pdf'));
    dogru((await Kasa.hepsi('pdf')).length === 0 && mesaj.length === 2,'Bozuk ve boş PDF reddi');
    const pw = pdfAc(dosya('şifre.pdf',true)).then(()=>false,()=>true);
    if (await bekle(()=>document.querySelector('.pk-pw button'))) document.querySelector('.pk-pw button').click();
    else throw Error('Şifre diyaloğu ' + mesaj.join('/'));
    dogru(await pw,'Şifre iptali');
    const ac = pdfAc(dosya('geçerli.pdf',true));
    if (!await bekle(()=>document.querySelector('.pk-pw input'))) throw Error('Şifre alanı');
    document.querySelector('.pk-pw input').value='test';
    document.querySelector('.pk-pw .primary').click();
    const sifreli = await ac; dogru(sifreli.numPages === 2,'Şifreyle açma'); await sifreli.destroy();
    await pkEkle(f);
    const id = PK.id;
    dogru(PK.n === 2 && PK.rec.ad === 'İşlem','PDF açma');
    const cizildi = () => document.querySelector('.pg-b')?.width > 320;
    dogru(await bekle(cizildi),'Sayfa çizimi');
    ACT['pk-ciz']();
    const tik = (act, sec = '') => { const b = document.querySelector('[data-act="pt-'+act+'"]'+sec); if (!b) throw Error('Düğme yok: '+act); ACT['pt-'+act](b); };
    tik('tool','[data-t="dolma"]'); tik('line'); const c = document.querySelector('.page canvas');
    function dokun(type,a,b){
      const r = c.getBoundingClientRect();
      c.dispatchEvent(new PointerEvent('pointer'+type,{pointerType:'pen',pointerId:5,bubbles:true,cancelable:true,clientX:r.left+r.width*a/1000,clientY:r.top+r.width*b/1000,pressure:.7,buttons:type==='up'?0:1}));
    }
    dokun('down',80,350); dokun('move',600,350); dokun('up',760,350);
    dogru(PK.st.length === 1 && PK.st[0].p.length === 6 && PK.st[0].p[3] === 760,'Cetvel ve kalem');
    tik('star'); dogru(PT_A.fav.length > 0,'Favori');
    tik('tool','[data-t="erase"]'); tik('mode','[data-i="1"]');
    dokun('down',410,350); dokun('up',410,350);
    dogru(PK.st.length === 2,'Kısmi silgi');
    tik('undo'); dogru(PK.st.length === 1,'Geri al'); tik('redo'); dogru(PK.st.length === 2,'Yinele');
    tik('line'); tik('tool','[data-t="mark"]');
    dokun('down',100,185); dokun('move',190,185); dokun('up',285,185);
    dogru(PK.st.length === 3 && PK.st[2].t === 'mark','Fosforlu');
    await pkYaz(); await pkListe(); await pkAc(id,0);
    dogru(PK.st.length === 3,'Notların geri yüklenmesi');
    const al = Kasa.al;
    Kasa.al = (tur,k) => tur === 'cizim' ? Promise.reject(new Error('idb')) : al.call(Kasa, tur,k);
    await pkAc(id,0); Kasa.al = al;
    dogru(!PK.doc && (await Kasa.al('cizim',id)).s.length === 3,'Okuma hatasında veri koruması');
    await pkAc(id,0);
    PENS.pdf.git(1);
    dogru(await bekle(()=>PK.oran[1]<1 && document.querySelectorAll('.pg-b')[1].width>320),'Yatay ikinci sayfa');
    PENS.pdf.git(0);
    await Promise.all([pkEkle(dosya('a.pdf')),pkEkle(dosya('b.pdf'))]);
    dogru(PK.rec.ad === 'b','Ardışık yükleme');
    await pkAc(id,0);
    dogru(await bekle(cizildi),'Tekrar açma');
    const yaz = Kasa.yaz;
    Kasa.yaz = async () => { throw new Error('QuotaExceededError'); };
    const gecici = await pkKoy(dosya('geçici.pdf'));
    Kasa.yaz = yaz;
    dogru(PK.gecici === gecici && mesaj.some(m => m.includes('yalnızca bu oturumda')), 'Kota dolduğunda uyarı');
    dogru(PT_A.gen.dolma === 6 && ptBasin('dolma',80)>ptBasin('dolma',10) && ptBasin('ince',95)===ptBasin('ince',10),'Uç ve basınç');
    tik('tool','[data-t="pen"]'); tik('options');
    rapor.textContent = 'TAMAM · '+rapor.textContent;
  } finally {
    if (eski === null) localStorage.removeItem(PT_KEY); else localStorage.setItem(PT_KEY,eski);
    window.addEventListener('pagehide',async()=>{ (await Kasa.p).close(); indexedDB.deleteDatabase(dbAd); });
  }
}
deney().catch(e => { document.querySelector('#rapor').textContent += ' | HATA: '+e.message+' '+e.stack; });
