'use strict';
// Üst çubuktaki göstergeler: kilometre sayacı gibi dönen rakamlar ve tıklayınca açılan açıklama kartları.
const DIGITS = '0123456789'.split('').map(n => `<b>${n}</b>`).join('');
function setOdo(id, text) {
  const el = $(id), shape = text.replace(/\d/g, '0'); if (el.dataset.v === text) return;
  if (el.dataset.shape !== shape) { el.dataset.shape = shape; el.innerHTML = [...text].map(c => /\d/.test(c) ? `<i class="d"><u>${DIGITS}</u></i>` : c === '.' ? '<i class="dot">.</i>' : `<i class="d">${c}</i>`).join(''); void el.offsetWidth; }
  el.dataset.v = text; const n = text.replace(/\D/g, ''); el.querySelectorAll('u').forEach((u, i) => { u.style.transform = `translateY(${-10 * n[i]}%)`; });
}
const pct = v => `%${(Math.round(v * 10) / 10).toLocaleString('tr-TR')}`;
function infoRows(L) { return `<ul>${L.map(([a, b]) => `<li><span>${a}</span><em>${b}</em></li>`).join('')}</ul>`; }
const INFO = {
  lvl: () => {
    const n = S.lvl + 1, news = [...JOBS.filter(j => j.lvl === n), ...Object.values(MODELS).filter(m => m.lvl === n), ...Object.values(ITEMS).filter(i => i.lvl === n)].map(x => x.name);
    return { t: `Seviye ${S.lvl}`, p: `Ustalığını gösterir. ${fmt(xpNeed(S.lvl) - S.xp)} XP daha toplayınca ${n}. seviyeye çıkarsın.`, go: ['job', 'Sıradaki müşteriye bak'],
      h: `<h5>${n}. seviyede ne var?</h5>${infoRows([['Ödül', `${price(n * 50)}, ${price(2, true)}${n % 5 ? '' : `, 1 ${BOLT}`}`]])}${news.length ? `<p>Açılacaklar: <b>${news.join(', ')}</b></p>` : ''}
        <h5>Nasıl XP kazanırsın?</h5>${infoRows([['Müşteri işlerini bitir', 'iş uzadıkça artar'], ['Yarışlara katıl', '+4, kazanırsan 10 ve üstü'], ['Arabanı tamir et', '+4 ile +12'], ['Motor, lastik, nitro tak', 'kademesi +5'], ['Yeni araba al', '+20']])}` };
  },
  coins: () => ({ t: 'Para', p: 'Dükkânın parası. Lift, dekor, araba, modifiye, tamir ve reklam hep bununla alınır.', go: ['job', 'Sıradaki müşteriye bak'],
    h: `<h5>Nasıl kazanırsın?</h5>${infoRows([['Müşteri işlerini bitir', 'en çok buradan'], ['İşi elinle, temiz yap', `+%${CRAFT_BONUS * 100}'ye kadar`], ['Gece yarışlarını kazan', `${RIVALS[0].prize} ve üstü`], ['Görevleri tamamla', 'ödülü görevde yazar'], ['Seviye atla', fmt((S.lvl + 1) * 50)], ['Her gün uğra', '100 ile 700'], ['Araba tamir et, galeride sat', 'kârı sana']])}` }),
  gems: () => ({ t: 'Yıldız', p: 'Az bulunur, idareli kullan. Uzun süren işleri hemen bitirir, özel dekorları ve Bugatti\'yi aldırır.', go: ['decor', 'Yıldızlı dekorlara bak'],
    h: `<h5>Nasıl kazanırsın?</h5>${infoRows([['Seviye atla', '+2'], ['Bir rakibi ilk kez yen', '+2'], ['Bazı görevleri tamamla', '+1 ve üstü'], ['Her gün uğra', '+1'], ['7 gün üst üste uğra', '+5']])}
      <h5>Nereye harcanır?</h5>${infoRows([['İşi hemen bitir', '10 dakikası 1'], [ITEMS.kedi.name, ITEMS.kedi.price], [ITEMS.heykel.name, ITEMS.heykel.price], [MODELS.bugatti.name, MODELS.bugatti.price]])}` }),
  tokens: () => ({ t: 'Altın Bijon', p: `En değerli şeyin bu, parayla satılmaz. Sadece özel arabaları almaya yarar: en ucuzu ${SPECIALS.altin.token}, en pahalısı ${SPECIALS.ejder.token}.`, go: ['special', 'Özel arabalara bak'],
    h: `<h5>Nasıl kazanırsın?</h5>${infoRows([['Her 5 seviyede bir', '+1'], ['7 gün üst üste uğra', '+1'], ['Hurdadan aldığını kusursuz yap', '+1'], ['Bijon Baronu\'nu yarışta yen', 'günde +1'], ['Şahbaz Murat ve Boğa Bekir\'i yen', 'ilk sefer +1'], ['Efsane Usta\'yı yen', 'ilk sefer +3'], [`${SOLD_STEP} araba sat`, '+1']])}` }),
  charm: () => {
    const shown = S.items.filter(i => i.t === 'park' && i.car).length, deco = charm() - shown * 3, r = tipRate() * 100;
    return { t: 'Bahşiş', p: `Müşterinin ücretin üstüne bıraktığı para. 1.000'lik işten <b>${fmt(Math.round(r * 10))}</b> fazla alırsın, kendiliğinden eklenir.`, go: ['decor', 'Dekorlara bak'],
      h: `<div class="meter"><i style="width:${r / .75}%"></i></div><small>Şu an ${pct(r)}, en fazla %75 olur</small><h5>Seninki nereden geliyor?</h5>${infoRows([['Dekorlar', `+${pct(deco * .5)}`], [shown ? `Sergilenen ${shown} araba` : 'Sergilenen araba yok', `+${pct(shown * 1.5)}`]])}
        <h5>Nasıl artar?</h5>${infoRows([['Dekor al', '+%0,5 ile +%15'], ['Araba sergile', 'her biri +%1,5'], ['Müşteri Dobi\'yi severse', `o işe +%${PET_BONUS * 100}`]])}<p><small>Broadway, Vosvos, Murat ve R12 sahipleri bahşiş bırakamaz.</small></p>` };
  },
};
const QUEST_GO = { job: 'Sıradaki müşteriye bak', decor: 'Dekorlara bak', work: 'Mağazayı aç', staff: 'Ekibe bak', cars: 'Arabalarını aç', race: 'Yarışlara git', map: 'Haritayı aç', gallery: 'Galeriye git' };
/* ---------- Görev penceresi ve soldaki liste ---------- */
const questWin = q => `${price(q.coins)}${q.gems ? `, ${price(q.gems, true)}` : ''}`;
const questBar = (v, n) => `<div class="meter"><i style="width:${v / n * 100}%"></i></div>`;
function drawQuests() {
  const el = $('quest'), L = activeQuests(); el.hidden = !L.length || !!ghost || editMode;
  const html = L.map(i => { const q = QUESTS[i], v = questNow(q), ok = v >= q.n; return `<button class="q${ok ? ' ready' : ''}" data-act="${ok ? 'claim' : 'quests'}" data-id="${i}"><span>${q.t}</span><em>${ok ? 'Ödülü al' : `${fmt(v)} / ${fmt(q.n)}`}</em>${questBar(v, q.n)}</button>`; }).join('') + '<button class="q all" data-act="quests">Bütün görevler</button>';
  if (el.dataset.html !== html) { el.dataset.html = html; el.innerHTML = html; }
}
function questPanel() {
  const act = activeQuests(), done = QUESTS.map((q, i) => i).filter(questDone), later = QUESTS.map((q, i) => i).filter(i => !questDone(i) && !act.includes(i));
  openPanel('Görevler', `<p class="tip">Görevleri bitirdikçe para ve yıldız kazanırsın. Aynı anda 3 görevin olur, istediğinden başla. Süresi yok. Biri bitince ödülünü al, yerine yenisi gelir.</p>
    <div class="qsum"><b>${done.length} / ${QUESTS.length}</b> görev bitti${questBar(done.length, QUESTS.length)}</div>
    <h3>Şimdiki görevlerin</h3>${act.map(i => { const q = QUESTS[i], v = questNow(q), ok = v >= q.n; return `<div class="qc${ok ? ' ok' : ''}"><div><b>${q.t}</b><p>${ok ? 'Bitirdin! Ödülün hazır.' : q.how}</p>${questBar(v, q.n)}<small>${fmt(v)} / ${fmt(q.n)}</small></div><div class="qr"><small>Ödülü</small><b>${questWin(q)}</b>${ok ? `<button class="go" data-act="claim" data-id="${i}">Ödülü al</button>` : `<button data-act="infogo" data-id="${q.go}">${QUEST_GO[q.go]}</button>`}</div></div>`; }).join('') || '<p>Bütün görevleri bitirdin, helal olsun usta!</p>'}
    ${later.length ? `<h3>Sıradaki görevler</h3><ul class="ql">${later.map(i => { const q = QUESTS[i]; return `<li><span>${q.t}</span><small>${fmt(questNow(q))} / ${fmt(q.n)}</small><em>${questWin(q)}</em></li>`; }).join('')}</ul>` : ''}
    ${done.length ? `<h3>Bitirdiklerin</h3><ul class="ql done">${done.map(i => `<li><span>✓ ${QUESTS[i].t}</span><em>${questWin(QUESTS[i])}</em></li>`).join('')}</ul>` : ''}`);
}
const infoBtn = k => document.querySelector(`#hud [data-id="${k}"]`);
let infoOn = null;
function drawInfo() {
  const d = INFO[infoOn](), el = $('info'), b = infoBtn(infoOn); if (!d || b.hidden) { closeInfo(); return; }
  const r = b.getBoundingClientRect(), w = Math.min(350, innerWidth - 24), x = Math.max(12, Math.min(innerWidth - w - 12, r.left));
  const html = `<h4>${d.t}</h4><p>${d.p}</p>${d.h}<button class="go" data-act="infogo" data-id="${d.go[0]}">${d.go[1]}</button>`;
  if (el.dataset.html !== html) { el.dataset.html = html; el.firstElementChild.innerHTML = html; }
  el.style.cssText = `left:${x}px;top:${r.bottom + 18}px;width:${w}px;--a:${r.left - x + 14}px`; el.firstElementChild.style.maxHeight = `${innerHeight - r.bottom - 36}px`;
}
function closeInfo() { if (!infoOn) return; infoOn = null; $('info').hidden = true; document.querySelectorAll('#hud .on').forEach(e => { e.classList.remove('on'); e.setAttribute('aria-expanded', 'false'); }); }
function openInfo(k) {
  const same = infoOn === k; closeInfo(); if (same) return;
  infoOn = k; $('info').hidden = false; const b = infoBtn(k); b.classList.add('on'); b.setAttribute('aria-expanded', 'true'); drawInfo(); $('info').firstElementChild.scrollTop = 0; sfx('shift');
}
const INFO_ACT = {
  quests: () => showPanel(questPanel),
  claim: d => { claimQuest(+d.id); if (redraw && redraw.fn === questPanel) refreshPanel(); },
  info: d => openInfo(d.id),
  infogo: d => {
    closeInfo(); if (ghost) { toast('Önce elindeki eşyayı yerleştir'); return; }
    if (['special', 'map', 'gallery'].includes(d.id)) { ACT[d.id](d); return; }
    if (place === 'gallery') goTo('garage');
    if (['decor', 'work', 'staff'].includes(d.id)) { showPanel(shopPanel, d.id); return; }
    if (d.id === 'cars' || d.id === 'race') { ACT[d.id]({}); return; }
    const b = S.items.find(i => i.t === 'bay' && !i.job); if (b) showPanel(jobPanel, b.id); else toast('Boş lift yok, önce bir işi bitir');
  },
};
document.addEventListener('click', e => { if (infoOn && !e.target.closest('#info, #hud [data-act="info"]')) closeInfo(); }, true);
addEventListener('resize', () => { if (infoOn) drawInfo(); });
