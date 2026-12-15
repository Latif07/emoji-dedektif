# Geniş toplantı notları ve yapılacaklar — 2026-12-15

Roller benim tarafımdan canlandırıldı. Çocuk, veli ve yasal bakış açıları tahmindir; gerçek testle ve uzman kontrolüyle doğrulanmalı.

## Katılımcı roller
- Ürün sahibi (PO), UI/UX, QA, geliştirici
- Test ekibi (dışarıdan testçi, yetişkin)
- Veli ve öğretmen bakışı
- Çocuk bakışı (tahmin)
- Gizlilik ve hukuk (Google Play çocuk politikası, KVKK, GDPR-K/COPPA; hukuki danışmanlık değildir)
- Pazarlama (YouTube ve Instagram tanıtımı)
- İçerik editörü (Türkçe ve İngilizce doğruluğu)
- Erişilebilirlik

## Durum: tamamlananlar
- [x] Ad: Emoji Dedektif / Emoji Detective, iki dilde
- [x] Logo ve Android simgeleri
- [x] Bayraklar SVG olarak (Windows'ta harf sorunu giderildi)
- [x] Hayvanlar kategorisi (12 öğe)
- [x] Son öğeleri tekrarlama önleme
- [x] Ses ve sesli okuma kaldırıldı (karar: yalnızca okuyabilen çocuklar)
- [x] Android geri tuşu
- [x] Birim testleri (22) ve tarayıcı smoke testi
- [x] GitHub'da kod (public), main = feat/emoji-tahmin
- [x] Oturum materyalleri: onam formu, senaryo, gözlem formu

## P0: Dış testçilere vermeden önce
1. APK derlenmesi (Geliştirici). Android SDK ve Gradle erişimi gerekiyor ya da bilgisayarda Android Studio ile derleme.
2. Gerçek çocuk testi, 3 yaş grubu × 3 çocuk (Test ekibi, veli onayı ile).
3. Commit e-postasını gerçek adresle düzeltmek (PO/Geliştirici). Public depoda görünür.
4. Veli onamı formunun Türkçe ve hukuki uygunluğunun kontrolü (Gizlilik).
5. Bayrak yedeği: yüklenemezse bayrak yerine ülke adı göstermek (Geliştirici). Şu an SVG kullanıldığı için düşük risk; yine de kontrol.

## P1: Yayından önce (Google Play ve Türkiye)
6. Gizlilik politikası yazılması ve yayınlanması (Gizlilik). Uygulama veri toplamıyor; bunu metinle belgelemek gerekir.
7. Play Console'da çocuk uygulaması ayarları ve reklam/izleme beyanı (Gizlilik, PO). Reklam yok, analitik yok olmalı.
8. Mağaza adı kontrolü: Play Store, App Store, TürkPATENT, UK IPO (Pazarlama, Gizlilik).
9. Mağaza metinleri (kısa ve uzun açıklama) iki dilde, ekran görüntüleri (PO, Pazarlama).
10. Oyun sonu ekranı: belirli tur sayısından sonra özet ve tekrar oynama (UI/UX). Testçilerin en çok istediği şey olabilir; test sonucuna göre öncelik değişir.
11. Ebeveyn alanı: ilerlemeyi sıfırlama, sürüm bilgisi (PO, UI/UX).
12. Türkçe ve İngilizce içerik doğruluğu gözden geçirmesi (İçerik editörü). Örnek: "Türkiye" ile "Turkey" eşleşmesi tutarlı mı.
13. Erişilebilirlik: yazı boyutu, kontrast, düğme boyutu kontrolü (Erişilebilirlik, UI/UX). Düğmeler zaten 56 px.

## P2: Ürün büyümesi
14. Kategoriler: renkler, sebzeler, sayılar, araçlar (PO, İçerik editörü). Her kategori en az 12 öğe.
15. Zorluk seviyeleri: 6–7 yaş için daha az seçenek, 9–10 için daha fazla ipucu (PO).
16. Günlük bulmaca modu: YouTube videolarındaki "her gün yeni" hissi (PO, Geliştirici).
17. Pazarlama: kısa tanıtım videosu, Instagram ve YouTube için (Pazarlama). Çocuk yüzü içeren video çekilecekse veli izni şart.
18. Web sürümünü GitHub Pages ile yayınlama (Geliştirici). Telefonda APK'siz deneme için. Public depoda bu adres de herkese açık olur.

## Teknik borç
19. `app.js` için UI testi (Playwright veya mevcut e2e betiği CI'da çalışsın) (QA, Geliştirici).
20. Flag ve ses için tarayıcı dışında gerçek cihaz testi (QA).
21. `bestScore` yalnızca çıkışta kaydediliyor; oyun ortasında kapanırsa skor kaybolur (Geliştirici).
22. Capacitor sürümü: kurulumda seçilen sürüm güncel mi, doğrulansın (Geliştirici).

## Karar bekleyenler (siz)
- Commit e-postasını düzeltelim mi?
- Web sürümü GitHub Pages ile açılsın mı?
- Oyun sonu ekranı ve ebeveyn alanı P1'e mi alınsın?
