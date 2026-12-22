# How a station is written

A station is one thing the player can do afterwards ("Order in a café"). Its words are in `spine1.txt` and `spine2.txt`: two
courses share one station, `de:` German and `he:` Hebrew (some stations have only one of them). The game plays a station in
this order: its words, then practice, then **its sentences and questions**, then **its story**. You write the last two, with a
picture for every sentence. One file per station: `content/<id>.js`. Read `content/hello.js` and `content/cafe.js` first: that
is the level wanted. `cast.js` has the people.

## The text
- **lines**: 5 to 8. At least 3 are sentences `{ en, de, he, pic }`, at least 2 are a question with its answer
  `{ q: {en,de,he}, a: {en,de,he}, pic }`. In the answer the [key words] stand in square brackets (1 or 2 of them).
- **story**: a title `t`, 5 or 6 sentences `s`, a question `q` about it with 3 answers `a` (the FIRST is right), `k` the key word of
  the right answer as it stands there, and `pic` for the question. A real little story: somebody wants something, something goes
  wrong or turns out funny, the last sentence is the point. Warm, silly, never mean. Someone from the cast in it.
- **Every word of the station** is used at least once in its language (in a line or in the story). The two languages say the same
  where they can, so one picture fits both. Where a word exists only in one course's list, use a line with only `de` or only
  `he` (leave the other out), or let the shared sentence differ in a word that the picture does not contradict.
- **Short and natural**: A1.1 3 to 6 words a sentence, A1.2 up to 7, A2 up to 9 (9 is the limit). What people really say. No
  textbook oddities, no word-for-word translation between the languages: each must sound native on its own.
- **Easy for that point of the line**: use the words of this station and of the stations before it (see the order in the spine).
  A few later words are fine; the checker counts them. A1.1 and A1.2: present tense only. A2: the past is fine.
- **German**: right article, case and verb place. du among friends, Sie in shops and offices. Quotation marks „…“.
- **Hebrew**: everyday modern spelling, no nikud, gender agrees (Mia, Lena, Noa, granny: feminine; Tom, Daniel, Ben, Max: masculine).
  Talking to "you": masculine. Quotation marks are plain `"`. The geresh is ׳ as in the word list.
- **English** `en`: the exact meaning in natural English (the player learns from it); where the two languages say different things, one for each: `en: { de: '…', he: '…' }`; plain ASCII quotes (write the string with the other kind of quote).
- `m`: only when the checker takes a word for the wrong one, or a word is no word of the course: `m: { de: { form: 'id' }, he: {} }`
  (`''`: no word to learn). Names of the cast are known already. In a line: `m` beside `pic`. In a story: `story.m`.
- Subjects like war, religion, illness, politics: sober, respectful, neutral, everyday facts (a museum visit, a holiday table, a
  library book). No jokes there, no taking sides, no symbols of hate in a picture (a closed history book or a museum room does).

## The pictures
- `pic: () => '...'` gives the inside of a 768 x 512 svg. Take the parts from `K` (destructure them at the top): places, people,
  things in `tools/pics/own_story.js`, `own_story_shared.js`, `own_words.js` (fig, paper, glass, laptop, phone, plate ...), `own.js`
  (the basics: el, ci, re, pa, ln, at, g, lin, rad, sh, drop ...). Read how the stories in `own_story_de.js` and `own_story_he.js` use them.
- **The picture must say the sentence** to someone who cannot read it. It is seen while the sentence is heard. The one thing that
  matters is big and in the middle; the rest is quiet. Put what is talked about in a speech or thought bubble.
- **No words written in it**, in any language (it would give the answer away or be wrong in the other course). Numbers, prices, ?, !, + and signs are fine.
- Same people, same clothes, same place through a story; things happen left to right. No two pictures of a station alike.
- `S(x, WHO, mood, {L:[x,y], R:[x,y]}, k, y)` is someone standing (head at y-92k, feet at y+216k; y 268, k .95 by default). `fig(...)` without
  `legs` is cut at the waist: only behind a table, a counter or a sofa. Hands `[±90,-90]` up, `[±96,10]` holding something out.
  Moods: happy big sad cry angry surp scared sleep meh sick silly love shy think wink evil. dog(x, y, k, mood, pose): sit stand run lie head peek.
- A colour made by `lin` or `rad` lives for one picture: whatever uses one must be a function called inside `pic`, never a constant.
- Nobody's head under the café's lamp (x 384): it looks like a hat. Nobody floating: feet on the floor, things on a table or in a hand. Nothing important within 20 px of the edge.
- New things you need (a stethoscope, a tent): draw them in your own file from the basics, shaded like the others (lin or rad, sh, gloss), 1 to 3 lines each.

## Working
1. Write the file. `node tools/stations/content.js <id> -w` must say `ok` for each language. Read its `-w` list: is every arrow (word → card) right?
2. `node tools/stations/draw.mjs <id> --sheet <your scratch folder>/<id>.jpg`, then LOOK at the sheet (Read the jpg) and correct what is unclear, cut off, overlapping,
   floating or ugly. `--only s-cafe-0,s-cafe-s2` draws a few again. Look again after correcting.
3. Only your own `content/<id>.js` files and their `pics/st/s-<id>-*.webp`. Nothing else, no git, no recordings.
