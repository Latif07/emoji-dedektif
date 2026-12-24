# Emoji Dedektif (Emoji Detective)

**Emoji ipuçlarını oku, dosyayı çöz.** Hayvanlar, ülkeler, meyveler, şehirler ve daha fazlası; her gün yeni bir bulmaca. Türkçe ve İngilizce.

*In short: a children’s emoji guessing game in Turkish and English.*

## Hemen kullan

- **[▶ Tarayıcıda dene](https://latif07.github.io/emoji-dedektif/)**

<img src="docs/ekran.jpg" alt="Emoji Dedektif ana ekranı" width="300">

## Run in the browser
    npm ci && npm test            # unit and browser tests; fails under 90% line coverage
    cd www && python3 -m http.server 8080
    # open http://127.0.0.1:8080/

The game loads `data/content.json`, so it must be served over http (not opened as a file).

## Browser smoke test (optional)
    npm i --no-save puppeteer-core@22
    APP_URL=http://127.0.0.1:8080/ CHROME_PATH=/path/to/chrome node e2e/smoke.mjs

## Android
    npx cap sync android
    cd android && ./gradlew assembleDebug

## Content
Add items to `www/data/content.json`. Each category needs at least 3 items with unique clues
and both `en` and `tr` answers. Run `npm test` after editing.

## Credits
Flag images: Twemoji, CC-BY 4.0 (see `www/img/twemoji/CREDITS.txt`).

## Diğer uygulamalarımız

| Uygulama | Ne işe yarar? | Bağlantı |
|---|---|---|
| **Kur'an Yolum** | Kur'an okumayı ve tecvidi adım adım öğretir | [Tarayıcıda dene](https://latif07.github.io/tecvid-ogren/) · [Android APK](https://github.com/Latif07/tecvid-ogren/releases/latest/download/tecvid-ogren.apk) |
| **Siyer Yolum** | Peygamberimizin hayatı ve dört halife dönemi | [Tarayıcıda dene](https://latif07.github.io/siyer-yolum/) · [Android APK](https://github.com/Latif07/siyer-yolum/releases/latest/download/siyer-yolum.apk) |
| **Poster Hazırlayıcı** | Etkinlik posterleri dakikalar içinde | [Tarayıcıda dene](https://latif07.github.io/GeneratePoster/) |
| **Davetli** | Etkinlikler için oturma planı | [Tarayıcıda dene](https://latif07.github.io/davetli/) |

Bütün çalışmalar: [LT Digital](https://ltdigital.pages.dev)
