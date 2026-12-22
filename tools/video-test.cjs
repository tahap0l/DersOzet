/* node --test tools/video-test.cjs */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
const oku = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
function hazir(){
  const db = { d: { profile: {} }, save(){} };
  const c = vm.createContext({ DB: db, ACT: {}, ASCII_TR: {}, URL, Response, Request, console, setTimeout, clearTimeout });
  vm.runInContext(oku('app/js/yt-sec.js') + '\n' + oku('app/js/youtube.js') + '\nthis.YT = YT;', c);
  c.YT.ask = () => ({ q: 'Mercekler', s: 'Fizik', x: 'TYT', k: 'konu', tea: ['Hocam'], l: [] });
  c.YT.konular = () => [];
  return c;
}
function video(id, days, title = 'Mercekler TYT Fizik konu anlatımı'){
  return { id, title, sec: 1000, len: '16:40', ch: 'Öğretmen', days, age: days + ' gün önce' };
}
test('İlgisiz yeni video, eski popüler hoca ve tarihi olmayan video otomatik seçilmez', async () => {
  const {YT} = hazir();
  const ders = { vid:'eski', vt:'Mercekler TYT Fizik' };
  YT.store()[YT.key(ders)] = { s:3, h: 'hocam', at:Date.now(), v:video('eski',800) };
  assert.equal(YT.of(ders), null);
  const videos = [video('eski',800),video('ilgisiz',1,'Basınç TYT Fizik'),video('yeni',7),video('belirsiz',null),video('yanlis',1,'Mercekler AYT Fizik'),video('bolum',1,'Mercekler 2 TYT Fizik')];
  Object.assign(videos[0], { views: 12000000, ch:'Hocam' });
  let n = 0; YT.sor = async () => { n++; return { videos }; };
  assert.equal((await YT.find(ders)).id,'yeni');
  assert.equal((await YT.find(ders)).id,'yeni'); assert.equal(n,1);
  assert.equal(YT.of(ders).age,'7 gün önce');
  YT.store()[YT.key(ders)].at -= 25*36e5;
  assert.equal(YT.of(ders),null);
  await YT.find(ders); assert.equal(n,2);
  assert.equal(YT.of({...ders, vm:1}).id,'eski');
  assert.equal(YT.of({text:'https://youtu.be/01234567890'}).id,'01234567890');
});
test('Yeni eşleşme yoksa otomatik atama yapılmaz, eski video elle seçilebilir',async()=>{
  const {YT} = hazir();
  YT.sor = async () => ({ videos:[video('eski',365),video('tarihsiz',null)] });
  assert.equal(await YT.find({}), null);
  assert.equal((await YT.list({})).length,2);
  assert.equal(YT.of({}),null);
});
test('Aynı dizinin yeni bölümleri sırasıyla seçilir',async()=>{
  const {YT} = hazir(), o = YT.ask(); o.l = [1,2]; o.n = 1; YT.ask = () => o;
  YT.sor = async () => ({ videos:[video('1',960,'Mercekler 1'), video('2',5,'Mercekler 2'), video('3',13,'Mercekler 1')] });
  await YT.find({});
  assert.equal(YT.seri({}).vs.map(v=>v.id).join(','),'3,2');
});
test('Sunucu, Türkçe ve İngilizce tarihleri anlar, boş tarihi yeni saymaz',async()=>{
  const c = hazir();
  vm.runInContext(oku('functions/api/yt.js').replace(/^import .*$/m,'').replace('export async','async'),c);
  assert.equal(c.ageDays('5 gün önce'),5);
  assert.equal(c.ageDays('3 weeks ago'),21);
  assert.equal(c.ageDays('1 yıl önce'),365);
  assert.equal(c.ageDays(''),null);
  const sonuc = ['1 yıl önce','3 gün önce'].map((age,i) => ({videoRenderer:{videoId:String(i),title:{simpleText:'Mercekler TYT Fizik'},publishedTimeText:{simpleText:age},lengthText:{simpleText:'15:00'}}}));
  c.fetch = async ()=>new Response('var ytInitialData = '+JSON.stringify({contents:sonuc})+';');
  const r = await c.onRequestGet({request:new Request('https://example.org/api/yt?q=Mercekler&s=Fizik')});
  assert.equal(r.status,200); assert.equal((await r.json()).videos[0].id,'1');
});
