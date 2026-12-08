# KeyWord

A small browser game for learning German vocabulary by typing.

- German → English and English → German cards, each with its own confidence.
- Words you know less well come up more often; new words join as you master the current ones.
- A1 and A2 word lists, plus a mode for words from your own class.
- Recorded pronunciation and a picture for every word.
- Progress is saved in the browser, on the device you play on.
- Voice mode: every card is spoken and you answer by speaking. One tap (or Space) starts the microphone. It is on by default on phones and needs a browser with speech recognition (Chrome, Edge, Safari), a microphone and an internet connection.

## Play

Open the published page, or open `index.html` from this folder in a browser. There is nothing to install or build.

Keys: type and press Enter. Space replays the word, Esc opens the settings, F2 the class words, F4 switches mode.

## Files

- `index.html`, `app.js` — the page and the interface.
- `engine.js` — grading and the choice of the next card; `node test.js` runs its tests.
- `words.js`, `a1.js`, `a2.js` — the vocabulary.
- `audio/` — recorded pronunciations (mp3).
- `sentences.js` — about 6,100 short practice sentences made of the class words, written and reviewed by machine.
- `audio-en/` — recorded English meanings and the spoken phrases of voice mode (mp3).
- `icons/` — pictures: Microsoft Fluent Emoji, MIT licence (see `icons/LICENSE.txt`), plus drawn number and calendar tiles.
