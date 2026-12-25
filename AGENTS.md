# Proje Kuralları — Otomatik Sürüm & GitHub Yayınlama

Bu depoda (`aricilik-takip`) yapılan her kod değişikliğinin ardından, kullanıcı ayrıca istemese bile aşağıdaki adımları **otomatik olarak** uygula:

1. **Testleri Çalıştır:** `npm test` (Windows PowerShell'de `npm.cmd test`) ile tüm testlerin geçtiğini doğrula.
2. **Sürüm ve Önbellek Artır:**
   - [package.json](package.json) içindeki `"version"` alanını bir artır (ör. `1.7.5` -> `1.7.6`).
   - [src/mobile/mobile.js](src/mobile/mobile.js) içindeki `MOBILE_VERSION` sabitini aynı sürüme güncelle.
   - [tests/smoke.test.js](tests/smoke.test.js) içindeki sürüm doğrulamasını (`v1.7.x`) yeni sürüme güncelle.
   - [src/mobile/sw.js](src/mobile/sw.js) içindeki `CACHE_NAME` değerini bir artır (ör. `aricilik-mobile-v195` -> `aricilik-mobile-v196`), böylece telefon PWA uygulaması eski önbelleği hemen temizleyip yeni sürümü alır.
3. **Son Test & GitHub'a Yükle:**
   - Sürüm artışından sonra `npm test` (`npm.cmd test`) komutunu tekrar çalıştırıp `ALL_TESTS_PASSED` sonucunu doğrula.
   - Değişen dosyaları `git add`, `git commit`, `git tag v<yeni-sürüm>` ile etiketle ve `git push origin main --tags` ile GitHub'a gönder.
   - Böylece `main` push'u GitHub Pages'ı (telefon PWA), `v*` etiketi ise GitHub Releases'ı (masaüstü otomatik güncelleme) eşzamanlı günceller.
