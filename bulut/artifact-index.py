#!/usr/bin/env python3
"""Claude bağlantısı (artifact) için index.html'i üretir: kök index.html + 3D araba dosyalarının adresini veren tek satır.

Bu satır (bulut/artifact-glb.txt) artifact'e daha önce yüklenmiş .glb dosyalarını gösterir; importmap satırının hemen altına girer.
  python3 bulut/artifact-index.py   ->  _artifact/index.html
Sonra artifact'e index.html olarak _artifact/index.html, diğer değişen dosyalar (js/..., *.css) da kökteki halleriyle gönderilir.
"""
import pathlib, sys

KOK = pathlib.Path(__file__).resolve().parent.parent
satir = (KOK / 'bulut' / 'artifact-glb.txt').read_text(encoding='utf-8').strip('\r\n')
t = (KOK / 'index.html').read_text(encoding='utf-8')
satirlar = t.split('\n')
yer = [i for i, s in enumerate(satirlar) if '<script type="importmap">' in s]
if len(yer) != 1 or 'GLB_URL' in t:
    sys.exit('HATA: importmap satırı tek değil ya da GLB_URL zaten var')
satirlar.insert(yer[0] + 1, satir + ('\r' if satirlar[yer[0]].endswith('\r') else ''))
cikti = KOK / '_artifact'
cikti.mkdir(exist_ok=True)
(cikti / 'index.html').write_bytes('\n'.join(satirlar).encode('utf-8'))
print(f'hazir: {cikti / "index.html"}')
