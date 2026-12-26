# The story studio

Short funny films of about a minute that teach by listening, one for each of the first ten stations of a level. German A1, Spanish A2 and Hebrew A2 have theirs. People, places, things, pictures, acting, sounds and the player are shared (`comprehensible-input/studio.js`, once); a story is one text, `tools/listen/stories/<station>.txt`.

    python3 tools/listen/studio/audio.py <station> <lang>     its recording and the words' times → tools/listen/out/<lang>-<station>/ (raw voices kept in $KW_RAW; story.mp3 is not kept in git here, only on its page)
    node tools/listen/studio/build.js <lang>-<station> …      its page → comprehensible-input/<lang>-<station>/ (also `all`)
    node tools/listen/poster.js <lang>-<station> …            its poster
    node tools/listen/studio/names.js                         every person, place, thing, picture, feeling, pose, act, effect and sound there is

After any change in `tools/listen/studio/`, `player.js`, `play.js` or `tools/live/` build **all** pages: each names the studio.js it was made for (test.js "listening stories" checks). Then add the story to `STORIES` in `comprehensible-input/index.html`.

## The text

    title es="…" he="…"
    poster "the English of a line" +seconds         (% stands for the language's name)
    end 3                                           how long the last picture lives after the last word
    who <key> es=<person[/outfit]> he=… voice=N|F1|F2|M1|M2|M3|G|A|K
    @[+s] <place> who@x,y,size +who@… cam=<who|all|x,y>:<zoom>:<dy> tint=… table=… [keep=1]
    who[>to] <breath before it, s> [rate,pitch,gain] "English"
     es words as word/gloss{pic} …                  ^1 to ^9: moments to act on; a sentence's marks may stand after the gloss
     en.he "…"                                      where a language says something else
     <moment> cue; cue; …                           s start, e end, 1..9, each ± seconds; or seconds after the start

- Two words of the language are two tokens (`por/(please) favor/please`): an underscore belongs only in a gloss or after `=` in a picture.
- `{pic}` a picture on that word; `{pic!}` a new word's: bigger, and it stays the longest; `{pic~}` a little bigger; `{pic!2=shown;english;voice}` over the last 2 words.
- `@+s` counts from the end of the last line: a silent picture. A second one after it needs a larger number, and the next line a breath longer than both.
- Cues: `who feeling[/s] >look L:pose R:pose B:pose L=thing !act/s go:x,y,z/s in:L|R|B/s out:… as:<person/outfit>`; `cam …`; `put id thing x,y,z [back] [soft]`; `move id x,y,z/s arc spin`; `del id [soft]`; `fx name [who|x,y] [s]`; `think who pic s`; `chat …`; `sfx name [gain] [s]`. The R hand is on the right of the screen. Who faints lies there until the next picture.

## What the owner asks of every story

A spicy idea with a turn at the end. The station's own words, heard and seen. A picture in nearly every sentence (feelings and small words too), none alone in a clump. A new word gets its moment: its picture's, never the voice's. **The talking flows**: every sentence is said whole, at one pace a little slower than the game's sentence cards; no word stretched, no stop inside a sentence, no "..." in the middle of one unless somebody hesitates on purpose (after `audio.py`: `python3 tools/listen/flow.py`). Strong feelings in face and body. Nothing jumps: a change of place, clothes or furniture melts, a hand never snaps. Natural hands: an elbow stays below its shoulder unless the hand is over the head. Israelis look Israeli; nobody is a stereotype. Hebrew is the one voice of the game at other pitches, a tenth slower than people speak (its rates in audio.py).
