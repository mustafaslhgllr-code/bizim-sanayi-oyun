# DRAG (400 m): final design

Code in `deneme\js\drag.js`, styles in `deneme\drag.css`. Globals start with `drg`, `DRG` or `drag`; CSS classes with `drg-`. Working references in this folder (not game files):

- `b-model.js`: sections 3 to 5 as running code. Port it 1:1 (`d` is `drg`, `M.adim` is `dragAdim`, `M.duraklat` and `M.devam` are `drgDurakla` and `drgDevam`). Its named constants are the numbers below; where the two differ, that file wins.
- `b-duzen.js`: geometry and CSS of sections 2 and 6. `t2-sahne.js`: scene, camera, effects. `t2-ses.js`: `drgSesKur`. `t3-fis.js`: slip CSS and HTML. `b-olcum.js`: the bots of section 9.

## 1. The experience

1. Night, the main street of the industrial estate, side view, two cars on the line.
2. Blip GAZ to say "ready": three ambers tick half a second apart, then green.
3. While they tick, pump GAZ to hold the needle in your car's green launch band.
4. On green, tap VİTES. The clutch drops; your reaction time is on the clock.
5. In the band the car hooks up; above it the tyres smoke; below it the engine bogs. Dead centre is "SÜPER KALKIŞ!".
6. Tap during the ambers and the car is held 0,7 s after green.
7. Keep GAZ down; tap VİTES whenever the five lamps on the dial turn green.
8. From 2nd gear, one tap on NİTRO: blue flame, the camera pulls back.
9. First over the line wins. A timeslip shows where the time went; one sentence says what to fix.
10. One rule carries the game: **lamps all green = VİTES**.

## 2. Controls

GAZ is a level; VİTES and NİTRO are edges. Listeners only write `drg.gaz`, `drg.vitesBas`, `drg.nitroBas`, `drg.birak`, `drg.atla`, `drg.cikT` and `drg.basili` (number of keys and pointers down).

**PC** (`e.code`; `e.repeat` ignored; `window` capture listeners swallow these keys while `drg` is set, as in drift.js): GAZ `ArrowUp`, `KeyW` (held); VİTES `Space`, `ArrowRight`, `KeyD`; NİTRO `KeyN`, `KeyE`; ✕ `Escape`. A legend is drawn on the canvas: `BOŞLUK` VİTES at (24, H−60); `N` NİTRO at (24, H−24) for cars with NOS; GAZ `↑` right-aligned at (W−24, H−24).

**Phone**: DOM buttons in `#drg`. GAZ, VİTES and NİTRO exist only under `@media (hover: none), (pointer: coarse)`; ✕ always. Each is an invisible hit zone reaching the screen edges with a visible face `<i>` inside. Sizes scale by `--drg-k = clamp(min(W/812, hb/375), .85, 1.3)`, set from JS; everything moves inward by the insets `--sl --sr --st --sb`. At 812x375 without insets:

|Button|Face: x, y, size|Hit zone: x, y, size|
|---|---|---|
|GAZ `.drg-gaz`|664, 223, 128×136|628, 183, 184×192|
|VİTES `.drg-vites` (`▲` above the word)|20, 277, 136×82|0, 225, 164×150|
|NİTRO `.drg-nitro` (cars with NOS)|172, 283, 92×76|164, 243, 112×132|
|✕ `.drg-cik` (never scaled)|756, 10, 44×44|same|

The left faces start at the wheel line (281), so tail, flame and smoke stay visible. Faces: GAZ `rgba(43,138,58,.62)`, VİTES `rgba(20,24,46,.66)`, NİTRO `rgba(24,120,160,.6)` edged `#38e0ff`; pressed faces brighten.

- **GAZ**: `pointerdown` adds the `pointerId` to a set and tries `setPointerCapture` in try/catch; `drg.gaz = set.size > 0`. Only `pointerup` or `pointercancel` of that id (also heard on `window`) removes it; sliding off never releases.
- **VİTES, NİTRO** fire once on `pointerdown`.
- The buttons are independent, so GAZ held plus a VİTES tap with another finger works. `touch-action: none`; no context menu. No coordinates are read, so the rotated upright mode needs nothing special.
- VİTES shows a 5 px `#5dff72` ring while `lamba === 5`, a blinking red ring while 6. NİTRO is dim in N and 1st gear, lit while burning, hidden when empty.
- **✕ / Esc**: a press sets `drg.cikT = drg.t` (red face and confirm pill for 2 s; `cikT` starts at −9); a second press while `drg.t − drg.cikT < 2` sets `drg.birak`. In `bitis` one press skips.

## 3. State machine

|`faz`|Ends|GAZ|VİTES|
|---|---|---|---|
|`giris`|at 0,8 s (fade from black)|revs|ignored|
|`sahne`|when GAZ is down, or after 6 s|starts the tree|ignored|
|`isik`|at green. First amber after a random 0,6 to 1,4 s; ambers 0,5 s apart; green 0,5 s after the third|revs|ignored before the first amber; after it a false start (`hatali`)|
|`yesil`|at launch: a VİTES tap, or by itself 2,5 s after green (sleeper) or 0,7 s after green (false start; taps ignored)|revs|launch|
|`yaris`|player crosses 400 m, or the rival finished 3 s ago, or 45 s after green|throttle|shift; ignored for 0,3 s after launch and after each shift|
|`bitis`|after 1,8 s; skip from 0,5 s; if something is still held it waits up to 1,5 s more, so no click reaches the result panel|none|skip|

Then `dragBitir()` calls `raceSonuc` once. NİTRO counts only in `yaris`: from 2nd gear it arms the NOS (latched; it burns while the throttle is down); in 1st gear it only shows a word. The rival leaves `rPlan = .2 + (1 − rv.skill)·.45` s after green, whatever the player does. Skip: a press begun at least 0,5 s into `bitis` sets `drg.atla` on release (bots set it directly).

**Quit** is checked first in the step, so it also works while paused: a loss with `sure = 0`.

**Pause** (`drgDurakla()`): on `visibilitychange` to hidden, `blur`, `pagehide` and `yan`. Inputs and the key and pointer sets are cleared, sound is muted, `drg.durak = true`; the step returns early and the frame draws a veil. In `isik` the tree resets to `sahne` (`sari = 0`, `hatali = false`); from green on everything freezes in place; `bitis` is not paused. Resume (`drgDevam()`): any game key except Esc, or any `pointerdown` except on ✕; that press is swallowed unless it is GAZ.

**Resize** (`resize`, `yan`): recompute metrics, canvas size and `--drg-k`; rebuild the cached layers on the next frame. Logic is untouched.

**Timing**: no timers and no clock reads in logic. `dragKare(now)` takes `dt = 0` on its first call and after a resume, otherwise `clamp((now − drg.son)/1000, 0, .05)`; it runs four `dragAdim(dt/4)` (stopping once `drg` is null), draws, and requests the next frame.

## 4. The model

race.js is used unchanged. `me = carRunner(car)`; `foe = makeRunner({ m: rv.car, c: rv.c, rim: 1, spoiler: rv.perf > 200 && !rv.duel ? wingAt(rv.car, 2) : 0 }, rv.perf, { tires: 2 })`.

**Launch band**, fixed for the race:

```
u = clamp(ln(me.perf / 60) / ln 30, 0, 1)
c = clamp(.86 − .40u + .30(me.grip − 1), .42, .88)
w = clamp(.075 − .03u + .16(me.grip − 1) + .12(me.launch − 1), .035, .11)
bant = { u, c, w, lo: c − w, hi: c + w }      core: |dev − c| ≤ .4w
```

Starter R9: .774 to .899. BMW with tyres 2: .585 to .732. Tuned Bugatti: .465 to .607.

**Needle before launch** (`dev`, starts at .14). GAZ held: `dev += 1.2(1.15 − dev)dt`, and on reaching 1 it drops to .955 (limiter). Released: `dev −= .65·dev·dt`, down to .14. Hold time from idle: `sureDev(x) = ln(1.01/(1.15 − x))/1.2`. Coach hint `sariNo` from `X = sureDev(c)`: `X ≥ .9` "2. sarıda"; `X ≥ .45` "3. sarıda"; else "3. sarıdan hemen sonra".

**Launch** `kalk`, with `L = dev`: `me.go = true; faz = 'yaris'; tepki = t − yesilT; kalkDev = L; tGo = 0; vKilit = .3`, then the grade `kalkis`:

- `L > hi`: `kay = kay0 = min(1, (L − hi)/.28)`; `hafifPatinaj` if `kay < .4`, else `patinaj`.
- `L < lo`: `bog = min(1, (lo − L)/.35)`; `agir` if `bog < .4`, else `boguldu`.
- In the core: `tam = 1`, `super`. Otherwise `iyi`.

**Race sub-step** `benAdim`, a traction layer around `stepRunner`:

```
gazT = gaz ? 0 : gazT + dt
gazE = faz == 'yaris' && (gaz || tGo < .2 || gazT < .1)
me.nitroOn = nitro && gazE
v0 = me.v; x0 = me.x; stepRunner(me, dt); dv = me.v − v0
k = (1 − .5kay)(1 − .5bog)(1 + .06tam)
if !gazE:        dv = −(me.cut > 0 ? 1 : .5 + .01v0)dt;  in yaris: gazsiz += dt
else if dv > 0:  dv *= k;  kayip += (1 − k)dt
me.v = max(0, v0 + dv);  me.x = x0 + me.v·dt
kay *= exp(−dt/tauKay); bog *= exp(−dt/tauBog); tam *= exp(−dt/.5)    each becomes 0 below .02
     tauKay = .55(1 + 1.2u)/me.grip     tauBog = .9/(1 + 4(me.launch − 1) + 5(me.light − 1))
tGo += dt;  vKilit −= dt
rpm = rpmOf(me);  rate = (rpm − rpm0)/dt;  rpm0 = rpm
dev = max(rpm, kalkDev·exp(−tGo/(.35 + .5kay0)))
kesici = gazE && me.g < 4 && rpm ≥ .995;  if kesici: limitor += dt
lamba = me.g ≥ 4 || faz != 'yaris' ? 0 : rpm > .95 ? 6 : rpm ≥ me.green ? 5
        : rate > .01 ? clamp(ceil((.45 − (me.green − rpm)/rate)/.15), 0, 3) : 0
if !t100 && me.v ≥ 27.78: t100 = me.time
```

**Step order of `dragAdim(dt)`**

1. `birak` outside `bitis`: `birakti = true; win = false; sure = 0`; `dragBitir()`; return.
2. `durak`: return.
3. Consume `vitesBas`. In `isik` with `sari > 0`: `hatali = true`. In `yesil` without `hatali`: `kalk`. In `yaris` with `vKilit ≤ 0`: `shiftGear(me)`; if it returns a label, push its letter to `vites` (`MÜKEMMEL!` M, `İyi` İ, `Geç kaldın` G, `Çok erken!` E) and set `vKilit = .3`.
4. Consume `nitroBas`, in `yaris` with `me.nitroLeft > 0` and `!nitro`: `me.g ≥ 1` gives `nitro = true; nitroM = me.x`; otherwise event `nitroKilit`.
5. `yesil` and `t ≥ yesilT + (hatali ? .7 : 2.5)`: `kalk`.
6. `!foe.go && t ≥ yesilT + rPlan`: `foe.go = true; rTepki = t − yesilT`.
7. `t += dt`.
8. Phases. `giris` to `sahne` at `t ≥ .8` (`sahneT = t`). `sahne` to `isik` if `gaz` or `t ≥ sahneT + 6`: `sariT = t + .6 + .8·Math.random(); yesilT = sariT + 1.5`. In `isik`: `sari = t < sariT ? 0 : min(3, floor((t − sariT)/.5) + 1)`; at `t ≥ yesilT` to `yesil`.
9. Not launched: needle step, and `lamba = hatali ? 6 : faz == 'yesil' ? 5 : faz == 'isik' ? sari : 0`. Launched: `benAdim`.
10. `stepRival(foe, dt, rv.skill)`.
11. Finish, in `yaris` and `bitis`:
    - Player, once, in `yaris` at `me.x ≥ 400`: `sure = me.time − (me.x − 400)/me.v; hiz = 3.6·me.v; toplam = tepki + sure`.
    - Rival, once, at `foe.x ≥ 400`: `rSure = foe.time − (foe.x − 400)/foe.v; rToplam = rTepki + rSure; rBitT = t`; if the player has no `sure` yet, `farkM = me.x − 400`.
    - `yaris` with `sure`: `win = !rSure || toplam ≤ rToplam`; `farkM = 400 − foe.x` if the rival is still running, else `(rToplam − toplam)·me.v` if `win`; enter `bitis`. Without `sure`: `(rSure && t − rBitT ≥ 3) || t − yesilT > 45` gives `win = false`; enter `bitis`. Entering sets `bT = 0; nitro = false; lamba = 0; kesici = false`.
    - `bitis`: `bT += dt`; `(atla && bT ≥ .5) || (bT ≥ 1.8 && (!basili || bT ≥ 3.3))` ends it with `dragBitir()`.

Events for the frame function are pushed to `drg.olay`: `sari1..3`, `yesil`, `erken`, `kalkis:<grade>`, `vites:<label>`, `nitro`, `nitroKilit`, `agacSifir`, `kazandi`, `kaybetti`.

**State `drg`**, readable by tests: `faz, t, durak, gaz, vitesBas, nitroBas, atla, birak, basili, me, foe, bant, dev, sari, lamba, hatali, sariT, yesilT, tepki, kalkis, kalkDev, tGo, vKilit, kay, kay0, bog, tam, kayip, nitro, nitroM, vites, gazE, gazsiz, kesici, limitor, t100, sure, hiz, toplam, rTepki, rSure, rToplam, win, farkM, bT, kalite`. `nitroM` starts at `car.up.nitro ? 0 : −1`. Speed is `drg.me.v` (m/s), position `drg.me.x` (m), gear `drg.me.g + 1` (N while `!drg.me.go`), rpm `rpmOf(drg.me)`, needle `drg.dev`.

**Public functions**: `dragBaslat(car, idx, rv)` (overlay, state, listeners, sound, first frame); `dragKare(now)`; `dragAdim(dt)`; `dragBitir()`; `dragFisHtml(fis, r)`; `drgDurakla()`; `drgDevam()`. `dragBitir` runs an unfinished rival to the line in 1/240 s steps (unless the player quit), builds `fis`, removes overlay and listeners, stops sound, does `S.drgSay = (S.drgSay || 0) + 1`, sets `drg = null`, then calls `raceSonuc(car, idx, rv, win, sure, fis)`.

Measured against `runStats(carRunner(car)).t`: flawless runs are 0,06 to 0,11 s quicker, decent ones within 0,10 s, sloppy ones 0,5 to 1,7 s slower.

## 5. Result

**Win**: the player crosses 400 m first on the clock that starts at green (`toplam ≤ rToplam`). If the rival crosses first the player may still finish within 3 s (a loss with a time); otherwise `sure = 0`. `raceSonuc` gets `drg.sure`, reaction excluded.

**`fis`** (after a quit only `{ birakti: true, ipucu }`). Times are rounded to 3 decimals (`t100`, `limitor`, `gazsiz`, `ideal` to 2); `hiz`, `nitroM`, `farkM` to integers.

- `bitti`: the player crossed the line.
- `tepki`; `erken` (false start, `tepki` near 0,70); `uyudu` (never tapped, `tepki` near 2,50).
- `kalkis` (grade key); `kalkisDev` (needle at launch); `bant` `[lo, hi]`; `kayip` (seconds lost to launch traction, negative when gained).
- `t100` (0 if never); `sure` (0 if unfinished); `hiz` (km/h at the line); `toplam` (`tepki + sure`).
- `vites` (letters M, İ, G, E); `limitor` (s on the limiter); `gazsiz` (s off the throttle).
- `nitroM`: −1 without NOS, 0 unused, else the metre where it was armed.
- `ideal`: `runStats(carRunner(car)).t`. `rakip`: `{ ad, tepki, sure, toplam }`.
- `fark`: `rToplam − toplam`, null if unfinished. `farkM`: metres ahead (+) or behind (−) when the first car crossed.
- `ipucu`: one sentence; main.js shows it after a loss.

**`ipucu`** (numbers as in section 8), first match: `uyudu` gives 1. No shift at all and `limitor > 1` gives 2. Otherwise the largest estimated loss: a false start counts .4 (3), else `tepki − .3` (4); `kayip` as wheelspin when `kay0 > 0` (5), else as bog (6); early shifts, .25 per İ plus .75 per E (7), against late ones, .15 per G plus `limitor` (8), the larger side carrying the sum of both; `gazsiz` (9); .25 for unused NOS (10). Under .15 gives 11.

**`dragFisHtml(fis, r)`** returns `''` without `fis` or after a quit; otherwise T3's slip (`.drg-fis`, cream `#f4efe2`, two columns). Left, a table: header `YARIŞ FİŞİ`, `SEN`, the last word of the rival's name in capitals; rows `Tepki` (`Tepki (ceza)` after a false start), `400 metre` (`-` if unfinished), `Toplam` (`bitmedi`); the better cell is green. Right: `Kalkış` (`Süper`, `İyi`, `Hafif patinaj`, `Patinaj`, `Ağır`, `Boğuldu`), `0-100`, `Bitiş` (km/s), `Vites` as badges (M green, İ amber, G orange, E red) and, with NOS, `NİTRO` (`basmadın` or `212. metre`). Bottom line: `Arabanın hakkı 15,54, sen +0,42.` (`sure − ideal`; unfinished: `Arabanın hakkı 15,54.`), then `0,59 sn (23 m) önde bitirdin.` or `1,26 sn (52 m) geride kaldın.` or, unfinished, `Rakip bitirdiğinde 135 m gerideydin.` Decimal commas everywhere.

## 6. Visual design

**Metrics**: `W`, `H` are `innerWidth`, `innerHeight`. The insets are read through `offset*` from a hidden child positioned with the four inset variables. `hb = H − sb`; `P = min(.28·hb, W/7.7)` px per car unit; `s = P/105`; `ppm = P/2.1` px per metre. Kerb top `Yh = Yn − 136s`; far wheel line `Yf = Yn − 98s`; lane dashes `Yb = Yn − 60s`; near wheel line `Yn = hb − 94s`; road edge `Yk = Yn + 22s`; far car scale .86. Canvas dpr `min(2, devicePixelRatio)`; layer resolution `min(2.2, s·dpr)`. In that order the lines are 145, 183, 221, 281, 303 at 812x375 (`s = 1`) and 387, 439, 490, 572, 602 at 1100x700 (`s = 1.36`).

**Draw order** (parallax factor in brackets):

1. Sky, screen sized: `#060919` to `#2b2a66` to `#a0566f`, stars, crescent.
2. Skyline with mosque and mast (.08).
3. Factory, poplars, billboard, wires (.35).
4. Nine shop fronts with parked cars (.82), and a pre-blurred copy faded in with speed.
5. Road tile, 28 m (1), and its blurred copy; dark shoulder below `Yk`.
6. Lane dashes stretching with speed; start line and rubber marks; chequered finish band.
7. Street lamps every 28 m with additive light pools.
8. At start and finish: bulb strings, crowd, fire barrel; `BİTİŞ` banner; signs `300 m`, `200 m`, `100 m`.
9. Start tree, 5 m past the line between the lanes, four lamp pairs: three ambers lit cumulatively by `sari`; the fourth green from green, or red from a false start on.
10. Rival: shadow, headlight beam, car.
11. Player: shadow, beam, smoke behind, exhaust or NOS flame, car (wet-road reflection; rear wheel with its own spin), tail-light glow, smoke in front, sparks.
12. Speed lines.
13. Vignette; cyan edge glow while NOS burns; white flash at the finish.
14. HUD.

Cars are drawn with `drawCarSide(g, runner.look, spin)`, as race.js draws them. `dragBaslat` first draws each car once with `spin = .1` into a scratch canvas: the shared painter then builds its wheel and arch sprites (six canvases a car) during the fade-in, not on the launch frame.

**Camera** (T2's, unchanged): nose at `ax = .42W`. While the rival is between 11,5 m behind and 14,5 m ahead, `ax = W·clamp(.42 − .012·gap, .28, .56)` and the view zooms out to fit (floor .72). Speed zoom, launch surge, body pitch and shake (5 px at launch, 1.6 on a shift, 4 on NOS) as in `t2-sahne.js`.

**Effects from state**: rear tyre smoke and extra rear wheel spin from `drg.kay`; dark puffs and a nose dip while `drg.bog > 0`; exhaust pops while revving on the line; a 0,16 s flame on each shift; needle jitter of .01 while `kesici`; NOS flame, sparks and edge glow while `me.nitroOn && me.nitroLeft > 0`. Until launch, `SEN` and the rival's name point at the car tails.

**HUD**: boxes `rgba(11,14,27,.78)`; text `"Segoe UI", Arial` weight 900, outlined `#0b0e1b`. Measured values are given as [812x375 | 1100x700].

- **Strip**, top centre: `SEN` (gold `#ffc629`), the timer `me.time`, the rival's name (`#ff9a8a`), a progress line with two dots. Box `W/2 ± (bw/2 + 14s)`, top `st + 8s`, 38s high; `bw = min(420s, W − 2·max(sl, sr) − 2(100s + 64))`. [x 182 to 630, y 8 to 46 | x 245 to 855, y 11 to 63]
- **Chips**, 78s×38s, same top, shown from launch. `TEPKİ` (`CEZA` after a false start) starts 100s left of the box [x 82 | 109]. `ÖNDESİN` or `GERİDESİN`, with `me.x − foe.x` as `+6,0 m` or `−10,0 m`, starts 8s right of it [x 638 | 866].
- **Word slot**, one word or pill at a time, centred at `(W/2, max(st + 74s, Yh/2))` [y 74 | 193]. Big words 34s, small 24s, pills 14s.
- **Dial**: 240° arc from 150° for `dev` 0 to 1,05; `R = 46s`, centre `(W/2, hb − 6s − R/2)`, bezel radius `R + 15s` [centre (406, 346) | (550, 661)].
- **NOS tube**: 34s×82s box, 8s right of the bezel, top `hb − 88s` [x 475 | 644].
- **Finish banner**: 58s text at `y = .36H`, the time in 24s below it.

Dial arc before launch: grey up to `lo`; green `#5dff72` from `lo` to `hi` with a bright core `#d8ffdc`; orange `#ff7a3a` up to 1; red above. After launch it cross-fades in 0,3 s to grey up to .7, amber `#ffb52e` up to `me.green`, green up to .95, red `#ff4a3a` above. The needle is `drg.dev`, never eased. In the centre: `N` or the gear number, which pops on a shift; km/h below it.

**Lamps**: five, radius 5s, on the bezel at radius `R + 7.5s`, at −90° + (i − 2)·17°. `lamba` 1, 2, 3 lights them amber from both ends inward (2, 4, 5 lamps). 5 is all green with a 4s green bezel ring. 6 is all red, blinking at 10 Hz, with a red ring. The same lamps count the ambers on the line and call every shift. After a shift the ring flashes the grade colour for 0,25 s.

**Cached once per layout**: every layer, the blurred copies, lamp light, crowd, smoke puff, beam, vignette, edge glow, and every glow that `t2-sahne.js` builds per frame with `isik(...)`. drag.js creates no gradient and no canvas inside a frame and never uses `shadowBlur` or `filter`. The shared `drawCarSide` still builds gradients for neon and 3D rims, as in today's race, so cars with `neonOf(look)` or `look.jant` get no reflection. Limits: 70 smoke puffs, 40 sparks, 40 speed lines.

**Quality governor** `drg.kalite` (2, 1, 0): when the mean of the last 30 frame intervals (a full window of unclamped `now` differences) exceeds 22 ms, it drops one level for the rest of the race and the window restarts, as it does after a resume. Level 1: no reflections, no blurred copies, 35 puffs. Level 0: also no speed lines, no additive beams or pools, 16 puffs.

## 7. Sound

`dragBaslat` calls `engineSound(0)`; then, if `S.sound && audio()`, in try/catch, `drg.ses = drgSesKur(audio(), Object.assign({ turbo: car.up.turbo > 0 }, DRG.KARAKTER[p < 200 ? 'dort' : p <= 560 ? 'kalin' : 'ciglik']))` with `p = MODELS[car.m].perf` (`DRG.KARAKTER` is T2's `KARAKTER`). Every press calls `audio()`. One addition to T2's code: a method `kis(on)` that ramps the master gain to 0, or back to .4, for pause. `sus()` runs only in `dragBitir`.

Each frame: `ses.ayarla(drg.dev, throttle, drg.kay, me.v, nosBurning, limiter, { devir: rpmOf(foe), yakin: clamp(1 − |foe.x − me.x|/40, 0, 1) })`. `throttle` is `drg.gaz` before launch, `drg.gazE` after, 0 in `bitis`; `limiter` is `drg.kesici` or, on the line, `drg.gaz && drg.dev ≥ .95`. That graph supplies idle, load, limiter stutter, tyre squeal, wind, NOS hiss, turbo whistle and the rival's engine.

One-shots, fired from `drg.olay`:

- Amber: `tone(440, 0, .12, 'square', .06)`. Green: `tone(880, 0, .35, 'square', .07)`.
- False start, NOS locked: `sfx('no')`.
- Launch: `gurultu(0, .25, 300, .2, 'lowpass')`; `super` adds `sfx('perfect')`.
- Shift: `sfx('shift')`; `MÜKEMMEL!` adds `sfx('perfect')`; `Çok erken!` and `Geç kaldın` add `tone(180, 0, .12, 'sawtooth', .05)`.
- NOS: `gurultu(0, .5, 3000, .12, 'highpass')`.
- Finish: win `sfx('level')`; loss `tone(196, 0, .4, 'sawtooth', .05)`.

## 8. Text

- Buttons: `GAZ`, `▲` and `VİTES`, `NİTRO`, `✕`. Legend: `BOŞLUK`, `N`, `↑`.
- HUD: `SEN`, `TEPKİ`, `CEZA`, `ÖNDESİN`, `GERİDESİN`, `NOS`, `km/s`, `N`.
- Pills, always: `Hazır olunca GAZ'a bas` (in `sahne`); `YEŞİL! VİTES'E BAS!` (0,6 s into `yesil`); `VİTES AT!` (0,5 s on the limiter); `GAZA BAS!` (0,4 s off the throttle); `Bırakmak için ✕'e bir daha bas`.
- Pills in the first three drag races only (`S.drgSay < 3`): during `isik`, `İbreyi yeşil bantta tut: GAZ'a 2. sarıda bas` (or `3. sarıda`, `3. sarıdan hemen sonra`); in 1st gear, `Lambalar yeşil olunca VİTES'e bas`; from 2nd gear until used, `NİTRO'ya bas!`.
- Words: `ERKEN KALKTIN!` (red, big). Launch: `SÜPER KALKIŞ!` (gold `#ffd24a`, big), `İyi kalkış`, `Hafif patinaj` (amber), `PATİNAJ!` (orange, big), `Ağır kalktı` (grey), `MOTOR BOĞULDU!` (red, big). Shifts, as race.js returns them: `MÜKEMMEL!` (green `#6fdc7a`, big), `İyi`, `Geç kaldın` (orange), `Çok erken!` (red). `NİTROOO!` (cyan, big). `Nitro 2. viteste açılır`.
- Finish: `KAZANDIN!` (gold), `KAYBETTİN` (`#ff8a7a`), then `15,43 sn` or `Bitiremedin`.
- Pause: `DURAKLADI`; `Devam etmek için dokun` (touch) or `Devam etmek için bir tuşa bas` (PC).
- World: `BİTİŞ`, `300 m`, `200 m`, `100 m`, and the shop signs and billboard of `t2-sahne.js`.
- Slip: section 5.
- `ipucu` (in 4 the number is `tepki`; in 5 and 6 the amber is `sariNo`):
  1. `Yeşil yandı ama kalkmadın. Araba, yeşilde VİTES'e basınca kalkar.`
  2. `Hiç vites atmadın. Lambalar yeşil olunca VİTES'e bas.`
  3. `Erken kalkıp 0,7 sn ceza yedin. Yeşili gör, sonra bas.`
  4. `Yeşilde 0,91 sn uyudun. Işık yanar yanmaz VİTES'e bas.`
  5. `Kalkışta teker boşa döndü. İbre yeşil bandı geçmesin: GAZ'a 3. sarıda bas.`
  6. `Kalkışta motor boğuldu. İbre yeşil banda çıksın: GAZ'a 2. sarıda bas.`
  7. `Vitesi erken attın. Lambaların hepsi yeşil olunca bas.`
  8. `Vitese geç kaldın, motor kesiciye vurdu. Lambalar yeşil olur olmaz bas.`
  9. `Yolda gazı bıraktın. Çizgiye kadar GAZ basılı kalsın.`
  10. `NİTRO'ya basmadın. 2. vitese geçer geçmez bas.`
  11. `Temiz sürdün, araba yetmedi. Motoru ve lastiği güçlendir.`
  12. `Yarışı yarıda bıraktın.` (quit)

## 9. Acceptance tests

Run through `oyun-test.ps1` after `T.rafDurdur()`. A bot writes inputs, then calls `T.kare(dragKare, 1)`, at 60 frames a second. Results arrive through `on('raceEnd', r => …)`: `r.fis`, `r.win`, `r.time`. **Car A** is the test save's `S.cars[0]` against `RIVALS[0]` (`ideal` 15,54). **Car B** is `T.araba('bmw', { tires: 2, nitro: 1 })` against `RIVALS[7]` (`ideal` 9,11).

Every bot except BOS holds GAZ through `giris`, `sahne` and `yaris` and releases it in `bitis`. Shifts also need `me.g < 4 && drg.vKilit ≤ 0`; `rpm` means `rpmOf(drg.me)`. Win rates are over 60 races (the rival is random).

|Bot|GAZ on the line|Launch tap|Shifts when|NİTRO|
|---|---|---|---|---|
|KUSURSUZ|`dev < bant.c`|first `yesil` frame|`rpm ≥ me.green` and `rpm + max(0, rpm − last frame's rpm) > .947`|first frame in 2nd|
|DUZGUN|same|18 frames later|`rpm ≥ .90`|15 frames later|
|KOKLE|always|36 frames later|`rpm ≥ .99`|120 frames later|
|BOGUK|never|36 frames later|`rpm ≥ .78`|never|
|ERKEN|as DUZGUN|one tap on the first frame with `sari === 3`, none later|as DUZGUN|as DUZGUN|
|UYKUCU|always|never|never|never|
|BOS|no input at all||||

|Bot|A: `sure`|A: also|B: `sure`|B: also|
|---|---|---|---|---|
|KUSURSUZ|15,38 to 15,48|`tepki ≤ .02`, `super`, `MMMM`, `t100` 7,35 to 7,55, wins ≥ 95%|8,98 to 9,08|`nitroM` 10 to 20|
|DUZGUN|15,45 to 15,57|`tepki` .29 to .33, `super` or `iyi`, `MMMM`, wins ≥ 90%|9,03 to 9,14|wins ≥ 95%|
|KOKLE|16,02 to 16,22|`hafifPatinaj`, `kalkisDev ≥ .95`, `GGGG`, wins ≤ 30%, tip 8|9,70 to 9,92|`patinaj`, `kayip` .30 to .39|
|BOGUK|17,10 to 17,40|`boguldu`, `kalkisDev ≤ .16`, `İİİİ`, `kayip` .40 to .47, tip 7|10,55 to 10,82|`nitroM` 0|
|ERKEN|15,45 to 15,57|`erken`, `tepki` .70 to .71, wins 45% to 85%|9,03 to 9,14|`tepki` .70 to .71|
|UYKUCU|0|`uyudu`, `tepki` 2,50 to 2,51, no shifts, `limitor ≥ 8`, tip 1, ends 20 to 22 s after green|0||
|BOS|0|`uyudu`, `boguldu`, car moved under 1 m, tip 1, 1750 to 1900 frames in total|0||

- **R1** VİTES tapped in `isik` while `sari === 0`: `hatali` stays false.
- **R2** NİTRO in 1st gear: `drg.nitro` stays false. In 2nd: true, and `fis.nitroM > 0`.
- **R3** In `isik`, `lamba === sari`; on the first `yesil` frame it is 5. On cars A and B, in each of gears 1 to 4 it runs 1, 2, 3, 5 and never steps back; on car A the first amber comes 0,38 to 0,47 s before the 5. In 5th gear it stays 0.
- **R4** Car A, KUSURSUZ, GAZ released at 150 m: 5 frames cost under 0,005 s; 30 frames cost 0,10 to 0,18 s.
- **R5** KUSURSUZ and DUZGUN at 30 and 20 frames a second (frame counts scaled): `sure` within 0,03 s of the 60 fps value.
- **R6** `drgDurakla()` at `sari === 2`: `faz` is `sahne`, `sari` 0; after 120 frames `drg.t` has not moved; after `drgDevam()` and GAZ, green comes at least 2,1 s later. At 100 m: `me.x`, `foe.x` and `t` stay frozen. ✕ twice while paused: the race ends with `fis.birakti`.
- **R7** `bitis` lasts 108 ± 2 frames with nothing held, 198 ± 2 with a GAZ pointer still down, 30 or 31 when `drg.atla` is set on its 10th frame.
- **R8** ✕ once, then 130 frames: still racing. ✕ twice within 60 frames: `raceSonuc(…, false, 0, { birakti: true, … })`, and `dragFisHtml` returns `''`.
- **R9** Every race calls `raceSonuc` exactly once; afterwards `drg === null`, `#drg` is gone and the console is clean. `tamOyun()` is true while it runs.
- **R10** With `duelRival(car)` and `idx = −1` the race runs to the end; the Baron has no wing.
- **R11** DUZGUN driven through `T.tus` matches within 0,02 s. With a GAZ pointer (id 1) down, VİTES taps with id 2 shift and `drg.gaz` stays true. `pointerleave` and moves do not release GAZ; `pointerup` does. `e.repeat` is ignored.
- **R12** Cars A and B: counters patched onto `createRadialGradient`, `createLinearGradient`, canvas creation (`document.createElement`) and the `shadowBlur` setter read zero from frame 3 to the end of the race. 35 frames at 33 ms lower `drg.kalite` by exactly one and change no result.

Screenshots:

1. `-Telefon`, car A, `sari === 2`: four outer lamps amber, two ambers on the tree, needle in the band, coach pill, no NİTRO button, nothing overlapping.
2. Car B, KOKLE, 0,3 s after launch: rear-wheel smoke, `PATİNAJ!`, `TEPKİ` chip.
3. Car B, 2nd gear, `lamba === 5`: lamps, bezel ring and VİTES ring green.
4. Car B, NOS burning: blue flame, cyan edges, tube draining.
5. Finish: `KAZANDIN!` with the time.
6. 1100x700: key legend, no touch buttons.
7. `-Dik`: the same layout rotated, buttons in the corners.
8. Result panel at 812x375 after a loss: slip and tip fit without scrolling.
9. Pause veil.

## 10. Out of scope

Burnouts, tyre warming, staging roll-in, a clutch pedal, downshifts, steering, rival false starts, weather, damage, replays, ghosts, photo finish, slow motion, haptics, recorded audio, any image, font or audio file, save fields other than `S.drgSay`, and any change to race.js physics, rival AI or rewards.
