# Emoji Tahmin (Tahmin Et / Guess It)

Children's emoji guessing game: countries, fruits and animals, in Turkish and English.
Runs in a browser and as an Android app (Capacitor).

## Run in the browser
    npm test                      # unit tests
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
