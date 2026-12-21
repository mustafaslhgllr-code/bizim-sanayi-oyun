# PARK: final design

Build it in `deneme\js\park.js` and `deneme\park.css` only. A verified reference of the model, stages, collision, scoring, camera rule and test bots is `model3d\cikti\park\b-park.js`: port its functions (`sekOf`, `icPoly` … `aciklik`, `sensor`, `bolumB`, `adim`, `olcum`, `kirp`, `puanHesap`, `kamera`) with a `prk` / `PRK` / `park` prefix on every top-level name. Where the two disagree, this file wins.

## 1. The experience

1. Night, top-down. You drive your own car with real steering geometry at walking pace.
2. One run is three parks, about two minutes: reverse into a bay between two cars, parallel park at the kerb, reverse through a 2.8 m shop door.
3. The target is always at the bottom centre, between the thumbs; the lane runs across the top.
4. The car ends nose-up (nose-right in stage 2), so steering is never mirrored in the precise part.
5. On a phone it drives like Dr. Driving: the left thumb turns a round steering wheel, the right thumb picks D or R and presses GAZ or FREN. Letting go of the gas coasts; the brake stops. On PC the arrow keys drive as before.
6. One button, EL FRENİ: with the car at rest inside the box it turns green and reads PARK ET.
7. In reverse, coloured guide lines bend with the wheel and show where the rear corners will go; sensors beep and draw arcs; reverse lights come on.
8. Touching anything stops the car dead and costs points. Nothing can be pushed.
9. No numbers while driving: you judge by eye against a dashed green outline; a card then shows what was measured.
10. Each park scores 0–100; the total must reach the rival's 150 / 210 / 255.

## 2. Controls

**PC.** Read `e.code` in one capture-phase `keydown`/`keyup` listener registered at file load (`if (!prk) return`; `preventDefault` on mapped keys, `stopImmediatePropagation` on all).

| Key | Effect |
|---|---|
| ArrowLeft / KeyA, ArrowRight / KeyD | `tus.sol`, `tus.sag` |
| ArrowUp / KeyW, ArrowDown / KeyS | `tus.ileri`, `tus.geri`: full gas forward / back; the key picks the gear itself; release brakes at CO |
| Space, Enter | `tus.el`: handbrake while held; a new press parks when armed, and continues the card |
| Escape | same as ✕ |

**Markup**, appended to `body`: `<div id="prk"><canvas></canvas><button class="prk-cik">✕</button><div class="prk-tek"><span>◀ ÇEVİR ▶</span><svg>…wheel…</svg></div><div class="prk-vit"><b class="d">D</b><b class="r">R</b></div><div class="prk-fren"><b>FREN</b></div><div class="prk-gaz"><b>GAZ</b></div><button class="prk-el">EL<br>FRENİ</button><button class="prk-devam">DEVAM</button></div>`. The wheel SVG (`PRK_SIMIT`, viewBox −104 −104 208 208) is the approved mockup `x-park-direksiyon.js`: dark rim, three silver spokes, yellow hub and a yellow top marker.

**Phone layout**, CSS px; offsets add `--sl --sr --st --sb` (the wheel uses `--sl`, the right column `--sr`, every bottom offset `--sb`). Wheel, gear, pedals and EL FRENİ exist only under `@media (hover: none), (pointer: coarse)` and are hidden while `#prk.kart`. `PRK.T_* V_* G_* F_* E_* P_ALT` hold the same numbers for `prkDuzen`; `c-pad` checks DOM box = layout box.

| Element | Size | Position | Box at 812x375 |
|---|---|---|---|
| `.prk-tek` wheel | 150x150, round | left 14, bottom 10 | x 14–164, y 215–365 |
| `.prk-vit` gear selector | 58x96 | right 20, bottom 142 | x 734–792, y 137–233 |
| `.prk-gaz` pedal | 58x118 | right 20, bottom 12 | x 734–792, y 245–363 |
| `.prk-fren` pedal | 84x78 | right 90, bottom 12 | x 638–722, y 285–363 |
| `.prk-el` | 62x62, round | right 186, bottom 14 | x 564–626, y 299–361 |
| `.prk-cik` | 44x44 | right 4, top 1 | x 764–808, y 1–45 |
| `.prk-devam` (card only, every device) | 276x44 | right 24, bottom 18 | |

Wheel, gear and pedals are `pointer-events: none` visuals; `#prk` takes their touches. The wheel's `svg` is rotated by `transform: rotate(clamp(gir.dir + kdir)·270deg)` each frame; a 12 px label `◀ ÇEVİR ▶` sits above it. Gear: two 46 px letters; the active one is lit (D green, R orange-red), the other grey. Pedals: ribbed metal (repeating stripes, rounded, white 2 px edge), label at the bottom; class `on` moves the face 3 px down and darkens it. `#prk button` copies the `#drf button` reset from style.css. `.prk-el` is red `#c0392b` with white 12 px/900 text; with class `hazir` it is green `#2fa84f` and reads `PARK ET`.

**Touch logic.** One `pointerdown/move/up/cancel` handler set on `#prk`; ignore `pointerType === 'mouse'` and events whose target is a button; position = `clientX/Y` minus `#prk.getBoundingClientRect()`, nothing else. `prkKumanda(dz, x, y)` hit-tests: within 0.6·width of the wheel centre → wheel; the gear box (+ PAY 6 px) → `D` (top half) or `R` (bottom half); a pedal box (+ PAY) → `gaz` / `fren`; anything else → nothing.

- **Wheel.** A free wheel takes the pointer (`pad.teker.id`), `gir.tut = true`. Each move: angle a = atan2 of the finger around the wheel centre; `gir.dir += wrap(a − aPrev)·180/π / TEKER` clamped to ±1 (TEKER 270°: full lock is three quarters of a turn each way). Because only the wrapped difference is added, turns past 180° are tracked and the finger may leave the wheel or the screen. Within TEKER_OLU 14 px of the centre the angle is not read. Release: `gir.tut = false`; the step returns `gir.dir` to 0 smoothly (section 4).
- **Gear.** A tap on D or R sets `gir.vites` (1 / −1) at once; it does not hold a pointer. The selection survives release and pause; a new stage starts in D.
- **Pedals.** A free pedal takes the pointer; `gir.gaz = 1` / `gir.fren = true` while held. A finger that slides from one pedal onto the other (when that one is free) moves to it. `pointerup/cancel` releases.
- Extra fingers on a taken control, or anywhere else, do nothing. `setPointerCapture` in try/catch.
- `.prk-el` uses the drift.js button pattern: pressed on `pointerdown` or `pointerenter` with buttons, released on `pointerup/leave/cancel`, so sliding off releases.
- Wheel, a pedal and EL FRENİ work together (three pointers).

Handlers only write `prk.tus`, `prk.gir = { dir, tut, gaz, fren, vites, el }`, `prk.pad` pointer records and latched press flags `prk.bas = { el, devam, cik }`. A flag is set on a released-to-pressed transition (never on key auto-repeat; `.prk-devam` and `.prk-cik` clicks set theirs) and cleared by the next `parkAdim`.

## 3. State machine

| `prk.faz` | Lasts | What happens | Exit |
|---|---|---|---|
| `giris` | 1.2 s | Car frozen at the start pose. Fade from black 0.3 s, banner, camera eases out from the bay. Press flags discarded. | `surus` |
| `surus` | until parked, or 90 s on the clock | The step of section 4. The clock starts at the first gas (key or pedal). | armed press: `bitis = 'park'`; clock ≥ 90: `bitis = 'sure'`; both go to `kart` |
| `kart` | until confirmed | Scene frozen, card. Press flags before `ft` 0.8 are discarded; then `bas.el` or `bas.devam` continues. It never advances alone. | stage < 3: build the next stage, `giris`; stage 3: `parkBitir()` |

- **✕ / Esc**, any phase: the first press sets `prk.cik = 2.5` (counts down) and shows `Çıkmak için bir daha bas`; a second press while `cik > 0` calls `parkBitir(true)`. Finished stages keep their score, the rest score 0.
- **Pause** `prk.durdu = true` on `visibilitychange` to hidden, on `pagehide`, and when `yanMi()` changes (check on the `yan` and `resize` events; `yan` alone fires on every resize). Window `blur` only releases (below) and does not pause. Pausing and `blur` (`prkElSil`) clear `tus`, `bas`, gas, brake, EL FRENİ, the wheel grip (`gir.tut`, so the wheel then returns to centre) and every pointer record; the selected gear stays. While paused `parkKare` keeps `son = now`, skips `parkAdim`, silences the engine and draws the veil. The first `pointerdown` or `keydown` only ends the pause.
- **Resize**: no pause. The canvas refits in `parkCiz` as in drift.js, control boxes are re-read, caches rebuild if their scale changed.
- **`parkBitir(yarida)`**: copy what is needed, `prk = null`, `engineSound(0)`, remove `#prk`, call `turSonuc` exactly once.
- **`parkKare(now)`**: `dt = clamp((now − son)/1000, 0, .05)`; four `parkAdim(dt/4)` (stop if `prk` changed); engine sound; `parkCiz`; next rAF. No `setTimeout`, `Date.now` or `performance.now` in logic.

## 4. The model

**Frame.** Metres, seconds. x right, y down. Heading `th`: 0 = east, positive clockwise on screen, −90° = nose up. (`x`, `y`) is the model origin `driftArabaCiz` draws around; the rear axle is `tek[0]` along the heading.

**Shape** `prkSek(mk)`: as drift.js (`x0, x1, hw = W·0.72, tek, ca, cb`, K = 2.1) plus `L = tek[1] − tek[0]`, `hl = (x1 − x0)/2`, `cx = (x0 + x1)/2`. Renault 9: 4.16 x 1.73 m, L 2.392, turning radius L/tan 35° = 3.416 m.

**Constants `PRK`.** All cars share them and differ only by `sek`; upgrades have no effect.

| | | | |
|---|---|---|---|
| DMAX 35° full lock | ST_HIZ 2.2 /s key steer out | ST_GERI 3.0 /s key steer back | ST_KOL 3.5 /s road wheels follow |
| VF 3.5 m/s | VR 2.0 m/s | KOL_US 1.6 gas exponent | AF 2.2 m/s² drive |
| CO 4.5 m/s² key release brake | BR 7.0 m/s² brake pedal and handbrake | VBEK 0.2 s gear pause | RC 0.30 m corner radius |
| MOTOR 2.0 m/s² touch coasting | TEKER 270° wheel to full lock | TEKER_OLU 14 px | DON 0.6 + 6·\|dir\| /s wheel return |
| DUR_V 0.05 m/s | DUR_T 0.25 s | IC_MIN 0.6 | LIMIT 90 s |
| SILAH 0.06 m re-arm | sensor 1.2 / 0.6 / 0.3 m | par 20 / 24 / 20 s | camera tau 0.45 s |

**Solids** `{ x, y, a, hx, hy, r, tip }` are static rounded boxes. Inner polygon = the box shrunk by r (a segment or point when degenerate). Distance(A, B) = polygon distance (0 when overlapping) − rA − rB. Own and parked cars: centre = origin + cx along the heading, half sizes hl x hw, r = RC. Walls, kerbs, pickup: r = 0. Circles: a point with r.

**Stages** `prkBolum(no, r)` → `{ no, ad, bas, hedef, engel, cizgi, par, kam }`. Boxes are [x0, y0, x1, y1]. Every stage has `bordur` [0, −2, 28, 0] (far kerb) and `duvar` [−1, −2, 0, 13.5], [28, −2, 29, 13.5].

| | 1 GERİ GERİ PARK | 2 PARALEL PARK | 3 DAR DÜKKÂN |
|---|---|---|---|
| `bas` x, y, th | 3.5, 3.3, 0° | 4.5, 3.8, 0° | 24.5, 3.0, 180° |
| `hedef` x, y, th, hl x hw | 14, 8.5, −90°, 2.5 x 1.25 | 14, 6.55, 0°, 3.25 x 1.25 | 14, 8.6, −90°, 2.8 x 1.4 |
| `kam` x, y, hw, up | 14, 11.8, 2.55, 7.4 | 14, 7.8, 4.15, 5.2 | 14, 11.7, 2.7, 7.3 |
| Boxes | `duvar` [0, 11.5, 28, 13.5] | `bordur` [0, 7.8, 28, 10] | `duvar` [−1, 5.8, 12.6, 13.5], [15.4, 5.8, 29, 13.5], [12.6, 11.4, 15.4, 13.5]; `kamyonet` [1.6, 0, 6, 2] |
| Circles x, y, r | none | none | `lastik` 17.6, 5.4, .35 and 18.35, 5.42, .35; `varil` 10.2, 5.44, .3; `koni` 21.5, .4, .22 and 22.2, .38, .22 |
| Painted lines | x = 0.25 + 2.5k, k 0–11, y 6–11 | x 10.75 and 17.25 from y 5.3 to 7.8, joined along y 5.3 | none |

Parked cars (model, origin x, y, heading°, colour). Stage 1: vosvos 1.5, 8.6, −91, #f58a1f; murat 3.95, 8.45, −89, #f4efe2; i20 6.5, 8.5, −90, #e86a9e; leon 9.05, 8.55, −91, #2c3f8f; r12 11.55, 8.45, −91.5, #2f7fd6; audi 16.45, 8.55, −89, #9aa5b1; clio 19, 8.5, −90, #ffc629; bmw 21.5, 8.45, −91, #2a2d34; broadway 24, 8.55, −89, #6cb644; the rival's own car (`r.car`, `r.c`) 26.5, 8.5, −90. Stage 2: audi 8.27, 6.5, 0, #2a2d34; murat 19.58, 6.65, 0, #f4efe2; vosvos 24.51, 6.6, 1.5, #6cb644; i20 3.17, 6.55, −1, #e4432f. The gap is about 7.0 m.

**Step order in `parkAdim(dt)`**

0. `ft += dt`; `cik`, popup and effect timers count down; the camera eases; read and clear `bas`. In `giris`: at `ft ≥ 1.2` go to `surus`; return. In `kart`: handle continue; return.
1. Steering. `kd = tus.sag − tus.sol`; rate = ST_GERI if `kd == 0` or `kdir·kd < 0`, else ST_HIZ; `kdir += clamp(kd − kdir, ±rate·dt)`. If the wheel is not held (`!gir.tut`): `gir.dir` moves toward 0 by min(\|dir\|, (DON0 + DON1·\|dir\|)·dt), so full lock comes back in about 0.4 s, smoothly. `st += clamp(clamp(gir.dir + kdir, −1, 1) − st, ±ST_KOL·dt)`.
2. Speed. `kk = tus.ileri − tus.geri` (keys); `sec` = `gir.vites`; `gaz = kk ? 1 : gir.gaz`; `yon = kk || (gaz > 0 ? sec : 0)`; `el = gir.el || tus.el`; `fren = !kk && gir.fren`. `klavye` = true on a key, false on a pedal (it decides how release slows). If `yon`: `basladi = true`. `bek = max(0, bek − dt)`. With no key, a selected gear that differs from `vites` is engaged at once if \|v\| < DUR_V (`vites = sec; v = 0; bek = VBEK`, gear sound; reverse lamps and beeps follow `vites`). Then the first case that applies:
   - `el` or `fren`: v goes to 0 at BR (no creep at rest).
   - `yon` and `v·yon < −0.02`: v goes to 0 at BR (gas against the motion brakes first; the gear engages once stopped).
   - `yon`: if `vites != yon` then engage it (as above, `gir.vites = yon` too). If `bek == 0`: `vh = yon·gaz^KOL_US·(yon > 0 ? VF : VR)`, `a = |v| < |vh| ? AF : CO`, `v += clamp(vh − v, ±a·dt)`.
   - otherwise: v goes to 0 at CO after a key, at MOTOR after a pedal (coasting, much softer than the brake).
   Brake lamps: \|v\| > DUR_V and (el, fren, or slowing while not coasting).
3. Move, if v ≠ 0. `ds = v·dt; dth = ds·tan(st·DMAX)/L; thM = th + dth/2; th' = th + dth; t0 = tek[0]`; `x' = x + t0·cos th + ds·cos thM − t0·cos th'` (y with sin). d = clearance of the new pose against all solids. If d < 0: keep the old pose; if `|v| ≥ 0.1` and `silah`: `temas++`, `ceza += |v| < 1 ? 5 : 10`, `silah = false`, popup and sound; then `v = 0`. Otherwise accept the pose, and if d > SILAH: `silah = true`.
4. Rules. If `basladi`: `t += dt`. `durT = |v| < DUR_V ? durT + dt : 0`. `olc = prkOlc(...)`. `hazir = basladi && durT ≥ DUR_T && olc.ic ≥ IC_MIN`. On an `el` press: if `hazir`, finish with `'park'`; else if at rest with `olc.ic < IC_MIN`, show `Önce yeşil kutuya gir` for 1.5 s. If `t ≥ LIMIT`, finish with `'sure'`. Finishing sets `bitis`, `olc`, `pu = prkPuan(olc, t, par, ceza)`, pushes `pu.puan` to `sonuc`, and sets `v = 0`, `faz = 'kart'`, `ft = 0`.
5. Sensors and beeper.

**Sensors.** `prk.sens[6]` = rear left, centre, right, then front left, centre, right. A zone is one third of the bumper segment at local x = `x0 + RC` (rear) or `x1 − RC` (front), spanning y from −(hw − RC) to hw − RC (local +y is the car's right). Zone distance = min over solids except `bordur` of (segment to inner polygon distance − RC − r), counting a solid only if its nearest point lies more than 5 cm beyond the bumper line, or overlaps. Level 1 below 1.2 m, 2 below 0.6, 3 below 0.3.

Beeper: d = min of the three zones facing the current gear. Silent if d ≥ 1.2 or `durT > 1`. Otherwise one beep per interval, d < 0.3 ? 0.075 : 0.10 + 0.40·(d − 0.3)/0.9 s, on a dt timer.

**State fields tests rely on** (plain, writable between frames): `idx, r, car, sek, el, cv, bolum` (1–3), `B`, `faz, ft, x, y, th, v, st, kdir, vites` (1 / −1), `bek, tus, gir, bas, basladi, t, durT, hazir, temas, ceza, silah, sens, bitis, olc, pu, sonuc, durdu, cik, kam.s`.

**Public functions**: `parkBaslat(idx, r, car)` (closes the panel as `driftBaslat` does), `parkKare(now)`, `parkAdim(dt)`, `parkCiz(now)`, `parkBitir(yarida)`, and the pure helpers `prkSek(mk)`, `prkBolum(no, r)`, `prkOlc(B, sek, poz)`, `prkPuan(olc, t, par, ceza)`. State: one top-level `let prk = null`.

## 5. Scoring and result

`prkOlc` → `{ boy, yan, da, ters, ic }`, with c = body centre and h = `B.hedef`:

- `boy` = (c − h)·(cos h.th, sin h.th), positive toward the target's nose. `yan` = (c − h)·(−sin h.th, cos h.th), positive to the target's right.
- `da` = wrap(th − h.th) in degrees; if |da| > 90: `ters = true` and da = wrap(da + 180).
- `ic` = area(car rectangle 2hl x 2hw ∩ target rectangle 2h.hl x 2h.hw) / (4·hl·hw), by polygon clipping in the target frame.

`prkPuan` → `{ puan, p: { ic, ort, aci, der, sure }, ters, tam }`, with f(e, free, zero) = clamp(1 − (e − free)/(zero − free), 0, 1)³ and `tam = ic ≥ 0.6 && !olc.ters`:

| Part | Max | Value, each rounded separately |
|---|---|---|
| İçeride | 60 | round(60·ic²) |
| Ortalama | 16 | tam ? round(16·f(\|yan\|, 0.03, 0.20)) : 0 |
| Açı | 10 | tam ? round(10·f(\|da\|, 1, 4)) : 0 |
| Derinlik | 8 | tam ? round(8·f(\|boy\|, 0.05, 0.30)) : 0 |
| Süre | 6 | tam ? round(6·f(t, par, 2·par)) : 0 |
| Temas | | −`ceza`: 5 per armed touch below 1 m/s, 10 from 1 m/s |
| Ters park | | −15 if `olc.ters` and ic ≥ 0.6 |

`puan` = clamp(sum, 0, 100). An abandoned stage scores 0. The run is won when the total reaches `r.puan` (decided by `turBitti`).

**Result**: `turSonuc('park', idx, r, car, s1 + s2 + s3, [s1, s2, s3], { ozet, ipucu })`.

- `ozet` = `<div class="prk-ozet">` holding three rows `<p><b>{no}. {Ad}: {puan}</b> · {kayıp}</p>`. `kayıp` names the largest single loss of that stage: İçeride whenever `!tam`, `ters park` when reversed; texts in section 8.
- `ipucu` = the sentence for the category with the largest loss summed over the run (the abandoned sentence after ✕), prefixed `Az kaldı, {n} puan eksik. ` when 0 < target − total ≤ 15.

## 6. Visual design

**Camera**: one scale `kam.s` (px/m) anchored at the target; no rotation. w, h = CSS canvas size; `dok` = the touch media query matches.

- UST = 54, ALT = dok ? 6 : 16. `cy = h − sb − ALT` in stages 1 and 3. Stage 2: on touch `cy = min(FREN top, EL FRENİ top) − 6` (279 at 812x375), which puts the kerb and the whole parked row above the brake and EL FRENİ; on PC `cy = h − ALT − 54`.
- Clear column: on touch [wheel right + 12, stages 1 and 3: EL FRENİ left − 12, stage 2: GAZ left − 12] (176–552 and 176–722 at 812x375); otherwise [16 + sl, w − 16 − sr]. `cx` = its centre, `yari = min(cx, w − cx)`.
- `dx` = max over the four body corners of |X − kam.x|; `dxR` = max of X − kam.x; `ust` = smallest corner Y.
- `sag` = room from `cx` to the D/R box: stage 2 on touch `VİTES left − 4 − cx` (281 at 812x375), otherwise none. The lane of stage 2 runs at the height of the D/R box, so a car driven forward past the bay must stay left of it.
- `sMin = min(yari − 4, sag)/14.6`; `sMax = min(60·max(1, h/700), columnWidth/2/kam.hw, (cy − UST)/kam.up)`.
- target = clamp(min((yari − 16)/(dx + 0.8), sag/(dxR + 0.8), (cy − UST)/(kam.y − ust + 0.8)), sMin, sMax); `kam.s += (target − kam.s)·(1 − e^(−dt/0.45))`, then `kam.s ≤ max(sMin, sag/(dxR + 0.15))` (a hard, continuous cap: at full gas the eased scale lags, and without the cap the nose slid under the D/R box); a new stage starts at sMax.
- In `kart` the controls are hidden and the card covers the right: `cx` moves left (eased, tau 0.1 s, settles within 0.5 px) just enough that the bay corners (+0.2 m) and the car end 14 px left of the card; it never pushes the bay off the left edge; the scale does not change. Stages 1 and 3 already fit and do not move; stage 2 on a phone moves about 100 px.
- screen = (cx + (x − kam.x)·s, cy + (y − kam.y)·s).

Verified px/m, start to parked: phone (812x375, wheel and pedals) 27 to 42, 29 to 43, 27 to 43; 1100x700: 41 to 60. The car stays 12 px inside the screen.

**Layers, in draw order**

1. Clear to `#12141b` (dark roofs outside the art).
2. `zemin`, the cached stage: asphalt `#2b2f3a` with faint speckle and a few stains; painted lines `#e8e6da`, 0.12 m; pavement `#6d7079` with a 0.25 m kerb stone `#9a9ca3` (stage 2 pavement reaches y 12.6); walls `#5b4f44` with a 0.3 m lighter edge `#7a6a58`; shop floor `#3a3d47`; tyre stacks, drum and cones as drawn in drift.js, the pickup as a box with a cab; parked cars with `driftArabaCiz`; lamp posts.
3. Own car: `driftArabaCiz(g, car, sek, st·DMAX/0.5, fren)`; `fren` = handbrake or slowing.
4. Night: a quarter-resolution canvas filled `rgba(6,8,20,.62)`; with `destination-out` draw the cached light map `isik`, then glow stamps for the own car (body pool r 3.2 m; headlight pool r 4.5 m centred 3 m ahead of the nose; in reverse a pool r 2.6 m centred 1.5 m behind the tail); draw it over the scene scaled 4x.
5. Emissive, not darkened:
   - Ghost: the car's own footprint at the ideal pose, dashed `#6fdc7a` 0.06 m, with a chevron at the nose. This is the "yeşil kutu".
   - Four corner brackets of the target rectangle (0.6 m legs): white; green and pulsing while `hazir`.
   - Guide lines, in reverse gear: for each side the point (x0, ±(hw + 0.10)) swept back along the current steering arc for d = 0–4 m in 12 steps (κ = tan(st·DMAX)/L; heading th − κd; rear axle moved by −d·sinc(κd/2) along th − κd/2). Red `#ff5a4a` to 0.5 m, yellow `#ffc629` to 1.5 m, green beyond; 0.07 m wide; ticks at 0.5 and 1.5 m, a closing bar at 4 m. In forward gear the same from the front corners, 2.5 m, white 25 %.
   - Sensor arcs: per zone with level > 0, that many arcs (radii 0.35, 0.6, 0.85 m; 50° wide; 0.09 m) facing outward from the zone centre, green, yellow or red by level.
   - Head lamps, tail lamps (bright while `fren`) and white reverse lamps as small glow stamps.
   - Touch popup at the contact point, rising 1 m in 0.9 s, with six sparks for 0.3 s; on a crash only, a 4 px shake for 0.15 s.
6. HUD, prompt, banner, card, veil.

Lamps (pool radius): one over the target (7.5 m) at x 14 and one 9 m to each side (6.5 m), on the bay-side edge of the lane (stage 2: on the pavement, y 8.6). Stage 3 adds one inside the shop at 14, 9 (4.5 m).

**Cached**: `zemin` per stage (world x −1.2 to 29.2, y −2.2 to 13.7, at min(dpr·sMax, the scale that keeps it under 4.5 megapixels) px/m); `isik` per stage at 8 px/m; one 64 px glow stamp; the night scratch canvas. dpr = min(2, devicePixelRatio). No `shadowBlur`, no filters, no canvas creation per frame. If the mean frame interval of the first 120 driving frames exceeds 20 ms, set `prk.hafif` and skip layer 4.

**HUD** (drift.js `yaz` / `kutu` style). Chips are 30 px high with 13 px/900 text (PC: 34 px, 15 px); top row at y = 8 + `--st`.

| Chip | Where | Text |
|---|---|---|
| A | left 8 + `--sl` | `1/3  GERİ GERİ PARK` |
| B | right of A, gap 6 | `Temas 0`; `#ff8a7a` when above 0 |
| C | centred, 76 wide | clock `0:24` at 20 px; under it a 3 px bar, green to par, yellow to 2·par, then grey; the clock is red in the last 10 s |
| D | right, ending 6 px before ✕ | `Sen 64 · Veli 210`; green once reached |

At 812x375: A x 8–178, B 184–266, C 368–444, D 594–754, ✕ 764–808. Prompt line: centred at y 74, 15 px; if the own car's body (6 px margin) would sit under the centred chip, the chip moves to the left or right edge (12 px in), whichever covers less of the car (`prkSozX`); in `kart` it is centred left of the card. Banner (`giris`): stage name 30 px (PC 40) `#ffc629` at h·0.30, the instruction 15 px (PC 18) below it. PC legend: bottom centre, 13 px, in stage 1 until the car has moved 3 m. Veil: `rgba(6,8,20,.6)` with 18 px text.

**Card** (`kart`; `#prk` gets class `kart`): a panel 300 px wide (PC 340) at the right, from y 54 down to just above `.prk-devam`; ghost and car stay visible to its left. Rows are 20 px: label, measured text in grey, points right-aligned. Rows appear one per 0.08 s from `ft` 0.35; `Bu park` counts up over 0.4 s; the button enables at 0.8. If `!tam` the four precision rows show `—` and 0.

## 7. Sound

Everything goes through one guard (`S.sound && audio()`, try/catch) and is triggered by state changes inside `parkAdim`.

| Event | Sound |
|---|---|
| Engine | `engineSound(0.10 + 0.45·\|v\|/3.5)` each frame in `surus`; `engineSound(0)` in `kart`, pause and at the end |
| Sensor beep | `tone(vites < 0 ? 1480 : 1100, 0, .05, 'square', .04)` |
| Gear change | `gurultu(0, .06, 220, .2, 'lowpass')` + `tone(90, 0, .05, 'sine', .1)` |
| Scrape | `gurultu(0, .18, 900, .25)` |
| Crash | `gurultu(0, .3, 180, .5, 'lowpass')` + `tone(70, 0, .2, 'sine', .25)` |
| Armed | `tone(880, 0, .07)`, `tone(1320, .07, .1)` |
| Park (handbrake ratchet) | five `gurultu(i·.035, .02, 2400, .18)` |
| Card row; card total | `tone(520, 0, .03, 'square', .03)`; `sfx('perfect')` from 85, `sfx('coin')` from 50, else `sfx('no')` |
| Last 10 s; time up | each second `tone(990, 0, .04, 'square', .05)`; `sfx('no')` |

## 8. Every string

- Controls: `✕`, `◀ ÇEVİR ▶`, `D`, `R`, `GAZ`, `FREN`, `EL FRENİ`, `PARK ET`, `DEVAM`, `BİTİR` (stage 3).
- HUD: `{n}/3  {AD}`, `Temas {k}`, `{d}:{ss}`, `Sen {toplam} · {rakibin son adı} {hedef}`.
- Banners: `GERİ GERİ PARK` / `İki arabanın arasına geri geri gir.`; `PARALEL PARK` / `Kaldırımın dibine, iki arabanın arasına yanaş.`; `DAR DÜKKÂN` / `Dükkâna geri geri gir, duvara sürtme.`
- Prompt line, highest priority first: `Çıkmak için bir daha bas`; `Önce yeşil kutuya gir`; while armed `Oldu mu? PARK ET'e bas` (PC: `Oldu mu? Boşluk'a bas`); the first time reverse engages in stage 1, for 3.5 s: `Renkli çizgiler arabanın gideceği yolu gösterir`.
- PC legend: `←→ direksiyon · ↑ ileri · ↓ geri · Boşluk el freni, durunca park · Esc çık`.
- Popups: `Sürttün! −5`, `Çarptın! −10`.
- Veil: `Durdu. Devam etmek için dokun.` (PC: `Durdu. Devam etmek için bir tuşa bas.`)
- Card header: `{AD}  {n}/3`. Grade by stage score: from 95 `KUSURSUZ!`, from 85 `USTA İŞİ` (both `#6fdc7a`), from 70 `FENA DEĞİL`, from 50 `İDARE EDER` (`#ffc629`), from 25 `YAMUK OLDU`, below `PARK EDEMEDİN` (`#ff8a7a`); on time-out `SÜRE DOLDU`.
- Card rows:
  - `İçeride`: `tamamı çizgide` (ic ≥ 0.995) or `%{p} içeride`.
  - `Ortalama`: `tam ortada` (≤ 3 cm); else `{n} cm sağda` / `{n} cm solda` (yan > 0 / < 0); in stage 2 `{n} cm kaldırıma yakın` / `{n} cm kaldırımdan uzak`.
  - `Açı`: `dümdüz` (≤ 1°) or `{a}° eğri` (one decimal, comma).
  - `Derinlik`: `tam yerinde` (≤ 5 cm); else `{n} cm önde` / `{n} cm geride` (boy > 0 / < 0).
  - `Süre`: `{d}:{ss}`. `Temas`: `{k} temas` (only if any). `Ters park` (only if applied).
  - `Bu park`; `Toplam {t} · Hedef {h}`; then `Kalan {k} parkta {x} puan lazım` or `Hedefi geçtin, gerisi şov!`; after stage 3 `Hedefi geçtin!` or `{x} puan eksik kaldı`.
- `ozet` names: `Geri geri park`, `Paralel park`, `Dar dükkân`. `kayıp` = `en çok kayıp: {metin} (−{n})`, where metin is `çizgiden taştın`, the Ortalama, Açı or Derinlik text above, `yavaş kaldın`, `{k} temas` or `ters park`. No loss: `kusursuz`. Time-out prefix: `süre doldu, `. Unplayed: `yarıda bıraktın`.
- `ipucu`:
  - İçeride: `Araba çizgilerin içinde bitmeli. Yeşil kutuya tam otur, sonra park et.`
  - Ortalama: `Girmeden önce arabayı kutunun hizasına getir; kılavuz çizgileri kutunun iki yanına denk gelsin.`
  - Açı: `Direksiyonu erken topla. Araba düzelince düz geri gel.`
  - Derinlik: `Son yarım metrede gaza azar azar dokun; yeşil kutunun ucunda dur.`
  - Süre: `Koridorda hızlı, kutunun önünde yavaş ol.`
  - Temas: `Sensör kızarınca dur. Sürtmek 5, çarpmak 10 puan götürür.`
  - Ters: `Arabanın burnu yola baksın: geri geri gir.`
  - Abandoned: `Üç parkı da bitirmeden puan toplanmaz.`

## 9. Acceptance tests

Runner: `oyun-test.ps1 -Senaryo /model3d/cikti/park/b-park.js -Ad <name> -Butce 90000 -Ek "<query>"`. Modes `kural` and `oyun` drive the real game with keyboard events at 60 frames per second and read `prk`. Both were verified against a stand-in game (`&sahte=1`), which must keep passing. `hatalar` must always be empty.

**K: `mod=kural`** (Renault 9, exact inputs)

| Output | Input | Must be |
|---|---|---|
| `dokunusCm` | ↑ held 6, 12, 18, 30 frames from rest | 1.64, 6.55, 14.74, 40.95 cm, each ± 5 % |
| `geriDokunusCm`, `vites` | ↓ held 24 frames | −6.0 to −6.9; −1 |
| `duvar` | ↑ held 9 s, into the east wall | temas 1, ceza 10, v 0, `burunBoslukCm` 0–5 |
| `disaridaPark` | Space at rest outside the box | faz `surus`, hazir false |
| `stKilit`, `donus` | → 40 frames at rest, then ↓ 60 frames | 1; −17.6° ± 0.6, `yaricap` 3.416 ± 0.02, temas still 1 |
| `sure` | wait | faz `kart`, bitis `sure`, puan 0, t 90 |
| `cikis` | Esc, 10 frames, Esc | after the first: still running; then bitti, cagri 1, sonuc [0, 0, 0] |
| `isinlama` | car placed at offsets (0, 0°, 0), (7 cm, 1.5°, 9 cm), (0, 180°, 0); armed; Space | hazir true each time; puan 100, 84, 45; parts 60/16/10/8/6, 60/7/6/5/6, 60/0/0/0/0 |
| `bitis` | Enter through the cards | bitti, cagri 1, puan 229, sonuc [100, 84, 45], ek has ozet and ipucu, prkKaldi false |

**B: `mod=oyun&b=usta,orta,acemi&n=16&adim=1`**: closed-loop bots that use on/off keys only, rival Veli. `adim=1` steps `parkAdim(1/240)` directly (no drawing, fast); also run `b=usta&n=1` without it, through `parkKare`. Reference values in brackets.

| Bot | Mean total | Every run | Runs ≥ 150 | ≥ 210 | ≥ 255 |
|---|---|---|---|---|---|
| `usta`: precise | 290–300 [296.9] | ≥ 280 [292], every stage ≥ 90, no touch, stage time ≤ 18 s | 16 | 16 | 16 |
| `orta`: tidy, about 10 cm and 20 cm off | 232–256 [244.6] | ≥ 205 [220] | 16 | ≥ 15 [16] | 1–9 [5] |
| `acemi`: clumsy, several corrections | 185–212 [198.8] | ≥ 140 [156] | ≥ 15 [16] | ≤ 6 [3] | 0 |

With `&m=bugatti`, `usta` must score ≥ 275 in every run [291–300]. No line may contain `OYUN BİTMEDİ`, `CAGRI=` or `#prk KALDI`.

**P: touch controls** (`c-pad.js` and the independent `d-pad.js`, each with `-Telefon` and `-Dik`; `T.isaret` on `#prk`, positions from the DOM boxes; in `-Dik` send [W − y, x]). `prk.gir` / `prk` must be, ± 0.02:

- Boxes at 812x375 as in section 2, DOM box = layout box, no two controls overlap, all inside the safe area and at least 44 px.
- Wheel grabbed at the top and turned 90° clockwise: dir 1/3; 240°: 0.889; on to 500°: 1 (lock, the excess is ignored); back 100°: 1 − 100/270; counter-clockwise past −270° (more than one turn, through ±180°): −1. The SVG is rotated dir·270°; `st` follows. A press on the hub (within 14 px) does not jump.
- Released: dir does not reset at once, falls every frame, reaches exactly 0 within 1 s.
- Tap on R: `gir.vites` −1 and, at rest, `vites` −1 at once; reverse lamps and beeps as before. Tap on D: 1.
- GAS held from rest in D: v 2.2 after 1 s (AF), 3.5 after 2 s (VF). In R: −2.0 (VR).
- Gas released at 3.5: v 1.5 after 1 s (MOTOR 2, coasting, no stop). Brake: 7 m/s² to 0; held or released at rest the car does not move.
- Moving forward, R tapped, gas held: first brakes at BR with the gear still D; once stopped R engages and the car backs.
- Wheel + gas together (two fingers): both work; extra fingers on a taken control or the empty middle change nothing; a pedal finger sliding onto the free other pedal moves to it.
- Pause (`pagehide`) or `blur` with wheel, gas and brake held: all released; the first touch after a pause only resumes.
- EL FRENİ with wheel and gas held (three fingers); sliding off releases it. Mouse events drive nothing. In `kart` the wheel, gear, pedals and EL FRENİ are hidden and DEVAM is on screen.
- `i2-tel.js` (`-Telefon`, `-Dik`, `-Ek "centik=1"`): in each stage at the start, 3 m, 1.6 m and ideal, the car and (ideal) the target box are not under any control.
- `k1-ortu.js` (`-Telefon -Butce 200000 -Ek "mod=oyun&b=usta,orta,acemi&n=2&sure=190000"`): every driving frame of the bots, car and target box never under a control (all `arabaMax` and `hedefMax` 0). `m-uc.js` (`-Telefon`, `-Dik`): full gas straight to both ends of the road in each stage, the car never under a control (`kalan` 0).

**Screenshots**: `mod=oyun&b=usta&dur=1s` (also `2s 3s 1k 2k 3k`) leaves the game open for the runner's screenshot; take each with `-Telefon`, `-Telefon -Dik` and `-Boyut 1100x700`.

- `s` shots: bay between the wheel and the pedals, nothing important under a control or chip; three-coloured guide lines bending toward the bay; reverse lamps on; rear arcs when close; bay lit, the rest dim but readable; in stage 2 the whole parked row above FREN and EL FRENİ.
- `k` shots: card and button inside the screen, touch controls hidden, ghost and car visible beside the card (stage 2 on a phone included: the whole bay with its corner brackets left of the card).
- In stage 1 the prompt `Renkli çizgiler …` never lies on the car (it moves to the side).
- After a run: no `#prk`; the panel shows `Puanın: … (a + b + c), rakip: …` and three ozet rows.

**Frame cost**: four `parkAdim` plus `parkCiz` average under 8 ms in the runner at 812x375.
Measure it from outside (virtual time does not move inside a run), one run at a time: wall-clock of `c-kare.js -Telefon -Ek "n=3000&flush=1&sure=55000" -Butce 60000` minus `c-kare.js -Telefon -Ek "n=1&flush=1" -Butce 60000`, divided by 2999. On 20.12 evening this runner gave 9.6–9.7 ms with the wheel and pedals, and 9.5–10.4 ms for the version before them (root `js\park.js` swapped in for the run, `m-kare-eski.js`), so the controls did not add to it, and neither version meets the target on this runner now. Where it goes (`m-kare-parca.js`): the car's light pools (color-dodge) about 2.6 ms, layer 5 about 2 ms, HUD, zemin copy and own car under 0.5 ms each, logic 0.1 ms. Getting back under 8 ms here means making the light pools cheaper, which changes the look: show it first.

## 10. Out of scope

- Pushing or knocking over anything, damage, traffic, pedestrians.
- Creep, clutch, slip, any effect of upgrades or engine power.
- Live cm, degree or score readout, speedometer, minimap; tape-measure lines on the card. (The touch steering wheel and D / R selector are controls, not readouts.)
- Stage retry, difficulty levels, random layouts, extra stages.
- Camera rotation, weather, a daytime variant, portrait layout, tilt steering, haptics, an automatic P / N gear, a clutch.
- An own final screen: the existing result panel is the ending.
- The old one-button park (`turKare` / `turBas`).
