/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
var __async = (__this, __arguments, generator) => {
  return new Promise((resolve, reject) => {
    var fulfilled = (value) => {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    };
    var rejected = (value) => {
      try {
        step(generator.throw(value));
      } catch (e) {
        reject(e);
      }
    };
    var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
    step((generator = generator.apply(__this, __arguments)).next());
  });
};
const OY_REG = { marmara: "Marmara", ege: "Ege", akdeniz: "Akdeniz", "ic-anadolu": "İç Anadolu", karadeniz: "Karadeniz", "dogu-anadolu": "Doğu Anadolu", "guneydogu-anadolu": "Güneydoğu Anadolu" };
const OY = { map: null, mapErr: "", g: null };
function oyBest() {
  const g = DB.d.games = DB.d.games || {};
  return g;
}
function oySetBest(k, v, higher) {
  const b = oyBest();
  if (b[k] == null || (higher ? v > b[k] : v < b[k])) {
    b[k] = v;
    DB.save();
    return true;
  }
  return false;
}
const oyShuffle = (a) => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
function oyLoadMap(force) {
  return __async(this, null, function* () {
    if (OY.map || OY.loading || !force && Retry.wait("harita")) return;
    OY.loading = true;
    try {
      const r = yield fetch(ENV === "artifact" ? "turkiye.json" : "data/turkiye.json");
      OY.map = yield r.json();
      OY.mapErr = "";
      Retry.ok("harita");
    } catch (e) {
      OY.mapErr = "Harita yüklenemedi. İnternetini kontrol edip tekrar dene.";
      Retry.fail("harita", /^oyun$/, () => oyLoadMap());
    }
    OY.loading = false;
    if (route.page === "oyun") render();
  });
}
function oyMapStart(mode) {
  const ids = oyShuffle(OY.map.map((c) => c.id)).slice(0, 10);
  OY.g = { kind: "harita", mode, ids, i: 0, score: 0, res: [], last: null, t0: Date.now() };
}
function oyMapSVG() {
  const g = OY.g, cur = g && OY.map.find((c) => c.id === g.ids[g.i]);
  const cls = (c) => {
    if (!g) return "";
    if (g.mode === "bolge") return c.id === (g.last ? g.last.id : cur && cur.id) ? " hl" : "";
    if (g.last) {
      if (c.id === g.last.id) return " ok";
      if (c.id === g.last.tap && g.last.tap !== g.last.id) return g.last.near ? " near" : " bad";
    }
    return g.res.some((r) => r.id === c.id && r.ok) ? " done" : "";
  };
  return '<div class="oy-mapw"><svg class="oy-map'.concat(g && g.mode === "bul" && !g.last ? " tap" : "", '" viewBox="20 140 1015 450" role="img" aria-label="Türkiye haritası">').concat(OY.map.map((c) => '<path d="'.concat(c.d, '" class="r-').concat(c.r).concat(cls(c), '" data-il="').concat(c.id, '"><title>').concat(g && g.mode === "bul" && !g.last ? "" : esc(c.n), "</title></path>")).join(""), "\n    ").concat(g && g.last && g.mode === "bul" ? (() => {
    const c = OY.map.find((x) => x.id === g.last.id);
    return '<text x="'.concat(Math.max(80, Math.min(975, c.x)), '" y="').concat(c.y, '" class="oy-lbl">').concat(esc(c.n), "</text>");
  })() : "", "</svg></div>");
}
function oyMapTap(id) {
  const g = OY.g;
  if (!g || g.last || g.mode !== "bul") return;
  const cur = OY.map.find((c) => c.id === g.ids[g.i]);
  const ok = id === cur.id, near = !ok && OY.near(cur.id, id);
  g.score += ok ? 10 : near ? 4 : 0;
  g.res.push({ id: cur.id, ok, near });
  g.last = { id: cur.id, tap: id, ok, near };
  render();
}
OY.near = (a, b) => {
  const A = OY.map.find((c) => c.id === a), B = OY.map.find((c) => c.id === b);
  return A && B && Math.hypot(A.x - B.x, A.y - B.y) < 70;
};
function oyRegionPick(r) {
  const g = OY.g;
  if (!g || g.last) return;
  const cur = OY.map.find((c) => c.id === g.ids[g.i]), ok = cur.r === r;
  g.score += ok ? 10 : 0;
  g.res.push({ id: cur.id, ok });
  g.last = { id: cur.id, tap: r, ok };
  render();
}
function oyMapView() {
  if (!OY.map) {
    oyLoadMap();
    return OY.mapErr ? '<p class="err">'.concat(esc(OY.mapErr), '</p><div class="row"><button class="btn" data-act="oy-retry">Tekrar dene</button></div>') : '<div class="progress"><span class="spinner" aria-hidden="true"></span><span>Harita yükleniyor…</span></div>';
  }
  const g = OY.g && OY.g.kind === "harita" ? OY.g : null, b = oyBest();
  if (!g) return '<section class="qz-card qz-intro"><h2>Türkiye haritası</h2><p>10 il, her doğru 10 puan. İli bul modunda haritada dokun; komşusuna dokunursan 4 puan. Bölge modunda renkli ilin hangi coğrafi bölgede olduğunu seç.</p>\n    <div class="row"><button class="btn primary" data-act="oy-map" data-m="bul">İli bul</button><button class="btn" data-act="oy-map" data-m="bolge">Bölgesini bil</button></div>\n    '.concat(b.bul != null || b.bolge != null ? '<p class="hint">En iyi: '.concat(b.bul != null ? "İli bul " + b.bul + "/100" : "").concat(b.bul != null && b.bolge != null ? " · " : "").concat(b.bolge != null ? "Bölge " + b.bolge + "/100" : "", "</p>") : "", "</section>").concat(oyMapSVG());
  if (g.i >= g.ids.length) {
    const rec = oySetBest(g.mode, g.score, true);
    return '<section class="qz-res big '.concat(g.score >= 70 ? "win" : "tie", '">').concat(mascotSVG(g.score >= 70 ? "happy" : "ok", 64), '<div><p class="qz-big">').concat(g.score, "/100</p><p>").concat(rec ? "Yeni rekorun!" : "En iyi skorun: " + oyBest()[g.mode] + "/100", " ").concat(g.res.filter((r) => r.ok).length, '/10 doğru.</p></div></section>\n      <div class="row"><button class="btn primary" data-act="oy-map" data-m="').concat(g.mode, '">Bir daha</button><button class="btn" data-act="oy-map" data-m="').concat(g.mode === "bul" ? "bolge" : "bul", '">').concat(g.mode === "bul" ? "Bölgesini bil" : "İli bul", '</button><button class="btn" data-act="oy-share" data-t="').concat(esc("Ders Özetim'de Türkiye haritası oyununda ".concat(g.score, "/100 yaptım. Sen kaç yaparsın? ").concat(SHARE_URL, "#/oyun/harita")), '">').concat(I.share, 'Paylaş</button></div>\n      <ul class="oy-sum">').concat(g.res.map((r) => {
      const c = OY.map.find((x) => x.id === r.id);
      return '<li class="'.concat(r.ok ? "ok" : r.near ? "near" : "bad", '">').concat(r.ok ? "✓" : r.near ? "≈" : "✗", " ").concat(esc(c.n)).concat(g.mode === "bolge" ? " · " + OY_REG[c.r] : "", "</li>");
    }).join(""), "</ul>");
  }
  const cur = OY.map.find((c) => c.id === g.ids[g.i]), L = g.last;
  const head = '<div class="oy-bar"><span>'.concat(g.i + 1, "/10</span><strong>").concat(g.score, " puan</strong></div>");
  if (g.mode === "bul") return "".concat(head, '<p class="oy-ask">').concat(L ? L.ok ? '<span class="c-ok">Doğru!</span> '.concat(esc(cur.n)) : L.near ? '<span class="oy-near">Çok yakındın.</span> '.concat(esc(cur.n), " yeşil olan") : '<span class="c-bad">Olmadı.</span> '.concat(esc(cur.n), " yeşil olan") : "<strong>".concat(esc(cur.n), "</strong> nerede? Haritada dokun."), "</p>\n    ").concat(oyMapSVG()).concat(L ? '<div class="row oy-next"><button class="btn primary" data-act="oy-next">'.concat(g.i === 9 ? "Sonucu gör" : "Sonraki il", "</button></div>") : '<p class="hint oy-hint">Telefonda haritayı yana kaydırabilirsin.</p>');
  return "".concat(head, '<p class="oy-ask">').concat(L ? L.ok ? '<span class="c-ok">Doğru!</span> '.concat(esc(cur.n), ", ").concat(OY_REG[cur.r], " Bölgesi'nde.") : '<span class="c-bad">Olmadı.</span> '.concat(esc(cur.n), ", ").concat(OY_REG[cur.r], " Bölgesi'nde.") : "Renkli il <strong>".concat(esc(cur.n), "</strong>. Hangi bölgede?"), "</p>\n    ").concat(oyMapSVG(), '<div class="oy-regs">').concat(Object.entries(OY_REG).map(([k, n]) => '<button class="btn'.concat(L ? k === cur.r ? " oy-ok" : k === L.tap ? " oy-bad" : "" : "", '" data-act="oy-reg" data-r="').concat(k, '"').concat(L ? " disabled" : "", ">").concat(n, "</button>")).join(""), "</div>\n    ").concat(L ? '<div class="row oy-next"><button class="btn primary" data-act="oy-next">'.concat(g.i === 9 ? "Sonucu gör" : "Sonraki il", "</button></div>") : "");
}
function oySortStart() {
  const pool = oyShuffle(KD_HIST.map((h, i) => i)), pick = [], years = /* @__PURE__ */ new Set();
  for (const i of pool) {
    if (pick.length >= 5) break;
    if (years.has(KD_HIST[i][1])) continue;
    years.add(KD_HIST[i][1]);
    pick.push(i);
  }
  OY.g = { kind: "sirala", items: pick, order: [], checked: false, round: (OY.g && OY.g.kind === "sirala" ? OY.g.round : 0) + 1, total: OY.g && OY.g.kind === "sirala" ? OY.g.total : 0 };
}
function oySortView() {
  const g = OY.g && OY.g.kind === "sirala" ? OY.g : null;
  if (!g) return '<section class="qz-card qz-intro"><h2>Sıraya diz</h2><p>Beş tarih olayı gelecek. <strong>En eskisinden başlayarak</strong> sırayla dokun. Yanlış dokunduysan son seçimine bir daha dokunup geri al.</p>\n    <div class="row"><button class="btn primary" data-act="oy-sort">Başla</button></div>'.concat(oyBest().sirala ? '<p class="hint">En iyi serin: '.concat(oyBest().sirala, " tur üst üste kusursuz</p>") : "", "</section>");
  const correct = g.items.slice().sort((a, b) => KD_HIST[a][1] - KD_HIST[b][1]);
  const pos = (i) => g.order.indexOf(i);
  if (g.checked) {
    const right = g.order.filter((x, k) => x === correct[k]).length;
    return '<div class="oy-bar"><span>'.concat(g.round, ". tur</span><strong>").concat(right, '/5 doğru yerde</strong></div>\n      <ol class="oy-sort done">').concat(correct.map((i, k) => '<li class="'.concat(g.order[k] === i ? "ok" : "bad", '"><span class="oy-n">').concat(KD_HIST[i][1], "</span><span><strong>").concat(esc(KD_HIST[i][0]), "</strong>").concat(KD_HIST[i][2] ? '<span class="hint">'.concat(esc(KD_HIST[i][2]), "</span>") : "", "</span>").concat(g.order[k] === i ? '<span class="c-ok">✓</span>' : '<span class="c-bad" title="Senin sıran">'.concat(pos(i) + 1, ".</span>"), "</li>")).join(""), '</ol>\n      <div class="row"><button class="btn primary" data-act="oy-sort">Yeni tur</button></div>');
  }
  return '<div class="oy-bar"><span>'.concat(g.round, ". tur</span><strong>").concat(g.order.length, '/5</strong></div><p class="oy-ask">En eskisinden en yenisine dokun.</p>\n    <ul class="oy-sort">').concat(g.items.map((i) => '<li><button class="oy-ev'.concat(pos(i) >= 0 ? " on" : "", '" data-act="oy-pick" data-i="').concat(i, '" aria-pressed="').concat(pos(i) >= 0, '"><span class="oy-n">').concat(pos(i) >= 0 ? pos(i) + 1 : "", "</span><span>").concat(esc(KD_HIST[i][0]), "</span></button></li>")).join(""), '</ul>\n    <div class="row"><button class="btn primary" data-act="oy-check"').concat(g.order.length < 5 ? " disabled" : "", ">Kontrol et</button>").concat(g.order.length ? '<button class="btn" data-act="oy-clear">Temizle</button>' : "", "</div>");
}
const OY_TEXTS = [
  {
    t: "Uyku ve öğrenme",
    p: "Gün içinde öğrendiğimiz bilgiler, öğrenildikleri anda kalıcı hâle gelmez. Beyin bu bilgileri önce geçici olarak saklar; asıl düzenleme ise uykuda yapılır. Araştırmalar, özellikle derin uyku evrelerinde beynin gün içindeki deneyimleri yeniden canlandırdığını ve önemli olanları uzun süreli belleğe aktardığını gösteriyor. Bu yüzden uykusuz geçen bir gecenin ardından insan yalnızca yorgun hissetmez, bir gün önce çalıştığı konuları da daha zor hatırlar. Sınav haftalarında öğrencilerin sık yaptığı bir hata, son konuları yetiştirmek için geceyi kısaltmaktır. Oysa yeni bir bilgi eklemek için harcanan saatler, eski bilgilerin yerleşmesi için gereken zamanı çalar. Düzenli saatte yatıp kalkmak, uyumadan hemen önce kısa bir tekrar yapmak ve öğleden sonra kahveyi bırakmak bu süreci destekler. Kısacası iyi bir uyku, çalışmanın bir parçasıdır; ondan çalınan zaman, çoğu zaman masada geri kazanılamaz.",
    q: [
      ["Parçaya göre uyku, öğrenmede nasıl bir rol oynar?", ["Gün içinde öğrenilenlerin kalıcı belleğe aktarılmasına yardım eder.", "Yeni bilgilerin öğrenilmesini tamamen durdurur.", "Yalnızca bedensel yorgunluğu giderir.", "Kısa süreli belleği güçlendirip uzun süreli belleği zayıflatır."], 0],
      ["Parçadan hangi sonuç çıkarılabilir?", ["Sınavdan önceki gece hiç uyumamak başarıyı artırır.", "Kahve, öğrenmenin en önemli destekçisidir.", "Sınav döneminde uykuyu kısaltmak, çalışılan konuların yerleşmesini zorlaştırabilir.", "Derin uyku yalnızca çocuklarda görülür."], 2]
    ]
  },
  {
    t: "Göbeklitepe",
    p: "Şanlıurfa'nın yakınındaki Göbeklitepe, insanlık tarihine bakışımızı değiştiren bir buluntu yeridir. Yapımına yaklaşık on bir bin yıl önce başlandığı düşünülen yapıların ortasında, beş metreyi aşabilen T biçimli dikilitaşlar yükselir. Taşların üzerinde tilki, yaban domuzu, yılan ve akbaba gibi hayvanların kabartmaları vardır. Şaşırtıcı olan, bu anıtsal yapıları kuranların henüz tarıma geçmemiş avcı-toplayıcı topluluklar olmasıdır. Uzun süre, insanların önce tarıma geçip yerleştiği, büyük yapıların ise ancak bundan sonra ortaya çıktığı düşünülüyordu. Göbeklitepe bu sırayı tartışmaya açtı: Belki de insanları bir araya getiren ortak inançlar ve törenler, yerleşik hayata geçişi hızlandırmıştı. Alan 2018'de UNESCO Dünya Mirası Listesi'ne alındı. Kazılar hâlâ sürüyor ve bölgedeki benzer alanlarla birlikte, ilk büyük topluluk yapılarının nasıl doğduğuna dair yeni sorular doğuruyor.",
    q: [
      ["Göbeklitepe'yi şaşırtıcı kılan nedir?", ["Tamamen metalden yapılmış olması", "Tarıma geçmemiş avcı-toplayıcılarca inşa edilmiş olması", "Yalnızca yazılı belgelerle bilinmesi", "Bir kale olarak kullanılması"], 1],
      ["Parçaya göre Göbeklitepe hangi düşünceyi tartışmaya açmıştır?", ["Hayvanların evcilleştirilmediği düşüncesini", "Anadolu'da hiç yerleşim olmadığı düşüncesini", "Büyük yapıların ancak tarıma ve yerleşik hayata geçildikten sonra yapıldığı düşüncesini", "Dikilitaşların taşınamayacağı düşüncesini"], 2]
    ]
  },
  {
    t: "Arıların dansı",
    p: "Bir bal arısı zengin bir çiçek kaynağı bulduğunda kovana döner ve bunu diğer arılara bir dansla anlatır. Kaynak yakındaysa arı daireler çizer; uzaktaysa sekiz rakamına benzeyen ve ortasında gövdesini salladığı \"sallanma dansı\"nı yapar. Dansın düz bölümünün dikey doğrultuyla yaptığı açı, kaynağın Güneş'e göre yönünü gösterir. Sallanma bölümünün süresi uzadıkça kaynağın kovana uzaklığı da artar. Kovandaki arılar dansçıyı izler, taşıdığı çiçek kokusunu alır ve aynı yere uçar. Bu davranışın şifresini çözen Avusturyalı bilim insanı Karl von Frisch, çalışmaları nedeniyle 1973'te Nobel Ödülü'nü paylaştı. Arıların dansı, hayvanların da karmaşık bilgileri birbirine aktarabildiğini gösteren en güzel örneklerden biri sayılır. Üstelik bu iletişim, Güneş gün içinde yer değiştirse bile arıların açıyı buna göre ayarlamasıyla doğru kalır.",
    q: [
      ["Parçaya göre sallanma dansında kaynağın uzaklığı neyle anlatılır?", ["Dansın renkleriyle", "Sallanma bölümünün süresiyle", "Arının çıkardığı sesin şiddetiyle", "Kovandaki arı sayısıyla"], 1],
      ["Parçada aşağıdakilerden hangisine değinilmemiştir?", ["Dansın açısının yönü gösterdiğine", "Karl von Frisch'in Nobel Ödülü'ne", "Arıların çiçek kokusundan yararlandığına", "Bir kovanda kaç arının yaşadığına"], 3]
    ]
  },
  {
    t: "Gözler nasıl okur?",
    p: "Okurken gözlerimizin satır boyunca düzgünce kaydığını sanırız. Oysa gözler küçük sıçramalarla ilerler; bu hızlı hareketlere sakkad denir. Her sıçramanın arasında göz, saniyenin dörtte biri kadar bir süre bir noktada durur. Bilgiyi asıl bu duraklamalarda alırız. İyi okuyucular bir duraklamada birkaç kelimeyi birden kavrar, zayıf okuyucular ise kelimelere tek tek takılır. Okuma hızını düşüren bir başka alışkanlık, gözün sık sık geri dönerek okunmuş yeri yeniden taramasıdır. Bazen bu geri dönüşler anlamak için gereklidir; ama çoğu zaman dikkatin dağılmasından kaynaklanır. Paragraf sorularında süre sıkıntısı çeken öğrenciler için çözüm, metni gelişigüzel hızlı okumak değildir. Dikkati toplamak, gereksiz geri dönüşleri azaltmak ve her gün düzenli okumak hem hızı hem de anlamayı birlikte artırır. Hız tek başına bir başarı değildir; anlaşılmayan bir metni hızla bitirmek, soruyu doğru cevaplamayı sağlamaz.",
    q: [
      ["Parçaya göre okurken bilgi asıl ne zaman alınır?", ["Gözün sıçradığı anlarda", "Gözün kısa süre durduğu anlarda", "Sayfa çevrilirken", "Göz kapandığında"], 1],
      ["Yazarın paragraf soruları için önerisi hangisidir?", ["Metni olabildiğince hızlı ve gelişigüzel okumak", "Her kelimeyi tek tek okuyup iki kez tekrar etmek", "Dikkati toplayıp gereksiz geri dönüşleri azaltmak ve düzenli okumak", "Paragraf sorularını en sona bırakmak"], 2]
    ]
  },
  {
    t: "Mikroplastikler",
    p: "Denize karışan plastikler kaybolmaz; güneş ışığı, dalgalar ve sıcaklık değişimleriyle yavaş yavaş küçük parçalara ayrılır. Boyu beş milimetreden küçük olan bu parçalara mikroplastik denir. Bazıları ise kozmetik ürünlerde ve sentetik kumaşlarda baştan küçük üretilir; bir çamaşır makinesi yıkamasında bile binlerce lif suya karışabilir. Mikroplastikler bugün okyanusların en derin çukurlarından kutup buzullarına kadar hemen her yerde bulunuyor. Küçük canlılar bu parçaları besin sanıp yutuyor; böylece plastik, besin zinciri boyunca daha büyük canlılara ve sonunda sofralarımıza ulaşabiliyor. Bilim insanları bunun insan sağlığına etkilerini hâlâ araştırıyor. Kesin olan şu: Bir plastik şişenin doğada tamamen yok olması yüzyıllar sürebilir. Bu yüzden çözüm yalnızca temizlikte değil, plastiği daha az kullanmakta ve geri dönüşümü yaygınlaştırmakta yatıyor.",
    q: [
      ["Parçaya göre mikroplastik nedir?", ["Yalnızca okyanus tabanında bulunan bir kaya türü", "Boyu beş milimetreden küçük plastik parçalar", "Geri dönüştürülmüş plastik şişeler", "Plastik üretiminde kullanılan bir sıvı"], 1],
      ["Parçadan hangi yargıya ulaşılabilir?", ["Mikroplastiklerin insan sağlığına etkisi tamamen bilinmektedir.", "Plastik denizde birkaç günde yok olur.", "Sorunun çözümü plastik kullanımını azaltmayı da gerektirir.", "Mikroplastikler yalnızca kozmetik ürünlerden gelir."], 2]
    ]
  }
];
const oyWords = (s) => s.trim().split(/\s+/).length;
function oyReadStart() {
  const b = oyBest(), seen = b.okunan || [];
  let k = OY_TEXTS.findIndex((x, i) => !seen.includes(i));
  if (k < 0) {
    k = Math.floor(Math.random() * OY_TEXTS.length);
    b.okunan = [];
  }
  OY.g = { kind: "hiz", k, phase: "ready", t0: 0, ms: 0, ans: [] };
}
function oyReadView() {
  const g = OY.g && OY.g.kind === "hiz" ? OY.g : null, b = oyBest();
  if (!g) return '<section class="qz-card qz-intro"><h2>Hızlı oku</h2><p>Bir paragraf gelecek. "Başla"ya bas, normal dikkatinle oku, bitince "Bitirdim"e bas. Sonra iki soruyla ne kadar anladığına bakarız. Önemli olan hız ve anlamanın birlikte artması.</p>\n    <div class="row"><button class="btn primary" data-act="oy-read">Metni getir</button></div>'.concat(b.wpm ? '<p class="hint">En iyi: dakikada '.concat(b.wpm, " kelime (iki soruyu da doğru yaptığın okumalarda)</p>") : "", "</section>");
  const T = OY_TEXTS[g.k], words = oyWords(T.p);
  if (g.phase === "ready") return '<section class="qz-card qz-intro"><h2>'.concat(esc(T.t), "</h2><p>").concat(words, ' kelime. Hazır olunca başla; metin görünür ve süre başlar.</p><div class="row"><button class="btn primary" data-act="oy-go">Başla</button></div></section>');
  if (g.phase === "read") return '<article class="oy-text"><h2>'.concat(esc(T.t), "</h2><p>").concat(esc(T.p), '</p></article><div class="row oy-done"><button class="btn primary" data-act="oy-done">Bitirdim</button></div>');
  const wpm = Math.round(words / (g.ms / 6e4));
  if (g.phase === "q") {
    const qi = g.ans.length, q = T.q[qi];
    return '<div class="oy-bar"><span>Soru '.concat(qi + 1, "/2</span><strong>dakikada ").concat(wpm, ' kelime</strong></div><section class="qz-card"><p class="qz-text">').concat(esc(q[0]), '</p>\n      <div class="qz-ch">').concat(q[1].map((c, i) => '<button class="qz-c" data-act="oy-ans" data-i="'.concat(i, '"><span class="qz-l">').concat("ABCD"[i], '</span><span class="qz-t">').concat(esc(c), "</span></button>")).join(""), '</div><p class="hint">Metne geri dönemezsin; aklında kalana göre cevapla.</p></section>');
  }
  const ok = g.ans.filter((a, i) => a === T.q[i][2]).length, rec = ok === 2 && oySetBest("wpm", wpm, true);
  const tip = ok < 2 && wpm > 260 ? "Hızlısın ama bazı ayrıntılar kaçıyor. Bir dahaki sefere biraz yavaşla, anlamaya odaklan." : ok === 2 && wpm < 160 ? "Anlaman çok iyi. Gereksiz geri dönüşleri azaltırsan hızın da artar." : ok === 2 ? "Hem hızlı hem dikkatli. Her gün bir paragraf okumak bu dengeyi korur." : "Acele etme; önce anlamayı, sonra hızı artır.";
  return '<section class="qz-res big '.concat(ok === 2 ? "win" : "tie", '">').concat(mascotSVG(ok === 2 ? "happy" : "ok", 64), '<div><p class="qz-big">Dakikada ').concat(wpm, " kelime</p><p>").concat(ok, "/2 soru doğru. ").concat(rec ? "<b>Yeni rekor!</b> " : "").concat(tip, '</p></div></section>\n    <ol class="oy-qs">').concat(T.q.map((q, i) => '<li class="'.concat(g.ans[i] === q[2] ? "ok" : "bad", '">').concat(esc(q[0]), " <strong>").concat(esc(q[1][q[2]]), "</strong></li>")).join(""), '</ol>\n    <div class="row"><button class="btn primary" data-act="oy-read">Başka metin</button><a class="btn" href="#/oyun">Oyunlar</a></div>');
}
function oyunView() {
  const kind = route.arg || "";
  const back = '<header class="page-head slim"><a class="back" href="#/'.concat(kind ? "oyun" : "yaris", '">').concat(I.back).concat(kind ? "Mini oyunlar" : "Yarış", "</a></header>");
  if (kind === "harita") return back + '<h1 class="page-title">Türkiye haritası</h1>' + oyMapView();
  if (kind === "sirala") return back + '<h1 class="page-title">Sıraya diz</h1>' + oySortView();
  if (kind === "hiz") return back + '<h1 class="page-title">Hızlı oku</h1>' + oyReadView();
  return back + '<h1 class="page-title">Mini oyunlar</h1>'.concat(oyCards());
}
function oyCards() {
  const b = oyBest();
  return '<div class="c-cards oy-cards">\n    <a class="c-card" href="#/oyun/harita"><span class="c-ic oy-ic">🗺️</span><span><strong>Türkiye haritası</strong><span>İli haritada bul ya da bölgesini bil. Coğrafya için.'.concat(b.bul != null ? " En iyi: ".concat(b.bul, "/100") : "", '</span></span></a>\n    <a class="c-card" href="#/oyun/sirala"><span class="c-ic oy-ic">⏳</span><span><strong>Sıraya diz</strong><span>Tarih olaylarını eskiden yeniye sırala. Tarih için.').concat(b.sirala ? " En iyi seri: ".concat(b.sirala) : "", '</span></span></a>\n    <a class="c-card" href="#/oyun/hiz"><span class="c-ic oy-ic">📖</span><span><strong>Hızlı oku</strong><span>Paragraf okuma hızını ölç, anladığını kontrol et. Türkçe için.').concat(b.wpm ? " En iyi: ".concat(b.wpm, " kelime/dk") : "", "</span></span></a></div>");
}
VIEWS.oyun = oyunView;
oyunView.after = () => {
  const g = OY.g, w = document.querySelector(".oy-mapw");
  if (!g || g.kind !== "harita" || !w || !OY.map || g.i >= g.ids.length) return;
  if (g.mode === "bul" && !g.last) return;
  const c = OY.map.find((x) => x.id === g.ids[g.i]);
  if (!c || w.scrollWidth <= w.clientWidth) return;
  const px = (c.x - 20) / 1015 * w.scrollWidth;
  w.scrollTo({ left: Math.max(0, px - w.clientWidth / 2), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
};
window.addEventListener("hashchange", () => {
  if (!/^#\/oyun\//.test(location.hash)) OY.g = null;
  else {
    const k = location.hash.split("/")[2];
    if (OY.g && OY.g.kind !== k) OY.g = null;
  }
});
document.addEventListener("click", (e) => {
  const p = e.target.closest(".oy-map.tap path[data-il]");
  if (!p) return;
  oyMapTap(p.dataset.il);
});
Object.assign(ACT, {
  "oy-retry": () => {
    OY.mapErr = "";
    oyLoadMap(true);
    render();
  },
  "oy-map": (el) => {
    oyMapStart(el.dataset.m);
    render();
  },
  "oy-next": () => {
    const g = OY.g;
    g.i++;
    g.last = null;
    render();
  },
  "oy-reg": (el) => oyRegionPick(el.dataset.r),
  "oy-share": (el) => typeof qzShare === "function" ? qzShare(el.dataset.t) : null,
  "oy-sort": () => {
    oySortStart();
    render();
  },
  "oy-pick": (el) => {
    const g = OY.g, i = Number(el.dataset.i), k = g.order.indexOf(i);
    if (k < 0) g.order.push(i);
    else if (k === g.order.length - 1) g.order.pop();
    else toast("Önce son seçimini geri al.");
    render();
  },
  "oy-clear": () => {
    OY.g.order = [];
    render();
  },
  "oy-check": () => {
    const g = OY.g, correct = g.items.slice().sort((a, b) => KD_HIST[a][1] - KD_HIST[b][1]);
    g.checked = true;
    const perfect = g.order.every((x, k) => x === correct[k]);
    g.total = perfect ? (g.total || 0) + 1 : 0;
    if (perfect) {
      oySetBest("sirala", g.total, true);
      toast(g.total > 1 ? g.total + " tur üst üste kusursuz!" : "Kusursuz!");
    }
    render();
  },
  "oy-read": () => {
    oyReadStart();
    render();
  },
  "oy-go": () => {
    OY.g.phase = "read";
    OY.g.t0 = Date.now();
    render();
    window.scrollTo(0, 0);
  },
  "oy-done": () => {
    const g = OY.g;
    g.ms = Math.max(5e3, Date.now() - g.t0);
    g.phase = "q";
    render();
    window.scrollTo(0, 0);
  },
  "oy-ans": (el) => {
    const g = OY.g;
    g.ans.push(Number(el.dataset.i));
    if (g.ans.length >= 2) {
      g.phase = "end";
      const b = oyBest();
      b.okunan = (b.okunan || []).concat([g.k]);
      DB.save();
    }
    render();
  }
});
