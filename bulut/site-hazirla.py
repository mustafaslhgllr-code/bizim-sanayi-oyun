#!/usr/bin/env python3
"""Oyunun canlı (kök) kopyasından GitHub Pages sitesini hazırlar: iPhone uygulaması güncellemeleri buradan alır.

ios-app/hazirla.ps1 ile aynı işi yapar:
  - index.html, 4 css, js/, img/ ve model3d'nin çalışma dosyalarını kopyalar,
  - three.js'i internetten değil siteden yükletir (importmap yerel dosyaya çevrilir),
  - surum.json yazar: sürüm (UTC yyyyMMddHHmmss) + her dosyanın SHA-256 özeti.

Kullanım:  python3 bulut/site-hazirla.py [cikti_klasoru=_site] [--surum 20261221120000]
"""
import argparse, hashlib, json, pathlib, shutil, sys
from datetime import datetime, timezone

KOK = pathlib.Path(__file__).resolve().parent.parent
CSS = ['index.html', 'style.css', 'tema.css', 'drag.css', 'park.css']
MODEL_JS = ['three.module.js', 'three.core.js', 'studyo.js', 'araba.js', 'modeller.js', 'parca.js', 'egzoz.js', 'ozel.js', 'surus3d.js', 'park3d.js', 'ic.js']
MODEL_KLASOR = ['jsm', 'draco', 'kucuk', 'parkli', 'ic']
ESKI = 'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js'


def main():
    p = argparse.ArgumentParser()
    p.add_argument('cikti', nargs='?', default='_site')
    p.add_argument('--surum', type=int, default=0)
    a = p.parse_args()
    surum = a.surum or int(datetime.now(timezone.utc).strftime('%Y%m%d%H%M%S'))
    www = (KOK / a.cikti).resolve() if not pathlib.Path(a.cikti).is_absolute() else pathlib.Path(a.cikti)
    if www == KOK or KOK in www.parents and www.name in ('js', 'img', 'model3d', 'deneme'):
        sys.exit('HATA: çıktı klasörü oyunun kendi klasörlerinden biri olamaz')
    if www.exists():
        shutil.rmtree(www)
    www.mkdir(parents=True)

    for f in CSS:
        shutil.copy2(KOK / f, www / f)
    shutil.copytree(KOK / 'js', www / 'js')
    shutil.copytree(KOK / 'img', www / 'img')
    (www / 'model3d').mkdir()
    for f in MODEL_JS:
        shutil.copy2(KOK / 'model3d' / f, www / 'model3d' / f)
    for d in MODEL_KLASOR:
        shutil.copytree(KOK / 'model3d' / d, www / 'model3d' / d)

    ix = www / 'index.html'
    t = ix.read_bytes().decode('utf-8')
    if t.count(ESKI) != 1:
        sys.exit(f'HATA: importmap bulunamadı ({t.count(ESKI)})')
    ix.write_bytes(t.replace(ESKI, './model3d/three.module.js').encode('utf-8'))

    dosyalar = {}
    for f in sorted(x for x in www.rglob('*') if x.is_file()):
        yol = f.relative_to(www).as_posix()
        dosyalar[yol] = hashlib.sha256(f.read_bytes()).hexdigest()
    (www / 'surum.json').write_text(json.dumps({'surum': surum, 'dosyalar': dosyalar}, separators=(',', ':')), encoding='utf-8')
    (www / '.nojekyll').write_bytes(b'')
    boyut = sum(f.stat().st_size for f in www.rglob('*') if f.is_file())
    print(f'site hazir: surum {surum}, {len(dosyalar)} dosya, {boyut / 1048576:.1f} MB -> {www}')


if __name__ == '__main__':
    main()
