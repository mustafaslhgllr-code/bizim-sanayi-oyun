# Shared brief for every agent working on the Drag and Park games

## Project

"Bizim Sanayi" is an original isometric browser garage game: plain HTML/CSS/JS, classic scripts that share globals, 2D canvas, no build step, no libraries, no Node on this machine. The player runs a repair shop in a Turkish industrial district ("sanayi"), buys and upgrades cars and enters night races ("Gece yarışları": Drag, Drift, Park). The owner plays on an iPhone (held upright; the game rotates itself to landscape) and on a PC. All in-game text is casual Turkish. Code identifiers and comments are Turkish too; write code in the dense style of `deneme\js\drift.js`.

The owner called the old race mini-games "terrible" and asked for realistic, beautiful games ("harikalar yarat"). Drift was already rebuilt as a full-screen top-down driving game (`deneme\js\drift.js`) and the owner liked it. Drag and Park must be clearly at or above that level.

ROOT is the working directory of this session. The trial copy of the game is `ROOT\deneme` (index.html, style.css, tema.css, js\*.js). The live game sits in ROOT itself (`ROOT\index.html`, `ROOT\js`, `ROOT\style.css` ...): never touch it.

## Hard rules

- Never open, fetch or modify anything on port 8347 (the owner's live game with their real save). Tests run only through the runner script below (localhost:8348).
- No browser tools (Browser pane, Chrome, computer use). Do not start or stop servers. Do not stop any process. Do not download or install anything. No external network requests. No new dependencies; no image, audio or font files: everything is drawn on canvas and synthesized with WebAudio.
- Edit only the files your role is given. Shared game files (`deneme\index.html`, `deneme\style.css`, `deneme\tema.css`, `deneme\js\main.js`, `race.js`, `ekstra.js`, `drift.js`, `render.js` and every other existing file) are read-only. If a shared file needs a change, say so in your final answer; the lead will do it.
- Do not delete files you did not create.
- Cars are drawn only with the game's own functions (`drawCarSide` from the side, `driftArabaCiz` from above) and the plain look object. The owner forbade changing how cars look.

## Code facts (verified by the lead)

Script order in `deneme\index.html`: yan, data, segment, state, special, mods, market, render, dekor, foto, gallery, race, web, repair, reviews, dobi, kelebek, kedi, crew, people, info, drift, drag, park, ekstra, elisi, oyunlar, oyunlar2, main, ogretici. `drag.js` / `park.js` are linked already together with `drag.css` / `park.css`. Top-level declarations are shared globals. At load time a file may only use things from earlier files; inside functions (which run later) everything is available.

Helpers:

- main.js: `$(id)`; `fmt(n)` integer with tr-TR thousands separators; `sec1(t)` gives "14,3 sn"; `price(n)` coin html; `closePanel()`; `toast(text)`; `audio()` returns the AudioContext (creates or resumes it) or null; `ac` (the AudioContext or null); `tone(freq, delay, dur, type = 'triangle', vol = .12)` schedules a beep (needs `ac`); `gurultu(delay, dur, freq, vol, filterType = 'bandpass', q = 1)` filtered noise burst (needs `ac`); `sfx(name)` with names coin, start, buy, no, level, shift, perfect; `engineSound(k)` one global engine voice (k = 0 stops it); `S.sound` is the sound on/off setting.
- dobi.js: `quiet()` is true when sound is off or audio is not running.
- state.js: `S` (save state: `S.cars`, `S.lvl`, `S.beaten` ...), `newCar(id, modelKey, color)`, `carById(id)`, `carPerf(car)` (hp-like number: about 59 for the starter Renault 9, up to about 1000 for a maxed Bugatti), `pick(array)`, `save()`, `emit` / `on` events.
- market.js: `rnd(a, b)`. render.js: `shade(hex, f)` (f below 1 darker, above 1 lighter), `poly(g, pts, fill, stroke, lw)`.
- data.js: `MODELS[key] = { name, perf, W, wheels: [rearAxleX, frontAxleX], r, body: [[x, y], ...] }` (side profile, x from rear (-) to nose (+), y up, ground at y = 0, about 2 units long, 1 unit is about 2.1 m). Keys include broadway (Renault 9, perf 60, W 1.2), vosvos, murat, r12, i20, leon, clio, audi, bmw, merco, mclaren, lambo, bugatti (perf 720, W 1.36), amggt. `car.up` keys: engine, turbo, nitro, ecu, hava, yakit, sogut, mani, sanz, debri, tires, sus, hafif. `RIVALS`: the 10 drag rivals `{ name, car, c, perf, skill, prize }`.
- special.js: `drawCarSide(g, look, spin)`: side view, nose to +x, y up (caller flips y with `g.scale(px, -px)`), `look` = the car object or `{ m, c, rim, spoiler }`, `spin` = wheel rotation in radians.
- drift.js: the reference for the overlay pattern, input, HUD drawing, sound, the frame loop and how a game ends. `driftArabaCiz(g, look, sek, st, fren)` draws a car from above (nose +x, metres); `sek` is built in `driftBaslat` (K = 2.1 m per unit, half width = W * .72).
- ekstra.js: `tutus(car)` grip factor .62 to 1; `DRIFTCI`, `PARKCI`; `turSonuc(...)`.
- race.js: `RACE_LEN = 400`, `GEAR_TOP`, `GEAR_PULL`, `GREEN = [.84, .95]`, `makeRunner(look, perf, up)`, `carRunner(car)`, `runStats(runner)` gives `{ t, t100, top }` for a flawless automatic run, `topSpeed(r)`, `rpmOf(r)`, `stepRunner(r, dt)`, `shiftGear(r)`, `stepRival(r, dt, skill)`, `raceSonuc(...)`, `tamOyun()`.
- yan.js: on a touch phone held upright it rotates `<body>` 90 degrees and swaps `innerWidth` / `innerHeight`. It dispatches a `yan` event on window on EVERY resize or viewport change (not only when the orientation flips).

## Integration contract (already wired by the lead)

- DRAG: `startRace(car, idx, rv)` calls `dragBaslat(car, idx, rv)`. `idx` = index in RIVALS (or -1 for the daily duel), `rv = { name, car, c, perf, skill, prize, duel? }`. Fuel is already paid. The game ends by calling `raceSonuc(car, idx, rv, win, sure, fis)` exactly once (`sure` = the player's 400 m time in seconds, 0 if not finished; `fis` = JSON-safe object that contains `ipucu`). The result panel shows `dragFisHtml(fis, r)` at its top (`r = { win, coins, gems, first, rv, idx, time, carId, fis }`).
- PARK: `parkBaslat(idx, r, car)` with `r = PARKCI[idx] = { name, car, c, puan, prize }` (targets 150, 210, 255 out of 300). The game ends by calling `turSonuc('park', idx, r, car, puan, [s1, s2, s3], { ozet, ipucu })` exactly once; the player wins when `puan >= r.puan`. The result panel prints "Puanın: <puan> (s1 + s2 + s3), rakip: <r.puan>", then `ozet` (HTML), then the reward or `ipucu`.
- Both: one top-level state variable (`let drg = null` / `let prk = null`); while it is non-null the garage behind is paused. Set it to null before calling `raceSonuc` / `turSonuc`. The game is a full-screen overlay appended to `document.body` (`#drg` / `#prk`: position fixed, inset 0, z-index 60) holding one canvas plus touch buttons, like `#drf` (see `deneme\style.css` lines 401-412: note how `#drf button` resets the game's heavy generic button styling). Global names start with `drg` / `DRG` / `drag` or `prk` / `PRK` / `park` (taken already: `PARKCI`, `parkedAt`). CSS classes start with `drg-` / `prk-`.
- The result panel is the game's small modal: 450 px wide at most, 16 px padding, at most 94 percent of the viewport height. On an 812x375 phone that leaves about 250 px of height for content before it scrolls.
- Timing rule: all game logic advances only inside the step function (`dragAdim(dt)` / `parkAdim(dt)`) called from the frame function (`dragKare(now)` / `parkKare(now)`). No `setTimeout`, `setInterval`, `Date.now` or `performance.now` in game logic.
- Phone: the game always sees a landscape viewport of about 812x375 CSS px. Use the CSS variables `--sl --sr --st --sb` for notch padding. For pointer input use only `clientX` / `clientY` and `getBoundingClientRect()` (patched for the rotation); never `offsetX`, `pageX`, `screenX`, `movementX`. Multi-touch must work. Touch buttons show under `@media (hover: none), (pointer: coarse)`. Target a steady 60 fps on an iPhone: no `shadowBlur` or canvas filters per frame, cache static layers, modest particle counts.

## Test runner (the only way to run the game)

A local test server is already running. Run a scenario file inside the real game in a hidden Edge window:

```
powershell -NoProfile -ExecutionPolicy Bypass -File "_yedek\araclar\oyun-test.ps1" -Senaryo /model3d/cikti/<folder>/<file>.js -Ad <name>
```

Options: `-Telefon` (touch phone, landscape 812x375 at 2x), `-Dik` (touch phone held upright 375x812: the game rotates itself, as on the owner's iPhone), `-Boyut 1100x700` (PC size, default), `-Butce 12000` (virtual ms budget; raise it for long scenarios), `-Ek "a=1&b=2"` (extra query, read with `T.q.get('a')`).

It prints `{ ad, sonuc, hatalar }` (`sonuc` = what the scenario passed to `T.bitir`; `hatalar` = every script error since page load, syntax errors included, as "message @ file:line:col") and the path of a page screenshot `model3d\cikti\ekran-<name>.png` (view it with the Read tool). One run takes about 5 seconds. If it reports that the test server is down, stop and say so in your answer.

A scenario is a plain JS file executed inside the game page (all game globals are visible). Helper object `T`:

- `T.bitir(data)` finish and report (must be called once).
- `T.araba(modelKey, upObject, color)` a test car that is not added to the save, e.g. `T.araba('bmw', { tires: 2, nitro: 1 })`.
- `T.rafDurdur()` turns `requestAnimationFrame` into a no-op so nothing advances by itself.
- `T.kare(frameFn, n, stepMs = 16.67)` calls a frame function n times with fake, evenly increasing timestamps.
- `T.tus('ArrowUp')` / `T.tus('ArrowUp', false)` key down / up. `T.isaret(element, 'pointerdown' | 'pointerup' | ..., x, y, pointerId)` touch on an element.
- `await T.tuval(canvas, 'name')` saves a canvas as `model3d\cikti\name.png`. `await T.bekle(ms)`.

Working example: `model3d\cikti\ornek-senaryo.js` (drives the drift game). The harness is `model3d\cikti\oyun-test.html`. In tests `save()` does nothing and the save has one car (`S.cars[0]`, an unmodified Renault 9), level 5, no rivals beaten. Prefix every file you create and every `-Ad` value as your role says, so parallel agents never collide.
