# KeyWord: notes for agents

KeyWord is a vocabulary game that runs in the browser. You type a word, then its meaning. It is plain HTML and JS, with no build step and no dependencies.
Live at https://ofekhod.github.io/keyword/ (GitHub Pages, served from `main`). Pushing to `main` releases it.
The owner plays mostly on an iPhone (dark mode, Safari), and also on a PC. Check every change at phone size first.

## Working with the owner
- Keep answers short, one topic at a time, in plain words. No percentages anywhere in the UI.
- A change applies to **every course** unless the owner says otherwise. Check Hebrew (right to left), the Greek and Russian keyboards, and eh. If something can't apply to a course, say so.
- When the owner asks "what do you think", give your opinion and wait. Build only after they agree.
- **No wide button under the card, ever** (no Continue, Skip or Check): it is not in the page. Every card goes on by itself: lines check themselves when full, a typed answer is checked after 2.5 s still (app.js, the interval after noGoStall), an answer shown moves on (typedNext/shownNext/autoNext, and noGoStall after 4 s). On-card buttons for a card's own task are fine. Test with `NOGO=1` in tests/phonecheck/driver_rides.js: all rides must finish with no Enter.
- Never edit the main checkout. Work in a git worktree on a branch, then merge to `main` to release.
- Other sessions commit to this repo at the same time. Stage only your own files and hunks, and never run a bare `git stash`. Leave untracked logs you didn't make alone.

## Courses
`de he es pl ru el en eh`. The game's language is English, except **en** (English for German speakers, the game speaks German) and **eh** (English for Hebrew speakers, the game speaks Hebrew).
- **Full courses**: de, he, en and eh must have every feature. es, pl, ru and el are lighter.
- `features.js` is the one table of which course has what. Code asks `KW_FEATURES.has(course, feature)`, and `node tools/features-table.js` prints the gaps. A new feature goes in that table.
- Levels: A1 and A2; Spanish also B1 and B2 (a level exists from 100 words: `LVS` in app.js). A word that looks like its meaning in the player's language drops (`alike.js`, applied in app.js before the pools): very close 2 levels, fairly close 1, down to the first words (diff 0); a false friend keeps its level (compared with its own meanings, plus the `NOT` lists). The player's level is `data.mode` and follows them: the level check (intro.js LOGIC) and F4 only. Stranger Express's swipe deck (intro.js `LOGIC.deckBegin/deckStep/deckNext`, `KW_DECK.run`; app.js `deckWords`/`deckRun`; where it ended: `data.lad.deck`) ranges one level around it; ladder.js `deckJoin` makes its result (right swipes in at step 4, the last 4 left swipes the train's strangers). The first ride never shows the deck (the owner): its strangers are the level check's new words, topped up with new words of the player's level (app.js `deckRun`). On that ride every new word gets the word intro card (app.js `meetIntro`, ladder result `'met'`), never a guess; on it only the foreign word is typed, never its meaning (the owner: less to do). Class words (F2) are German only.
- Each course has its own data files (`<c>-words.js`, `-groups.js`, `-verbs.js`, `audio-<c>.js`, and so on) and its own progress in localStorage. `course.js` swaps a course in.
- UI text goes through `T('English text')`. Translations are in `ui-de.js` (for en) and `ui-he.js` (for eh), and `test.js` fails on a missing one. Hebrew layout must work right to left; use `start` and `end`, not `left` and `right`.

## Core ideas
- **Words climb a ladder** (`ladder.js`, pure logic, runs in Node too). Each word has two sides: d2e (foreign word shown, meaning typed) and e2d (foreign word written). Steps 0–6, with the card's form set by the step:
  - steps 0–3: an intro, tiles or a picture, then half the word;
  - step 4: typed;
  - steps 5–6: typed (e2d) or heard (d2e). **A friend is always asked both ways on one card, by ear** (the owner; `twoOn`, form `known`, card `both`): heard and written, then its meaning written; each side keeps its own step. In every ride and round. Once it is no friend any more, the side missed comes alone: its meaning still by ear after one miss (`it.ear`), after two in a row in writing. Sound off: one side only, in writing.
  - **A new word's first question is its test** (the owner; `words[id].test`, set by its intro card however that was answered, card `check`): the same two-way card, "Almost friends" on it. Up to one mistake a side (a letter, the article, a hint: app.js `submit`, `ladCard.two`): a friend at once. One side missed: that side at step 3, the other done. Both: from step 1. One go a side, no narrowed keys. From then on the usual steps.
  A right answer moves a word one step up, and a miss one step down. On the foreign side below friend, it takes 2 misses in a row to drop a step.
- **Names**: stranger, then familiar, then **friend** (both sides at step 5 or higher), then close friend. "Met" means introduced or seen, for example in a story or a swipe. Friends and met words are the player's progress.
- **Beats**: a session is a string of slots. W, F and R are word cards, N is a new word, S is a sentence or question, P is a picture, E is a single picture. The tier (struggling, normal or strong) picks the beat. That is the only skill rule. All the numbers are in the `DEFAULTS` of ladder.js.
- **The tier: struggling, normal, strong** (ladder.js `tierOf(S)`, kept in `S.tier`; the app reads it as `L.tierOf(data.lad)`). It already exists: never make up another "struggling" rule; use it. It looks at the first-try answers of the last 4 typed word cards (`tierLook`):
  - fewer than 4 answers (`tierMin`): normal;
  - under 75% right (`strugglingBelow`, 2.5 of 4 or less): struggling;
  - all 4 right, no help (`strongFrom` 1): strong;
  - anything else: normal.

  It changes fast and fades fast. It picks the beat, how many steps a right answer climbs (strong: two at a time), the story tiles (app.js `tierLv`) and where the path's new words come from (below).
- **Typing box**: letters on underlines. **A wrong letter is never let in** (the owner): its key flashes red with the soft "nope" (`abStrict`, `abNo`), on a friend's word too, and in the gaps a miss leaves on any card (`abHoleOk`). The Delete key is never the one lit. Only where nothing is told before the answer (a guess at a new word, the test of a word said to be known, a sentence's or grammar card's first try) is any letter taken. Check: `tests/phonecheck/driver_wrongkey.js`. Hints, half words and given endings show as grey guide letters, but the player always types the whole word from its start. After 15 s without progress, the keyboard narrows to help; typing restarts that timer, and a narrowed answer counts as help. On the phone a right answer folds the keys away (`kbFold`) and uncovers the word's picture, dimmed, under them (`kbPicSync`, `.kb-pic`; a drawn `pics/s` picture first): the owner moved it there from the card's corner.
- **The ride's end** (rides.js `dest`, `endLine`; the owner disliked the old summary: "less details, more satisfaction, more fluidity"): one shot, about 6 s. The train stops, the words get off as their faces, the ones the ride was about come last in front with a gold ring and a rising note each, the sign counts them, all jump, the train is off, and it goes on by itself. One line to read. Never bring back a ticket, a date, minutes, tiles or a button there. A ride that opened and has no connection screen: one gold ticket over the hall. A tap goes on at once.
- **What a place looks like** (the owner's "top tier" list, 7 parts):
  - **The station scene** (rides.js `hsScene`, `hall`, rides.css `.kr-hsx`): the whole screen is a place. Behind the train a hall with three lit windows showing the station's own drawings (`stationpics.js`, checked by eye; a new station needs a line there, test.js asks for it; a course with no path: the ride's own words), four skies by the hour, a floor, a bench. The sign hangs above the hall, never over its name.
  - **A word's face** (app.js `faceHTML`, `KW_APP.face(id)`): its drawing, else its emoji on the drawings' cream stage, else a letter badge in its own colour. Used for every round seat; never two bare letters.
  - **Plain emoji** are always shown on the cream stage (`.kb-pic.emoji`, `.kr-em`); a past form borrows its verb's drawing (`lookPic`), only where the picture is looked at, never where it is asked.
  - **The game's own drawings** (`pics/o`, the owner: no Leonardo, "your made art"): for words that had only an emoji or a letter (I, very, also, who, Tuesday, seven, countries). **Every word of every course has a drawing**: a new word needs one too (a picture of `ownpics.js` table P or Q, one the game already has in table R, or a new one). Where one English word means two things, the word itself decides (table F: die Tablette, das Tablet). Drawn as SVG by `tools/pics/own.js` with `own_words.js` (small words, moods, the little people), `own_words2.js` (places, faith, signs, flags) and `own_words3.js` (food, animals, family, things; its `re_<name>` replace older pictures in `pics/s` that were hard to read), then `tools/pics/own_webp.py`; `ownpics.js` says which English meaning shows which, with the word's own language settling the open ones (`F`). `lookPic` takes one only after the word's real picture; only to look at, never asked by. A wide one has a square `-f` for the round seats. New one: draw it, name its words, look at it beside the others, `node test.js`.
  - **The first start** (intro.js, course.js's language choice, `pics/start`, the owner: "it's looking bad"): one sunrise station that glides by as its pages go: grey strangers saying the course's first words, the first friend in colour, the train with friends in its windows; then the level cards as tickets, the levels as stations on a line, the result on the station's sign as the train pulls in. The same place whatever the hour or the theme. `html.kw-dawn` covers the game until it opens.
  - **Three sizes of reward**: a right answer (its chime and the letters), a friend (rays, two rings, a chord), a finished station (pathmap.js `finish`: the whole screen, its friends around it, fireworks, a fanfare; a tap goes on). Keep the steps apart: nothing small may look like the big one.
  - **The map** (pathmap.js): each station its own small picture, dark until the train has been there. **A connection** (rides.js `connect`): the train waits behind the tickets with its doors open.

- **Rides** (`rides.js` and `rides.css`): a session is rides the player picks from tickets. Each ride has a train bar; its end is one shot at the station (**the ride's end**, below), then **connections** to the next rides or the tickets. Nothing interrupts a ride except a short pop when a new friend is made.
  | Code | Ride | What it is |
  |---|---|---|
  | `stranger` | Stranger Express | new words, 8 cards (3 new words) |
  | `friends` | Bond Lane | until 3 new friends |
  | `swipe` | Speed Dating | swipe game, 10 swipes |
  | `circle` | "<topic> Line" | blend-in group rounds |
  | `time` | Time Traveller | one verb's tenses |
  | `tales` | Night Train Tales | a story |
  | `mystery` | Small Talk Express | sentences and questions, 7 cards, the phone rings after the 3rd |
  | `market` | Station Market | shop game |
  | `detective` | Platform Detective | "Who took the key?" |
  | `shuttle` | Morning Shuttle | warm-up, never automatic |

  `LOGIC` in rides.js holds the ticket rule, unlocks and connections (`FOLLOW`). Stranger Express, a story and Small Talk Express lead to Bond Lane, and Bond Lane leads to Speed Dating (only while 20 or fewer words aren't friends yet).
  - **Five tickets**: Stranger Express, Bond Lane, Speed Dating, the **talk ticket** (a story or Small Talk Express, by turns: `LOGIC.talk`) and **Today's special** (the rest in turn; a newly opened ride goes first only once).
  - **Known words go fast** (the owner): in Stranger Express every word swiped right is checked first, one card each (ladder.js `deckJoin` → `ride.check`, card `check`), by **the known-word test** (form `known`, app.js `knownTurn`; the owner): on one card the word is heard and written, then it stands there and its meaning is written; no letters told on the way, no practice after it. Its result as for any new word's test (step list above). Sound off: the meaning shown, the foreign word typed. The ride is that much longer. A new word's intro card has **I know it** (app.js `#gkKnow`, beside I don't know): no practice of it, the next card; the same test comes a couple of cards later (`L.knowIt` → `qual`), as for every new word. (F8 "I know this word" is another thing: never asked again.) driver_rides.js `KNOW=1` taps it on every intro.
  - **One sentence heard and built on every Small Talk Express ride** (the owner; ladder.js `earPick`, card form `orderHeard`): whatever is known of it, even nothing. One with a word of the train's station first (`course.pathAt`), then one with a word not met yet (a way to meet new words), then the one with the most words in play. Its words are met then and asked later; with a new word in it, "Which is its English?" is not asked. Sound off: its meaning shown instead.
  - **The high-speed train** (`hsScene` in rides.js): Stranger Express's departure (every word of its swipe deck, `ride.aboard`, boards, and all of them are counted as met at its end (`ride.met`) a long train with 10 seats, which shoots off) and every ride's end (below). Its state classes are its own (`kr-hs-*`: `kr-pop` is the game's full-screen layer), and every in-between scene has a watchdog (`sceneGuard`) and goes on if it cannot be drawn. driver_rides.js flags a box too big, or anything fixed, inside a ride screen as LAYOUT.
  - **The platform** (the owner's option B): the welcome back (a new game has none: it goes straight to its first station, the owner) is a station platform (lamps, the high-speed train shooting in, a hanging sign with the greeting) and pans down to the tickets by itself after 5 s. A ticket opens to a short overview (name, goal, route with the train running it), the conductor punches it by itself, then the doors close under a "Mind the gap" sign (`depart()`) and the ride starts. No buttons on the way, and no ✕.
  - **First time is smaller** (the owner, not labelled as such): a ride never taken uses `rides.<kind>.first` in ladder.js (Stranger Express 6 cards with 3 words, Bond Lane 2 friends, Small Talk Express 4 cards) and Speed Dating 8 swipes (`swipesNow` in rides.js). The tickets show the real numbers.
  - **Onboarding** (`LOGIC.ONBOARD`, `st.ob`): a new game's first rides are Stranger Express → Speed Dating → Bond Lane → Small Talk Express (`st.obT`: games begun since it joined; always open then), each opening after the one before. No connection screen meanwhile: the destination goes back to the tickets. The suggested ticket glows after 5 s with no tap. Then the usual rules. Saves from before it have no `ob`, so they skip it.
  - **Onboarding on the path** (the owner: de, he): the tutorial **is the first station**, on the same station card as every later one, with nothing else to tap. `st.obP`; the ride asked for is the station's own next step (`st.obK`, `obSync`). **Each step is one short ride, never asked twice** (the owner): path.js `LITE` (3 words, 1 friend; `path.lite`: the tutorial's station), `tutSize`: Stranger Express 6 stops with 3 words, no swipe deck, only the station's words (`ride.own` in ladder.js). Bond Lane's friend may be of any station (the owner): the ride ends when its bar is full, and its step is done then (`path.bond`, `KW_PATHV.bonded`), and only then: a friend made on Stranger Express does not skip it. On every Bond Lane (the owner) the words the level assumes known (`from: 'known'`; German A1 4, A2 9) come after the first 8 cards only (ladder.js `knownWaits`), and each friend comes once before one comes again (`cameN`). Its words not met by its end come right after the next station's own (app.js `pathOrder`). A purple note under the card (`tutSay`) says which step it is. Speed Dating and the other side trips open after it. A new game's first card, made ready unseen under the welcome, gives its word back (`KW_PATHV.unseen`). Test: driver_rides.js with `TUT=1`, `LV='0'` and `RIDES='station,station,…'`.
- **Daily goal** (the owner): a day starts at 4 a.m. local time (app.js `KW_DAY`, `data.day`: the friends and words in play at the day's start). The first day's goal is the tutorial, shown as small train cars in the purple notes (rides.js `tutPips`; `st.tutN` journeys, `st.tutDone` done): "0 of N" in the first ticket note, then after each tutorial ride a note under the next ticket fills its car (`tutStepNote`). after its last ride (on the path: after the station's big finish and the next stop), its own full screen (rides.js `goalScene(true)`, kept by `st.tutNote` until answered): "TUTORIAL COMPLETE", the day's friends and words, what comes next, and the same two buttons as the daily goal, Call it a day and Keep exploring. Never a note over the tickets: a tap to close it started a ride (the owner). From the next day: 3 gold-check places after "friends" in the header (a new friend: a glowing panel grows out of them, app.js `goalPop`, three big gold places, the new one fills with a ring and sparks, then it shrinks back; at 3: they shine, then one gold ✓), and the ride that brings the 3rd ends with the "TODAY'S GOAL" scene, once a day, never mid-ride; it ends with the owner's one exception to "no buttons": Call it a day (gold: the night scene) or Keep exploring (purple: the tickets). Every tutorial ride, the story too, skips its destination and connections.
- **A tap goes on** (the owner): while a right answer, a copied word or a shown miss waits to go on by itself, a tap anywhere on the card or on the picture under it goes on at once (app.js `goArm(fn)` where the wait starts, `goTap`). A new friend's celebration is never cut: a tap does nothing until it has ended (the owner). The first 350 ms do not count (a letter tapped once too often), nor a tap on a button, a link or a word that shows its meaning. A new wait after an answer calls `goArm` too. With no tap every wait stays as long as it was; waits never shrink on a run (the owner turned that down).
- **Bond Lane's seat fills** (the owner): the next friend's seat in the bar fills with every right answer (ladder.js `seatFill`, `S.ride.seat` 0 to 1; a miss takes nothing away; a friend made: the next seat, from empty). No number, no name on it. A new friend's picture glides up from under the keys into it (app.js `friendGlide`; the seat waits full till `seatTake`), on other rides into the FRIENDS count.
- **Bond Lane's easy word** (the owner): every 10 cards while the ride's friends are not all made, a new easy word (app.js `courseC.easy`: most like its meaning, else one of the first and shortest; ladder.js `ride.easy`). Known at sight: a friend at once; else it comes back soon and its next right answer makes it a friend.
- **The path** (the owner; German and Hebrew: a course without `stations-<c>.js` has none and keeps its tickets). Every A1 and A2 word in one **station**; a station is **one thing the player can do afterwards** ("Order in a café": `goal`; `name` is its short name on the map), on four lines A1.1, A1.2, A2.1, A2.2. The two courses share the stations (some only in one). `path.js` is the logic (Node too), app.js `KW_PATHV` the game's side, `data.lad.path` = `{ at, id, start, intro, ok, talk, tale, v: 4 }`.
  - **Made from `tools/stations/`**: `spine1.txt` and `spine2.txt` (the stations and their words), `short.txt` (map name, icon), `content/<id>.js` (its sentences, questions, story and a picture for each: `GUIDE.md` says how), `cast.js` (the people). `node tools/stations/check.js` (every word once), `content.js [id] [-w]` (the texts), `draw.mjs <id|--all>` (the pictures, `pics/st/s-<id>-*`), `build.js` (writes `stations-<c>.js`, `station-lines-<c>.js`, `stationpics.js`: never edit those), `record.sh` (the voices). course.js puts a course's lines into its sentences, questions and stories.
  - **Four steps, in order** (`path.js` `steps`): meet its words (Stranger Express, every word met), 5 friends of them (Bond Lane), its sentences and questions, each once (Small Talk Express with `ride.st`: no word card, no call), its own story (`s-<id>`; never offered elsewhere). A station with no content (yet) has only the first two. An interactive scene as a last step is an open task (the café mock).
  - **No choosing** (the owner): once the tutorial is done, the tickets page is one big **station card** (rides.js `stationCard`): scene, goal, the four steps, the next ride; a tap rides it. Under it only the side trips: Speed Dating, the talk ticket, Today's special. A step finished: its stop fills with a small reward (`stationShow`); the station's end has the big one (pathmap.js `finish`: "You can now: …"). No connections on a course with a path.
  - **Moving on**: at a ride's end (rides.js `afterRide` → `KW_PATHV.advance`), never in the tutorial, when all steps are done; a station passed stays passed (`path.ok`). Then the map's **next stop** scene, before the day's goal scene.
  - The words of the train's station and of the next two are in the course whatever their level (app.js `course`).
  - **Where a game starts**: a new game by its level check (0 beginner: A1.1, 1 A1: A1.2, 2 A2: A2.1); a game that already has words (the owner) at the first station of the level it plays (`data.mode`: A1 → A1.1, A2 and above → A2.1); a game that has words: every station it knows well (3 friends, three quarters of its words met: `path.js` `known`) counts as passed, the train waits at the first it does not. The first ticket page shows the map's **where you start** scene once (`intro`): the train rides there; stations it passed are skipped (a ring).
  - **New words** (ladder.js `nextNewWord` → `course.pathNew`, and Stranger Express's swipe deck, app.js `deckWords`): the station's words in order; once all are met, the next stations' words; a **struggling** player (the tier) gets the earlier stations' words not met first (only a game that started further down the line has any). Words met elsewhere (stories, blending) count at their own station. A new word's card shows its line and station ("New word · A1.1 · Café 1"), nothing more.
  - **Bond Lane's focus set** (ladder.js `hereFirst`, after the easy half): the station's words (or a later one's), and at most one word of an earlier station, the one seen longest ago; a station with too few words met fills the places left with earlier stations' words. Its easy word every 10 cards (`easyMet`, `course.easy`): this station first, then the earlier ones nearest first, then the next ones. The words not seen for a long time (the overdue order, the friend group's turns) keep coming from every station, as before.
  - This station's words waiting in the swipe bank also come in as new words, after its other words (app.js `pathOrder`): a station needs every word met, and must never depend on Speed Dating being taken. An ignored word counts as met.
  - **Speed Dating's new words** (the owner: it stays an exploration tool; app.js `pathBank` → ladder.js `lagoonBank`): in turn, one of the station's (this one's and the next ones', past the few Stranger Express brings next) and one from anywhere at the player's level or one above, at random. A swipe-bank word counts as met for the path only once swiped (`n > 0`).
  - **On screen**: the tickets page has a plain row under its heading (rides.js `pathRow`: a piece of the line, "Your station · A1.1", its name, its friends as 6 small dots; not a ticket); a tap on it opens **the map** (`pathmap.js`, the owner's pick D: a line's stations in rows of four that snake, names only, the state in the dot: gold ✓ all friends, purple ✓ passed, ring skipped, glowing you are here, gray not yet; a tap on a station: its words, gold friends, purple met, gray not yet). A station not passed has **Ride here** (app.js `KW_PATHV.go`, pathmap.js `rideTo`): the train rides there, new words from there on; its words the level assumed known become new words. A station behind the train and not passed shows as skipped (ring). A station not done shows its friends so far as a gold number in its dot. A tab slides its line in (no fade: the page under it never shows). A new game's map (`start`) opens on the page of the player's own level, the train coming in at their station: never a ride through the levels before it (the owner). **A button to press that is not tapped for 3 s breathes with a ring** (the owner): the station card's (`.kr-ask`) and the start pages' Next (intro.js `askArm`). When the train reaches a station (any way), its words the level assumed known become new words (app.js `pathRelease`): else it could never be done.
  - **Assumed words never show** (the owner: "for an A2 player, A1 is just empty"): the words a level assumes known (suspectKnown, `from: 'known'`) are neither met nor friends for the path (`pathMet`, `pathFr`).
- **Stories** (`story.js`, `stories.js`): read line by line, with a tap on any word for its meaning. Every word read becomes met. Questions follow at the end. No buttons (the owner): the book is tapped to open (it glows after 5 s), the word asked has the hint and I don't know (tapping it writes its answer into the box), and every step goes on by itself (`storyAutoOn`); a wrong answer to a question shows the right one for 2 s. Platform Detective's case opens by itself too. On the phone its page never jumps (the owner): a size it needed stays to the story's end (`fitFloor`), the word-asked look (`st-asking`) lasts the whole sentence, and every move glides (`storyGlide`).
  - **Listen first** (the owner): a sentence is said to its end with its picture in the keyboard's place (`storyTell`); only then (`storyTold`) the word asked lights up, and the keyboard rises. A question is said first too, then its answers come in (`st-wait`). Nothing may cut the voice off by itself.
  - **A picture for every sentence and question** (`storypics.js`, `pics/st`, the owner): drawn by us in `tools/pics/own_story.js` (its header says how), one after another in the order things happen, the same people from picture to picture. It fills the whole keyboard area (app.js `sceneOf`, `sceneSync`); a page too tall for its room takes some of it (`sceneRoom`). A new or changed sentence needs its picture. Sentence cards made of tiles show their main word's picture there.
  - `ae` in `stories.js` is the meaning of the **right** answer (`a[0]`).
  `node story-check.js` checks that every word belongs to its course.
- **Hebrew word recordings** (edge-tts, Hila): she misreads some spellings. `tools/he-voice.json` holds the text each repaired clip was recorded from ("אז ככה, X.": said in a phrase, only the last word kept). Never record these again from `he-words.js`. She drops the "a" of a final -ach (write אַ or יְאַ before the ח), ignores ׳ (use a plain apostrophe), and adds vowels at a dagesh. Cut the silence before and after every new clip.
- **Sound and pictures**: every word and meaning is recorded (`audio*/`, mapped in `audio-*.js`), and sentences are in `audio-sent/`. Pictures are in `icons/` (Fluent Emoji) and `pics/`. `ICONS` is keyed by the German words; the other courses take them by main English meaning (icons.js `KW_ICONS_BY_MEANING`, course.js), only for words with no drawn picture and never the tiles with German writing (Mär, Do); then `ICONS_EN` (icons.js), more Fluent emoji by exact main English meaning, checked by eye. On iOS, never send a voice through Web Audio (the silent switch mutes it), and unlock audio on touchend or click. Made sounds all go through `sound.js` (`KW_SND`): one shared context for the game, rides, intro, call and shop. Take it with `KW_SND.live()`, which gives it only while it runs (else wakes it and gives `null`: skip the sound). Never `new AudioContext()` or queue sounds on a stopped one: they all came out together later. Connect every made sound to `KW_SND.out(ctx)`, never to `ctx.destination`: that bus is cut when the page goes away or the clock stalls, and `live()` gives nothing for a moment after the page comes back, so held timers don't burst (`tests/sound-test.js`). Never close the shared context.
- **Saves**: localStorage only. Two tabs: opening the game and every save leave a mark (`tabs.js`, `KW_TAB`); a tab whose copy is older writes nothing and opens again when come back to. Any new code that writes the game's save asks `KW_TAB.ok()` first, and `mark()`s after. `KW_MAJOR` in index.html, raised by hand, asks every player with progress (before the game shows) to keep it or start fresh (`#kwMajor`), so never raise it casually. A game over the page (`body.kwg-on`) hides the app under it, never the dialogs, the map or the language choice.

## Glossary: the owner's words → the code
Several names changed over time. The old names still show up in the code and in what the owner says.

| The owner says | In the code |
|---|---|
| ride, train, ticket | a ride kind in `rides.js` (`KINDS`) |
| ticket page, "Where to today?" | the picker, `pickNext()` in rides.js |
| talk ticket, story or sentence slot | ticket 4: `LOGIC.talk` (`TALK` = tales, mystery) |
| unlock moment, a ticket coming alive | `unlockShow()` / `.kr-unl-go` in rides.js: every ticket the first time it opens (`st.shown`) |
| suggested ticket, glow, highlight | `glow()` / `.kr-hl` in rides.js, onboarding only |
| destination, arrival, the train pulls in | the ride's end at the station, rides.js `dest` |
| connection, train switch | `connect()` and `LOGIC.connections` / `FOLLOW`, rides.js |
| Stranger Express, new words | `stranger` |
| Bond Lane (was Friendship Line), bonding | `friends` |
| Speed Dating, swipe game, swipe card (was Lazy Lagoon) | `swipe` kind; feature `lagoon`; `games/lazy.js`, `lazyvocab.js` |
| Small Talk Express (was Mystery Ride), sentence/question lane | `mystery` |
| Blend in, "<topic> Line", Circle Line, groups, adventures | `circle` kind; `groups.js`, `<c>-groups.js` |
| Time Traveller, tenses | `time`; `verbs.js`, `<c>-verbs.js` |
| Night Train Tales, story | `tales`; `story.js`, `stories.js` |
| Station Market (was Market Pier), shop game | `market`; `games/shop.js` |
| Platform Detective, the case, "Who took the key?" | `detective`; `suspect.js` |
| Morning Shuttle, warm-up | `shuttle` |
| phone call (Jonas / Noa) | `call.js`, `calls/`, feature `calls` |
| step, stage, level of a word | `step` 0–6 on each side, `ladder.js` |
| German side / foreign side / writing it | `e2d` (meaning shown, foreign word written) |
| meaning side / translation | `d2e` (foreign word shown, meaning typed) |
| stranger, familiar, friend, close friend | `names` in ladder.js; friend = both sides at step ≥5, `isFriend` |
| met words | introduced or seen words waiting to be practised (`S.wanted`, `lineMet` in app.js) |
| friend pop, celebration, new friend card | `friendPop` (on the ride), `friendParty` (app.js) |
| beat, the rhythm of cards | `beats` in ladder.js (W F R N S P E slots) |
| learning group / friend group | the W and F cars; `learnTop` and the friend group, ladder.js |
| half word, part of the word | `halfStart` / `halfEnd` forms, `halfHint` in engine.js |
| tiles, building the word | `tiles` form |
| grey letters, light grey help | guide letters (`guideOn`, `gPre` / `gPost`, `data-g`) in app.js |
| keyboard narrows, keyboard help, the 15 s | the fade (`fadeVal`, `longFade`, `kbCaps`) in app.js |
| hearing card, pick the words you heard | feature `hearing`; `hear-en.js` for en and eh |
| introductions, new word showcase | the intro step (0) and the showcase intro of new words |
| first steps, beginner | `starter.js` |
| Welcome back card | rides.js (after more than an hour away) |
| map, Arcade Isles | `map.js`, `map-<c>.js`, `games/` |
| path, stations, line, A1.1, next stop, where you start | the path: `path.js`, `stations-<c>.js`, `pathmap.js`, app.js `KW_PATHV`, `data.lad.path` |
| struggling, normal, strong | the tier, ladder.js `tierOf` (see Core ideas) |
| sticker book | `stickers.js` |
| circle (5 friends, header dots) | the old milestone, now dropped from rides. Don't confuse it with the `circle` ride kind (Blend in) |
| levels A1 / A2 (F4), class words (F2) | feature `levels` (`<c>-levels.js`), `classWords` (German only) |
| stamp, version | `version.txt`, `KW_V`, `?v=` in index.html (see Release) |
| reset everyone, major version | raising `KW_MAJOR` (each player picks: keep or start fresh) |

## Files (the important ones)
- `index.html`: the page, its CSS and the script order.
- `app.js`: all the UI and cards (big; search it, don't read it whole).
- `engine.js`: grading (half hints, close-enough answers). `hebrew.js`: Hebrew grading (nikud and final letters free, Latin letters accepted).
- `ladder.js` (what comes next), `rides.js` (sessions), `core.js`, `starter.js` (the first steps), `intro.js`.
- `call.js` and `calls/`: the phone call (de and he only). `suspect.js`: the detective game. `games/`: the arcade games (memory, crush, lazy = the swipe game, lineup, shop). `map.js`: the map.
- `tools/`: data and audio generators. `tests/sim/`: ladder simulations of players.
- `README.md` is the player-facing description and is partly out of date. Trust the code and this file.

## Checks before a release
1. Run `node --check` on the files you changed, then `node test.js`, which must end with "all passed". Run the data checks you touched (`he-check.js`, `story-check.js`, `es-check.js` and so on).
2. If the change shows on screen, run the quick phone layout check. It runs headless Edge in a phone-size iframe; see `tests/phonecheck/run.sh`.
   `QUICK_DIR=<scratch> PORT0=8840 CS="de he eh es el" bash tests/phonecheck/quick.sh` must end with "quick: N runs, 0 problems".
   - Run it on its own: running it alongside other headless runs gives false errors.
   - The full check (`phonecheck.sh`, all levels and sizes) runs only on request or for a big structural change.
3. If you changed rides, run `tests/phonecheck/driver_rides.js` as `driver.js` in a work dir with a seed that opens the rides. It should end with "all rides done".
4. To add a new card or screen, add it to a driver so the layout check sees it.
5. Use a free port of your own for test servers (not 8765, which is the owner's dashboard). Stop only the servers you started.

## Release
1. Commit your change.
2. **Stamp** the version, so phones drop their cached files. Then commit "Stamp $v":
   ```
   v=$(date +%Y%m%d%H%M%S) && sed -i "s/?v=[0-9]*\"><\/script>/?v=$v\"><\/script>/g; s/\.css?v=[0-9]*\">/.css?v=$v\">/g; s/window.KW_V = '[0-9]*';/window.KW_V = '$v';/" index.html && printf '%s\n' "$v" > version.txt
   ```
3. Run `git fetch` and merge `origin/main`. If only the stamps conflict, keep yours.
4. Run test.js again, then `git push origin HEAD:main`.
5. Run `gh run watch` on the Pages deploy (if it fails, rerun it).
6. Confirm the live site: `curl -s "https://ofekhod.github.io/keyword/version.txt?x=$RANDOM"` must equal your `$v`. Report a release as live only after this.

Don't merge `feat/full-courses`.
