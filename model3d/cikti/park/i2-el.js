// i2-el.js — PARK inceleme: EL FRENİ'ne gerçek dokunuş sırasıyla basılır (dokunmatikte tarayıcı pointerover / pointerenter'ı pointerdown'dan ÖNCE, buttons = 1 ile yollar).
// Bakılan: pointerdown işleyicisi örtük yakalamayı bırakma kolunu (hasPointerCapture / releasePointerCapture) çalıştırıyor mu.
//   oyun-test.ps1 -Senaryo /model3d/cikti/park/i2-el.js -Ad park-i2-el -Telefon
(() => {
  try {
    T.rafDurdur(); parkBaslat(1, PARKCI[1], T.araba('broadway')); const d = prk, b = d.elb; T.kare(parkKare, 80);
    const say = { has: 0, rel: 0 }, h0 = b.hasPointerCapture.bind(b), r0 = b.releasePointerCapture.bind(b);
    b.hasPointerCapture = id => { say.has++; return h0(id); }; b.releasePointerCapture = id => { say.rel++; return r0(id); };
    const sonuc = {};
    // a) sadece pointerdown (c-pad'in yaptığı)
    T.isaret(b, 'pointerdown', undefined, undefined, 1); sonuc.sadeceDown = { el: d.gir.el, hasCagrisi: say.has }; T.isaret(b, 'pointerup', undefined, undefined, 1);
    // b) gerçek sıra: pointerover, pointerenter (buttons 1), pointerdown
    say.has = 0; for (const t of ['pointerover', 'pointerenter', 'pointerdown']) T.isaret(b, t, undefined, undefined, 2);
    sonuc.gercekSira = { el: d.gir.el, hasCagrisi: say.has, not: say.has ? 'yakalama bırakma kolu çalıştı' : 'pointerdown erken döndü: örtük dokunma yakalaması bırakılmaz, dışına kayınca pointerleave gelmez' };
    T.isaret(b, 'pointerup', undefined, undefined, 2);
    T.bitir(sonuc);
  } catch (e) { T.bitir({ hata: String(e && e.stack || e) }); }
})();
