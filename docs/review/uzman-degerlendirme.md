# Uzman değerlendirmesi: oyun tasarımı, UI/UX, kod

Kapsam: sürüm `5cc5838`. Değerlendirme, kodun ve soru havuzunun okunmasıyla yapıldı; gerçek çocuk testi henüz yapılmadı.

## A. Oyun tasarımı (kritik)

1. **Ayırt edilemeyen çiftler (yüksek).** Turdaki üç seçenek rastgele seçiliyor. Bazı ipuçları birbirine çok yakın:
   - Fransa 🥖🗼 ile Portekiz 🐓🏰: horoz Fransa'nın da sembolü. Bu iki ülke aynı turda çıkarsa çocuk yanlış seçebilir.
   - Mısır 🔺🐫 ile Ürdün 🏜️🕌: ikisinde de çöl ve deve/çöl çağrışımı var.
   - Japonya 🔴⚪: Monako ve Polonya da kırmızı-beyaz. Havuzda yoksa sorun değil, ama bağlam ekleyerek netleştirilmeli.
   - Öneri: Her ipucunun bir "tek cevap" testi yapılsın: havuzdaki diğer öğelerden hangileri aynı ipucuna makul gelebilir.

2. **Öğrenme geri bildirimi eksik (yüksek).** Yanlış cevapta yalnızca doğru cevap gösteriliyor. Çocuk *neden* 🦃'ın Türkiye olduğunu öğrenmiyor. Öneri: cevaptan sonra kısa bir açıklama: "🦃 = Turkey (hindi) → Türkiye". Bu, oyunun eğitsel değerini belirgin artırır.

3. **Zorluk ayrımı yok (yüksek).** 6 yaşındaki çocuk ile 10 yaşındaki aynı soruları görüyor. 🐬📡 (yunus, sonar) 6–7 yaş için zor. Öneri: üç seviye; seviye 1'de iki seçenek ya da daha bariz ipuçları, seviye 3'te daha dolaylı ipuçları.

4. **İlerleme ve ödül döngüsü zayıf (orta).** Yıldız yalnızca doğru cevap sayısı. Tur bitişi yok; oyun sonsuz. Öneri: 10 tur "oturum", oturum sonu özet, rozetler (ör. "5 ülke doğru").

5. **Çeldirici kalitesi (orta).** Seçenekler rastgele; bazen çok kolay eleniyor (ör. ipucu hayvanken üç seçenekten biri meyve). Öneri: aynı kategoriden seçilsin, ama ipucuyla bağlantısı olmayan ama benzer görünümde olsun.

6. **İlk kullanım yönergesi yok (orta).** Çocuk ne yapacağını bilmiyor. Öneri: ilk açılışta tek bir örnek tur: "🍎 → ?".

7. **Puzzle'ların yorumlanması (orta).** Bazı ipuçları kültüre bağlı (🦃 Türkiye'de Thanksgiving'e değil hindiye gider; 🥝🐦 kivi kuşu tanıdık değil). Öneri: pilot testte hangi ipuçlarının takıldığını saymak.

## B. UI/UX

8. **Emoji görünümü platforma göre değişir (yüksek).** Yeni emojiler (🫐 gibi) eski Android'lerde kutu olarak çıkabilir; birleşik ipuçlarının boyutu ve boşluğu her cihazda farklı olabilir. Öneri: gerçek cihazlarda ekran görüntüsü, en az üç platform (Windows, Android, iOS).

9. **Erişilebilirlik (orta).** Düğmelerde odak göstergesi yok (klavye ile gezilemiyor), görüntü için alternatif metin yok. Öneri: `:focus-visible` stili, `aria-label` ile ipucu açıklaması.

10. **Geri bildirim sessiz (orta).** Ses kaldırıldığı için kutlama ve hata yalnızca metin. Öneri: kısa animasyon (ör. doğru seçenek zıplar), Android'de titreşim (Capacitor Haptics).

11. **Ekran yerleşimi (düşük).** Düğmeler 56 px, 390 px genişlikte doğru görünüyor. Üç emojili ipuçları için boyut ayarlandı. Yan yana ekranlarda (tablet) düzen kontrol edilmeli.

12. **Geri düğmesi metni (düşük).** "←" simgesi, Android donanım geri tuşuyla birlikte çalışıyor; ama simge tek başına çocuklara anlamsız olabilir.

## C. Kod

13. **Oturum skoru kaybı (orta).** `bestScore` yalnızca menüye dönüşte kaydediliyor. Oyun ortasında uygulama kapanırsa en yüksek skor kaybolur. Öneri: her turdan sonra kaydet.

14. **Kullanılmayan kod (düşük).** `renderClue` içindeki bayrak görseli mantığı artık hiçbir öğe için kullanılmıyor. Temizlenebilir (ama testler de bu fonksiyona bakıyor, dikkatli olun).

15. **UI testi yok (orta).** Smoke testi elle çalıştırılıyor; CI'da yok. Öneri: GitHub Actions ile `npm test` ve e2e.

16. **İçerik doğrulama sınırı (düşük).** Doğrulayıcı tekrar eden emojileri yakalıyor, ama iki ipucunun birbirine çok benzer olmasını yakalamıyor (bkz. madde 1). Bu bir test olarak eklenebilir: aynı ülke/hayvan için "çeldirici risk" listesi.

## Öncelik

- Hemen (test öncesi): 1, 2, 8.
- Pilot testten sonra: 3, 5, 6, 9.
- Yayından önce: 4, 10, 13, 15.
