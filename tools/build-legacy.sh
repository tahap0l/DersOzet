#!/bin/sh
# Eski telefonlar (iOS 11-14 Safari, Android 7 ve güncellenmemiş Chrome 51+) için uygulamanın çevrilmiş kopyası.
# Yeni tarayıcılar app/js'yi olduğu gibi kullanır; eski tarayıcıyı index.html'deki bekçi tanır ve app/legacy'yi yükler.
# En sonda sw.js içindeki dosya özetleri yenilenir (sw-ozet.js).
# Uygulama dosyalarını değiştirdikten sonra çalıştır:  sh tools/build-legacy.sh
set -e
cd "$(dirname "$0")/../app"
T=es2015,chrome51,safari11,firefox55
rm -rf legacy/js legacy/vendor   # polyfill.js elle yazılır, silinmez
npx -y esbuild@0.24.2 js/*.js --outdir=legacy/js --target=$T --charset=utf8 --log-level=error --legal-comments=inline --banner:js='/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */'
npx -y esbuild@0.24.2 vendor/supabase.min.js vendor/jspdf.umd.min.js --outdir=legacy/vendor --target=$T --charset=utf8 --minify --log-level=warning --legal-comments=inline
rm -f legacy/js/llm-worker.js legacy/js/config.js
node ../tools/legacy-css.js .
grep -o "version: *'[0-9.]*'" js/core.js | head -1 > legacy/VERSION
echo "legacy hazır: $(cat legacy/VERSION)"
node ../tools/sw-ozet.js .
