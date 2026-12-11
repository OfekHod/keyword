# KeyWord

A small browser game for learning German vocabulary by typing.

- German → English and English → German cards, each with its own confidence.
- Words you know less well come up more often; new words join as you master the current ones.
- A1 and A2 word lists, plus a mode for words from your own class.
- Recorded pronunciation and a picture for every word.
- Progress is saved in the browser, on the device you play on.
- Voice mode: every card is spoken and you answer by speaking. One tap (or Space) starts the microphone. It is on by default on phones and needs a browser with speech recognition (Chrome, Edge, Safari), a microphone and an internet connection.

## Courses

Two courses, chosen with a flag on the first visit and switched later from the menu (phone) or the `language:` control at the bottom (computer):

- **German** for an English speaker: everything above.
- **Hebrew** for an English speaker: about 1,500 words at A2 level, shown with nikud, with a transliteration after the answer. Word cards, new-word cards, listening cards, groups, adventures and voice mode; no sentences, grammar, tenses or class words. A Hebrew answer is typed in Hebrew letters (nikud never, final letters either way) or as it sounds in Latin letters.

Each course keeps its own progress in the browser: German in `keyword.v1`, Hebrew in `keyword.he.v1`; `keyword.course` holds the chosen course.

## Play

Open the published page, or open `index.html` from this folder in a browser. There is nothing to install or build.

Keys: type and press Enter. Space replays the word, Esc opens the settings, F2 the class words, F4 switches mode.

## Files

- `index.html`, `app.js` — the page and the interface.
- `engine.js` — grading and the choice of the next card; `node test.js` runs its tests.
- `words.js`, `a1.js`, `a2.js` — the vocabulary.
- `course.js` — the course chooser, and what the Hebrew course swaps in.
- `hebrew.js` — Hebrew text helpers and the grading of a Hebrew answer (the switch `ACCEPT_TRANSLITERATION` is at its top).
- `he-words.js`, `he-groups.js` — the Hebrew vocabulary and its word groups; `node he-check.js` validates them.
- `audio/` — recorded pronunciations (mp3).
- `sentences.js` — about 6,100 short practice sentences made of the class words, written and reviewed by machine.
- `audio-en/` — recorded English meanings and the spoken phrases of voice mode (mp3).
- `icons/` — pictures: Microsoft Fluent Emoji, MIT licence (see `icons/LICENSE.txt`), plus drawn number and calendar tiles.
