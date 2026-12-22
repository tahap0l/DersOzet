/* Ders Özetim — aspect-ratio yedeği (iOS 14 / Chrome 87 öncesi). tools/legacy-css.js üretir. */
(function(){
  if (!window.CSS || !CSS.supports || CSS.supports('aspect-ratio', '1')) return;
  var L = [[".dial",1],[".mp-frame",1.7777777777777777],[".wc-img",1.3333333333333333],[".sp-grid img",1],[".lc-pic",1.6],[".cb",1],[".cs",1],[".c-puz a",1],[".vid-f",1.7777777777777777],[".yt.ge-t i",1],[".room .t-av .av-w",1],[".brk",1.3333333333333333],[".odm-s",1.411764705882353],[".akt-qr",1]], A = ".mp-frame.sp,.mplayer[data-size=\"hide\"] .mp-frame,.brk.yok,body.odm-tam .odm-s", t = 0;
  function fit(){
    t = 0;
    for (var i = 0; i < L.length; i++){
      var els = document.querySelectorAll(L[i][0]);
      for (var j = 0; j < els.length; j++){
        var e = els[j]; if (A && e.matches && e.matches(A)){ if (e.__ar){ e.style.height = ''; e.__ar = 0; } continue; }
        var w = e.getBoundingClientRect().width; if (!w) continue;
        var h = Math.round(w / L[i][1] * 100) / 100 + 'px';
        if (e.style.height !== h){ e.style.height = h; e.__ar = 1; }
      }
    }
  }
  function later(){ if (!t) t = setTimeout(fit, 30); }
  new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'data-size'] });
  window.addEventListener('resize', later); later();
})();
