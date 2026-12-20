# KeyWord

A small browser game for learning German vocabulary by typing.

- German → English and English → German cards, each with its own confidence.
- Words you know less well come up more often; new words join as you master the current ones.
- A1 and A2 word lists, plus a mode for words from your own class.
- Recorded pronunciation and a picture for every word.
- Progress is saved in the browser, on the device you play on.
- Voice mode: every card is spoken and you answer by speaking. One tap (or Space) starts the microphone. It is off by default and needs a browser with speech recognition (Chrome, Edge, Safari), a microphone and an internet connection.

## Courses

Three courses, chosen with a flag on the first visit and switched later from the menu (phone) or the `language:` control at the bottom (computer):

- **German** for an English speaker: everything above.
- **Hebrew** for an English speaker: about 1,900 words in two levels, A1 (the class textbook's words and the everyday basics) and A2, switched with F4 like the German modes, shown in their everyday spelling (the one that is typed; nikud on it with the setting "Show vowel points"), with a transliteration after the answer. Word cards, new-word cards, listening cards, groups, adventures and voice mode; sentence rounds (order, read, listen, write) and the hearing card from its own recorded sentences (`he-sentences.js`), questions, grammar gap sentences and tense cards; no class words. A whole Hebrew sentence is typed in Hebrew letters (nikud, punctuation and final letters free; a small slip is close enough). A Hebrew answer is typed in Hebrew letters (nikud never, final letters either way) or as it sounds in Latin letters.
- **Spanish** (Spain) for an English speaker: about 2,800 words in four levels, A1, A2, B1 and B2 (A1 and A2 by the level of the English meaning; the B1 and B2 words written as such, `es-levels.js`), switched with F4. Nouns are typed with el or la (blue and pink, with a tap card after an article slip); the marks on letters (á, ñ) are optional when typing. Word cards, groups, adventures and voice mode; no sentences, grammar, tenses or class words.

**Levels.** A new game starts with a level check of 10 swipes. It starts at A1. Until the first word new to the player, every word known moves it up a level; after that, two known in a row move it up and a new one moves it down. The game then starts at the highest level the player clearly knows, one higher when about 7 in 10 of its words were known. The player's level then moves only by the level check or F4.

**Stranger Express.** Each train starts with a swipe deck (no counter) that ends at the 4th word swiped "new to me" or after 10 cards, whichever comes first, at most one level above or below the player's level. At the player's level, a known word moves it up (after a new one in this deck: two known in a row), and only 3 new in a row move it down; one level up, one new word brings it back; one level down, one known word brings it back. Inside a level a known word makes the next one harder and a new one easier (difficulty 1 to 3; words close to English are easy). The next train's deck starts where this one ended. A word swiped right joins as a met word, typed on both sides (step 4, one before friend). The train's 4 strangers are the words swiped left, topped up with the last cards swiped right when fewer than 4 were. Then every word swiped (4 to 10) pops up on a night platform as its box, the strangers in green; a high-speed train shoots in, they board one by one, and it shoots off (no tapping); on the ride each one gets a word intro card: the word and its sound, then its meaning (letter by letter) and picture, then its meaning typed, then the word itself. After that, only the regular rules.

Each course keeps its own progress in the browser: German in `keyword.v1`, Hebrew in `keyword.he.v1`, Spanish in `keyword.es.v1`; `keyword.course` holds the chosen course.

## Play

Open the published page, or open `index.html` from this folder in a browser. There is nothing to install or build.

Keys: type and press Enter. Space replays the word, Esc opens the settings, F2 the class words, F4 switches mode.

## Files

- `index.html`, `app.js` — the page and the interface.
- `engine.js` — grading and the choice of the next card; `node test.js` runs its tests.
- `words.js`, `a1.js`, `a2.js` — the vocabulary.
- `intro.js` — a trial: four tips over the first cards of a new player. It only reads the page; delete the file and its script line to remove it. `?intro=1` shows it again.
- `rounds.js` — a trial: the game in short rounds ("Make 10 friends", then "Make 5 new friends") with a bar under the card in place of the momentum bar and a screen at the end of each round. It only reads the saved game; delete the file and its script line to remove it.
- `course.js` — the course chooser, and what the Hebrew course swaps in.
- `hebrew.js` — Hebrew text helpers and the grading of a Hebrew answer (the switch `ACCEPT_TRANSLITERATION` is at its top).
- `he-words.js`, `he-groups.js` — the Hebrew vocabulary and its word groups; `node he-check.js` validates them. `he-levels.js` — each word's level, A1 or A2 (the textbook's words are A1). `he-points.js` — each word's everyday spelling with nikud, written by `node he-points-make.js` (run it again after changing he-words.js).
- `he-sentences.js` — the Hebrew course's 1,469 sentences (Hebrew, English, word ids), recorded in audio-sent/he-*.mp3: its sentence rounds and its hearing card; `node he-sent-check.js` validates them. A typed sentence is graded by `hebrew.js` gradeSentence.
- `he-grammar.js` — the Hebrew course's grammar gap sentences (present-tense verb endings, adjective agreement, את before a definite object, של and prepositions with endings: 205 items, A1–A2), their rule boards and how an answer is graded (nikud, final letters and Latin letters free; the other gender accepted with אני / אנחנו). Written and independently reviewed in keyword-sentences/he-grammar; the sentences are recorded in audio-sent/he-*.mp3.
- `es-words.js`, `es-groups.js` — the Spanish vocabulary and its word groups; `node es-check.js` validates them. `es-levels.js` — each word's level, A1 or A2, written by `node tools/es-levels-make.js` (run it again after changing es-words.js). Greek, Polish and Russian have no levels yet: they start at Beginner (A1 and A2 shown grayed out, coming soon).
- `audio/` — recorded pronunciations (mp3).
- `audio-he/`, `audio-he-en/`, `audio-es/`, `audio-es-en/`, with their maps `audio-he.js` and `audio-es.js` — the recorded words of the Hebrew and Spanish courses and their English meanings (Microsoft neural voices through edge-tts).
- `sentences.js` — about 6,100 short practice sentences made of the class words, written and reviewed by machine.
- `hear-en.js` — the hearing card of the English courses (en, eh): which words are heard in a recorded English sentence and which sound-alike wrong words go with them. Their sentences are recorded in `audio-sent/en-*.mp3` (en-US-AriaNeural).
- `en-grammar.js` — the grammar gap sentences of both English courses (293: present simple, present continuous, past simple, plurals, a / an / the, in / on / at, question words), each with its German and its Hebrew meaning and the rule boards; built from `keyword-sentences/en-grammar` (written, then reviewed twice independently). Recordings: `audio-sent/en-<key>.mp3`.
- `qa.js` — the German question and answer cards (70 pairs in 5 levels) and how they are chosen: a round of three comes in turn with the sentence rounds.
- `story.js`, `stories.js`, `story.css` — short stories read sentence by sentence (every word tapped shows its meaning and joins the player's cards), then a few questions, harder as the last answers go better (no end card: the game goes on). The story grows on the card as it is read, and every sentence is said (recorded by `python tools/story_audio.py`, into `audio-sent/`). A story takes every second S slot of the ladder (`storyEvery` in ladder.js), and every S slot of a player who is struggling; a beginner reads one after each starter step. `stories.js` holds them for every course (10 beginner stories each, and A1 and A2 stories in German), all written for the game; `node story-check.js [course] [-v] [-w]` checks that every word of them is a word of its course. The German line of a sentence or question card is tapped for meanings the same way (a tap before translating counts as a hint).
- `audio-en/` — recorded English meanings and the spoken phrases of voice mode (mp3).
- `icons/` — pictures: Microsoft Fluent Emoji, MIT licence (see `icons/LICENSE.txt`), plus drawn number and calendar tiles.
