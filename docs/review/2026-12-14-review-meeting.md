# Review meeting notes — 2026-12-14

Roles were played by the author, not by real testers. Child-facing points are predictions to verify with real children (see child-playtest.md).

## Fixed in this pass
- **Flags on Windows:** flag emoji render as letters on Windows 10/11 in Chrome and Edge. Flags are now bundled Twemoji SVGs (`www/img/twemoji/`, CC-BY 4.0).
- **Recent repeats:** the last 3 items are not repeated when enough items remain.
- **Animals category** added (12 items).
- **Sound:** a sound toggle is on the game screen; one shared audio context (previously one per answer).
- **Read aloud:** 🔈 reads the three options; the correct answer is read after each answer (browser speech support required).
- **Score display:** icons with numbers (⭐ stars, 🏅 best), instead of text labels.
- **Best score:** shown on each category button.
- **Android back button:** returns to the menu from a game; exits from the menu (Capacitor App plugin).
- **Errors:** the load error is shown in Turkish and English.
- **Favicon 404** removed.

## Open items
- Hint and option layout not yet checked by a designer.
- Non-reading children (around age 5): options are text only; the 🔈 button is the workaround. Picture options would be better.
- Turkish and English speech depends on the device's installed voices.
- Only 12 items per category; more content needed for repeat play.
- No parent area (sound/time settings, reset progress).
- Hardware back, flags and speech not tested on a real Android device (APK build is blocked in the build environment).
- Commits are authored with a placeholder email; set your own before publishing to GitHub.

## Product owner view
- Add categories (vehicles, colours, vegetables, numbers) with the same JSON shape.
- Add difficulty levels: fewer options for age 5–6, more clues for 9–10.
- A short "well done" ending after a set of rounds, to replace the endless loop.
- Parent area before any public release.

## UX view
- The score line should be readable at a glance; done with icons.
- Feedback is small; a short celebration animation would help.
- Big tap targets: buttons are at least 56 px tall.

## QA view
- Automated: 22 unit tests (`npm test`), plus a headless Chrome smoke test that plays three rounds, checks the flag image loads, and checks no console errors (`e2e/smoke.mjs`).
- Not automated: real device behaviour, speech, Android back button.

## Developer view
- Logic is tested; the UI is covered only by the smoke test.
- Capacitor version: check the latest stable at build time.
- Android build needs a machine with Android SDK and Java 17+.
