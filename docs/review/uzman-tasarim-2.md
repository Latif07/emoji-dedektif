# Tasarım ve çocuk uygunluğu incelemesi (2. tur)

Bu inceleme yapay zekâ tarafından rol bazlı yapıldı (UI/UX tasarımcı, çocuk gelişimi bakışı, QA, ürün sahibi). Gerçek bir tasarımcı veya öğretmenin görüşü değildir. Yayından önce gerçek uzmanlara bu belgeyi ve oyunun telefondaki sürümünü göstermek gerekir.

## Çocuk uygunluğu (bu turda yapılanlar)
- Alkol görselleri çıkarıldı: Almanya 🍺 (→ 🥨🎻), Üzüm 🍾🍷 (→ 🟣🌱), Limon 🍸 (→ 🧂💛), Yılbaşı 🥂 (→ 🎆🎇🕛).
- Yanlış ipucu düzeltildi: Basketbol 🎳 (bowling) → 🏆🎽.
- Üzücü emoji değiştirildi: Sevgililer Günü 🥀 → 💌💝💘.
- Eski cihazlarda kutu görünme riski olan emojiler değiştirildi: 🫓, 🪴, 🪆, 🪵, 🩴, 🛞.
- Dinî semboller: 🕌 (Ürdün), 🧿 (İstanbul) yalnızca kültürel ve tanıtıcı olarak kullanılıyor; yine de ebeveynlere bilgi verilmeli.
- Kalan konu: 👻🕷️ (Cadılar Bayramı) korkutucu değil ama bazı ailelerin istemeyeceği bir tema.

## Sayaç (yeni)
- Her soruda 20 saniye. Son 5 saniyede çubuk kırmızıya döner.
- Süre dolunca cevap gösterilir, puan verilmez, 2,5 saniye sonra otomatik sonraki soruya geçilir.
- Çocuk sayaçtan çok yavaş okuyabilir: 6 yaşındaki bir çocuk için 20 saniye kısa olabilir. Test sırasında gerçek çocukların sürelerine bakılmalı; sayaç ayarlar üzerinden kolayca değiştirilebilir (`ROUND_SECONDS`).

## Öneriler (öncelikli)
1. **Süre seçeneği:** Ebeveyn alanında "Kolay (30 sn) / Normal (20 sn) / Kapalı" seçimi. Okuma bilmeyen küçük çocuklar için sayaç kapatılabilmeli.
2. **Sayaç geri bildirimi:** Son saniyelerde ses yok (sesi istemediniz); bunun yerine çubuğun titremesi ya da renk değişimi kullanılabilir (şu an renk değişiyor).
3. **Yanlış cevaptan sonra:** Açıklama şu an yazı. 6 yaşındakiler için kısa bir emoji animasyonu (ör. ipucundaki emojilerin sırayla büyümesi) daha anlaşılır olabilir.
4. **Erişilebilirlik:** Düğmeler 3 şık için yeterince büyük; ancak metin boyutu ayarı ve yüksek kontrast modu eklenmeli.
5. **Ebeveyn alanı:** Oyunda hesap, reklam ve veri toplama yok; bu bilgi ebeveyn ekranında açıkça yazmalı.
6. **Oyun sonu:** "Tebrikler!" ekranına yıldız ve rozet eklenebilir; yalnızca övgü değil, çocuğun ne öğrendiği de gösterilebilir.

## Kabul kriterleri (yayın öncesi)
- Her kategoride hiçbir ipucu cevabın kendi emojisini göstermiyor (test var).
- Hiçbir ipucunda alkol, şiddet veya üzücü emoji yok (bu turda kontrol edildi, ama gerçek uzmanla da teyit edilmeli).
- Süre dolunca otomatik geçiş, tüm cihazlarda çalışıyor (telefon, tablet).
- Android geri tuşu sayaç sırasında da oyundan çıkıyor (test edilmedi; gerçek cihazda kontrol edilmeli).

## Test edilmeyen konular
- Gerçek çocuk testi yapılmadı.
- Gerçek uzman tasarımcı görüşü alınmadı.
- Android cihazda emoji görünümü ve geri tuşu gerçek cihazda kontrol edilmedi.
