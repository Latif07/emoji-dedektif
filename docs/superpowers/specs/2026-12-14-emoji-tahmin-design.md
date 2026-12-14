# Emoji Tahmin Oyunu: Design

**Status:** approved by the person on 2026-12-14.

## Intent
Children guess countries and fruits from emoji clues, in English or Turkish, and learn the other language's word along the way. Similar to the emoji-guessing videos children already watch on YouTube, as an app.

## Goals
- Playable in a browser and as an Android APK from one codebase.
- Two categories in the first release: countries and fruits.
- Two languages: English and Turkish.
- Ages roughly 5 to 10 (my assumption; the person did not correct it).

## Non-goals
Multiplayer, accounts, online leaderboards, ads, analytics, more categories beyond countries and fruits.

## Anti-goals
Anything that collects data about children, shows ads, or needs a network connection to play.

## Constraints
- For personal devices now; may be published to Google Play later, so it must meet Play's children's-app rules (no ads, no tracking).

## Approach (chosen)
Static HTML/CSS/JS, wrapped with Capacitor for Android. Rejected: Flutter or React Native (heavier toolchain for a small game); a native-only Android app (would not run on the web).

## How it plays
- Choose a language and a category.
- Each round shows one emoji clue and three answer options in the chosen language.
- A correct answer scores 10 points; correct after a hint scores 5; wrong scores 0 and shows the right answer with its English and Turkish name.
- A hint removes one wrong option. Stars accumulate on the device. Sound can be turned off.

## Left to the builder
Visual style, exact emoji for each item, and sound effects.
