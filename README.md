# Miller Motel

A point-and-click adventure: the Miller family (Dad, Mom, Anthony, Ava and Adriana) search
a motel for their dog.

## Playing

Open `dist/index.html` in a browser (double-clicking it works; no server needed). That's the
built copy: one file, `dist/bundle.js`, made from the scripts in `js/`. Changes to `js/` don't show
up there until you build again:

```
npm run build        (or: node tools/build.js)
```

`index.html` at the top loads the scripts in `js/` directly: that's the working copy, handy while
making changes.

- Click a verb, then something in the scene. Right-click does the suggested verb.
- Click a family portrait, or press 1–5, to switch who you're playing. Tab opens the Switch window.
- Each person has their own pockets (the slots under the portraits). Use a verb on something in
  them like anything else; to hand it over, click Give, then the item, then who (or what) to give it to.
  Use works the same way: click Use, then the item, then what to use it with. Use on its own,
  on something in the scene, plays it, turns it on or opens it.
- Everyone starts with their airbuds in, playing their own song on repeat: you hear whoever you're
  playing as. Turn off (or Use) their Airbuds for quiet. The music starts once you click in the game
  (browsers don't allow sound before that).

## Music

The airbud songs are the MIDI files in `music/`; `tools/music.js` packs them into `js/musicdata.js`,
and `js/music.js` plays them on recorded instruments. Which file is whose is the `SONGS` list at the
top of `tools/music.js`; `SONG_TWEAKS` in `js/music.js` changes a song's tempo, or the instrument,
octave or volume of one of its parts.

The instruments come from `tools/soundfont.js`, which downloads the ones the songs use (once: they're
kept in `tools/.soundfont-cache/`) and packs just the notes needed into `js/soundfont.js`. The build
runs both tools, so after changing a song or a tweak, just build.

Instrument recordings: the FluidR3 General MIDI soundfont by Frank Wen, released under the
[Creative Commons Attribution 3.0](https://creativecommons.org/licenses/by/3.0/) license, as rendered
by [midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts).

## The code

`index.html` loads the scripts in `js/`, in order. They're plain scripts sharing one global
scope. The top of `js/core.js` describes how the game is put together and what each file holds.

Anything about the world that can change (doors, lights) lives in `state` and is changed only
with `setState({ ... })`. That keeps the saved room pictures up to date.

## Tests

Needs [Node.js](https://nodejs.org).

```
node tests/run.js              run every test
node tests/run.js door stack   run some of them
node tests/run.js --update     save the current results as the expected ones
```

Each test in `tests/cases/` plays part of the game without a screen and lists what happened.
The runner compares that list with the saved copy in `tests/expected/`, so any change in
behaviour shows up as a failure. After a change you meant to make, check the differences,
then run with `--update`.

`node tests/tools/screenshot.js out.png [--js "code"] [--wait ms]` takes a picture of the game
in a hidden Edge or Chrome window. `--js` runs code in the game first, for example
`--js "activeIdx = 4"`.
