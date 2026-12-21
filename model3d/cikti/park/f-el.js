// f-el.js — PARK düzeltme aşaması: EL FRENİ'ne gerçek dokunuş sırası (pointerover, pointerenter buttons 1, pointerdown), sonra parmak dışarı kayar (pointerleave).
// Bakılan: pointerdown örtük yakalamayı bırakma kolunu çalıştırıyor mu (hasPointerCapture çağrısı), basınca gir.el true, dışarı kayınca false; ikinci parmak; bas.el bir kez kurulur.
//   oyun-test.ps1 -Senaryo /model3d/cikti/park/f-el.js -Ad park-f-el -Telefon
(() => {
  try {
    T.rafDurdur(); parkBaslat(1, PARKCI[1], T.araba('broadway')); const d = prk, b = d.elb; T.kare(parkKare, 80);
    const say = { has: 0 }, h0 = b.hasPointerCapture.bind(b); b.hasPointerCapture = id => { say.has++; return h0(id); };
    const r = {}, bak = (ad, kosul, deger) => { r[ad] = kosul ? 'tamam' : 'HATA ' + JSON.stringify(deger); };
    for (const t of ['pointerover', 'pointerenter', 'pointerdown']) T.isaret(b, t, undefined, undefined, 5);
    bak('gerçek sıra: yakalama bırakma kolu çalıştı', say.has === 1, say.has);
    bak('gerçek sıra: basılı', d.gir.el === true && d.bas.el === true && b.classList.contains('on'), [d.gir.el, d.bas.el]);
    d.bas.el = false; T.isaret(b, 'pointerleave', undefined, undefined, 5);
    bak('dışarı kayınca bırakıldı', d.gir.el === false && !b.classList.contains('on'), d.gir.el);
    T.isaret(b, 'pointerup', undefined, undefined, 5);
    // basılı parmak üstüne kayarak gelir (pointerenter buttons 1, pointerdown yok): basılı sayılır
    T.isaret(b, 'pointerenter', undefined, undefined, 6); bak('üstüne kayan parmak basar', d.gir.el === true, d.gir.el);
    T.isaret(b, 'pointerdown', undefined, undefined, 7); T.isaret(b, 'pointerup', undefined, undefined, 6); bak('iki parmak: biri kalkınca hâlâ basılı', d.gir.el === true, d.gir.el);
    T.isaret(b, 'pointerup', undefined, undefined, 7); bak('ikisi de kalkınca bırakıldı', d.gir.el === false, d.gir.el);
    // eski davranış: sadece pointerdown
    say.has = 0; T.isaret(b, 'pointerdown', undefined, undefined, 8); bak('sadece pointerdown: yakalama kolu', say.has === 1 && d.gir.el, say.has); T.isaret(b, 'pointerup', undefined, undefined, 8);
    T.kare(parkKare, 2); parkBitir(true);
    const hata = Object.values(r).filter(v => v !== 'tamam').length; T.bitir({ kalan: hata, r });
  } catch (e) { T.bitir({ hata: String(e && e.stack || e) }); }
})();
