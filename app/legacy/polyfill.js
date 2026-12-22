/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 * Eski tarayıcılar için eksik parçalar (iOS 11-14 Safari, Android 7 ve sonrası eski Chrome). Yalnız app/legacy
 * yüklendiğinde çalışır; yeni tarayıcılar bu dosyayı hiç indirmez. Düz ES5 yazılmıştır. */
(function(){
  'use strict';
  var g = typeof self !== 'undefined' ? self : window;
  if (typeof g.globalThis === 'undefined') g.globalThis = g;
  function def(o, k, v){ if (!o[k]) try { Object.defineProperty(o, k, { value: v, configurable: true, writable: true }); } catch(e){ o[k] = v; } }

  /* Chrome 51-57, iOS 11 */
  def(Object, 'entries', function(o){ return Object.keys(o).map(function(k){ return [k, o[k]]; }); });
  def(Object, 'values', function(o){ return Object.keys(o).map(function(k){ return o[k]; }); });
  def(Object, 'getOwnPropertyDescriptors', function(o){ var r = {}; Reflect.ownKeys(o).forEach(function(k){ r[k] = Object.getOwnPropertyDescriptor(o, k); }); return r; });
  function pad(s, n, f, start){
    s = String(s); n = n >> 0; f = f === undefined ? ' ' : String(f);
    if (s.length >= n || !f) return s;
    var k = n - s.length; while (f.length < k) f += f; f = f.slice(0, k);
    return start ? f + s : s + f;
  }
  def(String.prototype, 'padStart', function(n, f){ return pad(this, n, f, true); });
  def(String.prototype, 'padEnd', function(n, f){ return pad(this, n, f, false); });
  if (typeof Symbol !== 'undefined' && !Symbol.asyncIterator) try { Symbol.asyncIterator = Symbol('Symbol.asyncIterator'); } catch(e){}
  if (g.NodeList && !NodeList.prototype.forEach) NodeList.prototype.forEach = Array.prototype.forEach;
  /* append/prepend/before/after/replaceWith: Chrome 54, iOS 10 öncesi */
  function nodes(args){
    var f = document.createDocumentFragment();
    for (var i = 0; i < args.length; i++) f.appendChild(args[i] instanceof Node ? args[i] : document.createTextNode(String(args[i])));
    return f;
  }
  [g.Element, g.Document, g.DocumentFragment].forEach(function(C){ if (!C) return; var P = C.prototype;
    def(P, 'append', function(){ this.appendChild(nodes(arguments)); });
    def(P, 'prepend', function(){ this.insertBefore(nodes(arguments), this.firstChild); });
  });
  [g.Element, g.CharacterData, g.DocumentType].forEach(function(C){ if (!C) return; var P = C.prototype;
    def(P, 'before', function(){ if (this.parentNode) this.parentNode.insertBefore(nodes(arguments), this); });
    def(P, 'after', function(){ if (this.parentNode) this.parentNode.insertBefore(nodes(arguments), this.nextSibling); });
    def(P, 'replaceWith', function(){ if (this.parentNode) this.parentNode.replaceChild(nodes(arguments), this); });
    def(P, 'remove', function(){ if (this.parentNode) this.parentNode.removeChild(this); });
  });
  if (g.Element) def(Element.prototype, 'toggleAttribute', function(n, f){
    var on = f === undefined ? !this.hasAttribute(n) : !!f; if (on) this.setAttribute(n, ''); else this.removeAttribute(n); return on;
  });
  /* kaydırma: Chrome 51-60 ve iOS 13 öncesi { top, left } biçimini, öğede scrollTo'yu bilmez */
  if (g.document && (!Element.prototype.scrollTo || !('scrollBehavior' in document.documentElement.style))){
    var wTo = g.scrollTo, wBy = g.scrollBy, nes = function(a){ return a && typeof a === 'object'; };
    g.scrollTo = g.scroll = function(a, b){ if (nes(a)) wTo.call(g, a.left == null ? g.pageXOffset : a.left, a.top == null ? g.pageYOffset : a.top); else wTo.call(g, a, b); };
    g.scrollBy = function(a, b){ if (nes(a)) wBy.call(g, a.left || 0, a.top || 0); else wBy.call(g, a, b); };
    Element.prototype.scrollTo = function(a, b){ if (nes(a)){ if (a.left != null) this.scrollLeft = a.left; if (a.top != null) this.scrollTop = a.top; } else { this.scrollLeft = a; this.scrollTop = b; } };
    Element.prototype.scrollBy = function(a, b){ if (nes(a)){ this.scrollLeft += a.left || 0; this.scrollTop += a.top || 0; } else { this.scrollLeft += a; this.scrollTop += b; } };
  }
  /* iOS 12 ve öncesi, Chrome 51-54: PointerEvent yok. Dokunmayı işaretçi olayına çevirir (çizim, sürükleme, deneyler, satranç).
     Dokunma başladığı öğeye bağlı kaldığı için setPointerCapture'ın işini zaten görür. */
  if (g.document && !g.PointerEvent && g.MouseEvent){
    var TUT = '.cal-tut,.cal-d,.gz-b,.mc-face.al,.cs.mine,.bg-sec,.sim-stage canvas.draggable', parmak = {}, kac = 0, EP = Element.prototype;
    ['setPointerCapture', 'releasePointerCapture', 'hasPointerCapture'].forEach(function(k){ def(EP, k, function(){ return false; }); });
    var yolla = function(tur, t, p){
      var bit = tur === 'pointerup' || tur === 'pointercancel', ev = new MouseEvent(tur, { bubbles: true, cancelable: true, view: g, screenX: t.screenX, screenY: t.screenY, clientX: t.clientX, clientY: t.clientY, button: tur === 'pointermove' ? -1 : 0, buttons: bit ? 0 : 1 });
      var o = { pointerId: t.identifier + 2, pointerType: t.touchType === 'stylus' ? 'pen' : 'touch', pressure: bit ? 0 : t.force || 0.5, isPrimary: p.ilk };
      Object.keys(o).forEach(function(k){ try { Object.defineProperty(ev, k, { value: o[k], configurable: true }); } catch(e){} });
      return (document.contains(p.h) ? p.h : document.documentElement).dispatchEvent(ev);
    };
    var sur = function(e){
      for (var i = 0; i < e.changedTouches.length; i++){
        var t = e.changedTouches[i], p = parmak[t.identifier]; if (!p) continue;
        if (e.type === 'touchmove'){
          if (!e.cancelable && !p.tut){ yolla('pointercancel', t, p); birak(t.identifier); continue; } // sayfa kaymaya başladı
          if (!yolla('pointermove', t, p) || p.tut) if (e.cancelable) e.preventDefault();
        } else { yolla(e.type === 'touchend' ? 'pointerup' : 'pointercancel', t, p); birak(t.identifier); }
      }
    };
    var birak = function(id){ var p = parmak[id]; if (!p) return; delete parmak[id]; kac--; for (var k in parmak) if (parmak[k].h0 === p.h0) return; ['touchmove', 'touchend', 'touchcancel'].forEach(function(n){ p.h0.removeEventListener(n, sur, false); }); };
    document.addEventListener('touchstart', function(e){
      for (var i = 0; i < e.changedTouches.length; i++){
        var t = e.changedTouches[i], h = t.target.nodeType === 1 ? t.target : t.target.parentNode; if (parmak[t.identifier]) birak(t.identifier);
        // dinleyici dokunulan öğeye takılır: öğe sayfadan çıkarılsa da olaylar gelmeye devam eder
        ['touchmove', 'touchend', 'touchcancel'].forEach(function(n){ t.target.addEventListener(n, sur, { passive: false }); });
        var p = parmak[t.identifier] = { h: h, h0: t.target, ilk: !kac, tut: !!(h.closest && h.closest(TUT)) }; kac++;
        if (!yolla('pointerdown', t, p)) p.tut = true;
      }
    }, { passive: true });
  }
  /* iOS 13 ve öncesi: matchMedia(...).addEventListener yok */
  if (g.MediaQueryList && !MediaQueryList.prototype.addEventListener){
    MediaQueryList.prototype.addEventListener = function(t, f){ if (t === 'change') this.addListener(f); };
    MediaQueryList.prototype.removeEventListener = function(t, f){ if (t === 'change') this.removeListener(f); };
  }
  /* Blob.text / arrayBuffer: Chrome 76, iOS 14 öncesi */
  function readBlob(b, how){ return new Promise(function(res, rej){ var r = new FileReader(); r.onload = function(){ res(r.result); }; r.onerror = function(){ rej(r.error); }; r[how](b); }); }
  if (g.Blob){
    def(Blob.prototype, 'text', function(){ return readBlob(this, 'readAsText'); });
    def(Blob.prototype, 'arrayBuffer', function(){ return readBlob(this, 'readAsArrayBuffer'); });
  }

  def(Object, 'fromEntries', function(it){ var o = {}; Array.from(it).forEach(function(p){ o[p[0]] = p[1]; }); return o; });
  def(Object, 'hasOwn', function(o, k){ return Object.prototype.hasOwnProperty.call(o, k); });
  def(Array.prototype, 'flat', function(d){
    d = d === undefined ? 1 : Math.floor(d) || 0;
    return d < 1 ? this.slice() : this.reduce(function(a, x){ return a.concat(Array.isArray(x) ? x.flat(d - 1) : [x]); }, []);
  });
  def(Array.prototype, 'flatMap', function(f, t){ return this.map(f, t).flat(); });
  def(Array.prototype, 'at', function(i){ i = Math.trunc(i) || 0; if (i < 0) i += this.length; return this[i]; });
  def(String.prototype, 'at', function(i){ i = Math.trunc(i) || 0; if (i < 0) i += this.length; return this.charAt(i) || undefined; });
  def(String.prototype, 'replaceAll', function(a, b){
    if (a instanceof RegExp) return this.replace(a, b);
    return this.replace(new RegExp(String(a).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), b);
  });
  def(String.prototype, 'trimStart', String.prototype.trimLeft);
  def(String.prototype, 'trimEnd', String.prototype.trimRight);
  if (g.Promise){
    def(Promise.prototype, 'finally', function(f){
      var P = this.constructor || Promise;
      return this.then(function(v){ return P.resolve(f()).then(function(){ return v; }); },
        function(e){ return P.resolve(f()).then(function(){ throw e; }); });
    });
    def(Promise, 'allSettled', function(ps){
      return Promise.all(Array.from(ps).map(function(p){
        return Promise.resolve(p).then(function(v){ return { status: 'fulfilled', value: v }; }, function(e){ return { status: 'rejected', reason: e }; });
      }));
    });
  }
  def(g, 'queueMicrotask', function(f){ Promise.resolve().then(f); });
  def(g, 'structuredClone', function(v){ return v === undefined ? v : JSON.parse(JSON.stringify(v)); });
  if (g.crypto && !g.crypto.randomUUID && g.crypto.getRandomValues) def(g.crypto, 'randomUUID', function(){
    var b = g.crypto.getRandomValues(new Uint8Array(16)); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = Array.from(b, function(x){ return (x + 256).toString(16).slice(1); }).join('');
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  });

  /* iOS 12.0-12.1: AbortController yok. Sahte bir tane verip fetch'i sarıyoruz: iptal edilince söz reddedilir. */
  if (!g.AbortController){
    var Sig = function(){ this.aborted = false; this.reason = undefined; this.onabort = null; this._l = []; };
    Sig.prototype.addEventListener = function(t, f){ if (t === 'abort') this._l.push(f); };
    Sig.prototype.removeEventListener = function(t, f){ this._l = this._l.filter(function(x){ return x !== f; }); };
    Sig.prototype.throwIfAborted = function(){ if (this.aborted) throw this.reason; };
    var AC = function(){ this.signal = new Sig(); };
    AC.prototype.abort = function(r){
      var s = this.signal; if (s.aborted) return;
      s.aborted = true; s.reason = r || abortErr();
      var ev = { type: 'abort', target: s }; if (s.onabort) s.onabort(ev); s._l.forEach(function(f){ f(ev); });
    };
    g.AbortController = AC; g.AbortSignal = Sig;
    var abortErr = function(){ var e = new Error('The operation was aborted.'); e.name = 'AbortError'; return e; };
    if (g.fetch){
      var nf = g.fetch;
      g.fetch = function(u, o){
        var s = o && o.signal;
        if (!(s instanceof Sig)) return nf.apply(this, arguments);
        var o2 = {}; for (var k in o) if (k !== 'signal') o2[k] = o[k];
        if (s.aborted) return Promise.reject(s.reason);
        return new Promise(function(res, rej){ s.addEventListener('abort', function(){ rej(s.reason); }); nf.call(g, u, o2).then(res, rej); });
      };
    }
  }

  /* ResizeObserver yok (Safari 13.0 ve öncesi): pencere boyutu değişince haber veren basit yedek */
  if (!g.ResizeObserver){
    g.ResizeObserver = function(cb){ var els = [], self = this, fire = function(){ cb(els.map(function(t){ return { target: t, contentRect: t.getBoundingClientRect() }; }), self); };
      this.observe = function(el){ if (els.indexOf(el) < 0) els.push(el); setTimeout(fire, 0); };
      this.unobserve = function(el){ els = els.filter(function(x){ return x !== el; }); };
      this.disconnect = function(){ els = []; g.removeEventListener('resize', fire); };
      g.addEventListener('resize', fire); };
  }
})();
