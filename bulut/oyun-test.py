#!/usr/bin/env python3
"""Oyun testi (her işletim sisteminde): _yedek/araclar/oyun-test.ps1'in Python hali.

Deneme oyununu görünmez bir Chromium/Chrome/Edge penceresinde açar, senaryo dosyasını oyunun içinde çalıştırır.
Çıktı: senaryonun T.bitir(...) ile bildirdiği sonuç + yakalanan hatalar (JSON) ve sayfanın ekran resmi
(model3d/cikti/sonuc-<ad>.json, model3d/cikti/ekran-<ad>.png).

  python3 bulut/oyun-test.py --senaryo /model3d/cikti/x-giris.js --ad giris --telefon --butce 300000
  --telefon : dokunmatik yatay telefon (812x375).  --dik : dokunmatik dik telefon (375x812).
  --boyut 1100x700 : pencere ölçüsü.  --butce 12000 : sayfaya tanınan sanal süre (ms).  --ek "a=1&b=2" : senaryoya ek parametre.

Test sunucusu (8348) kapalıysa kendisi açar ve iş bitince kapatır. Tarayıcıyı OYUN_TARAYICI ortam değişkeniyle de verebilirsin.
"""
import argparse, glob, os, pathlib, re, shutil, subprocess, sys, tempfile, time, urllib.parse, urllib.request

KOK = pathlib.Path(__file__).resolve().parent.parent
CIKTI = KOK / 'model3d' / 'cikti'
KANCA = ('<script>window.__hata=[];addEventListener("error",function(e){__hata.push((e.message||"hata")+" @ "+String(e.filename||"").split("/").pop().split("?")[0]+":"+e.lineno+":"+e.colno)});'
         'addEventListener("unhandledrejection",function(e){__hata.push("promise: "+(e.reason&&e.reason.message||e.reason))});'
         '(function(){var ce=console.error;console.error=function(){try{__hata.push("console.error: "+[].slice.call(arguments).join(" "))}catch(x){}ce.apply(console,arguments)}})();</script>')


def tarayici():
    if os.environ.get('OYUN_TARAYICI'):
        return os.environ['OYUN_TARAYICI']
    for ad in ('chromium', 'chromium-browser', 'google-chrome', 'google-chrome-stable', 'chrome', 'msedge'):
        y = shutil.which(ad)
        if y:
            return y
    adaylar = [r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', r'C:\Program Files\Google\Chrome\Application\chrome.exe']
    adaylar += sorted(glob.glob(os.path.expanduser('~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome')), reverse=True)
    for y in adaylar:
        if os.path.exists(y):
            return y
    sys.exit('HATA: Chromium/Chrome/Edge bulunamadı. Kurulum: "pip install playwright && python3 -m playwright install --with-deps chromium"')


def sunucu_acik():
    try:
        urllib.request.urlopen('http://127.0.0.1:8348/deneme/index.html', timeout=4).read(1)
        return True
    except Exception:
        return False


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--senaryo', required=True)
    p.add_argument('--ad', default='test')
    p.add_argument('--boyut', default='1100x700')
    p.add_argument('--telefon', action='store_true')
    p.add_argument('--dik', action='store_true')
    p.add_argument('--butce', type=int, default=12000)
    p.add_argument('--ek', default='')
    a = p.parse_args()
    ad = re.sub(r'[^\w-]', '', a.ad) or 'test'
    if not re.fullmatch(r'/model3d/cikti/[\w\-/]+\.js', a.senaryo):
        sys.exit('HATA: --senaryo /model3d/cikti/ ile başlayan bir .js adresi olmalı')
    if not (KOK / a.senaryo.lstrip('/')).exists():
        sys.exit(f'HATA: senaryo dosyası yok: {a.senaryo}')

    sunucu = None
    if not sunucu_acik():
        sunucu = subprocess.Popen([sys.executable, str(KOK / '_yedek' / 'araclar' / 'srv.py'), str(KOK)])
        for _ in range(40):
            time.sleep(0.25)
            if sunucu_acik():
                break
        else:
            sunucu.kill()
            sys.exit('HATA: test sunucusu (8348) açılamadı')
    try:
        yeni = (KOK / 'deneme' / 'index.html').read_text(encoding='utf-8').replace('<head>', '<head>\n' + KANCA, 1)
        tp = KOK / 'deneme' / '_test.html'
        if not tp.exists() or tp.read_text(encoding='utf-8') != yeni:
            tp.write_bytes(yeni.encode('utf-8'))

        olcek, bayrak, boyut = 1, [], a.boyut
        if a.telefon or a.dik:
            boyut = '375x812' if a.dik else '812x375'
            olcek = 2
            bayrak.append('--blink-settings=primaryHoverType=1,availableHoverTypes=1,primaryPointerType=2,availablePointerTypes=2')
        en, boy = (int(x) for x in boyut.split('x'))
        pw, ph = max(560, en + 60), boy + 150
        png, js = CIKTI / f'ekran-{ad}.png', CIKTI / f'sonuc-{ad}.json'
        for f in (png, js):
            if f.exists():
                f.unlink()
        prof = tempfile.mkdtemp(prefix=f'oyun-test-{ad}-')
        url = f'http://localhost:8348/model3d/cikti/oyun-test.html?ad={ad}&en={en}&boy={boy}&senaryo=' + urllib.parse.quote(a.senaryo, safe='')
        if a.ek:
            url += '&' + a.ek
        arg = [tarayici(), '--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-first-run',
               '--disable-extensions', '--mute-audio', f'--user-data-dir={prof}', '--hide-scrollbars', f'--force-device-scale-factor={olcek}',
               f'--window-size={pw},{ph}', f'--virtual-time-budget={a.butce}', f'--screenshot={png}'] + bayrak
        if sys.platform.startswith('linux'):
            arg += ['--no-sandbox', '--disable-dev-shm-usage']
        arg.append(url)
        try:
            subprocess.run(arg, timeout=180, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        except subprocess.TimeoutExpired:
            print('HATA: tarayıcı 180 saniyede bitmedi, durduruldu.')
        time.sleep(0.3)
        print(js.read_text(encoding='utf-8') if js.exists() else 'HATA: sonuç dosyası oluşmadı (sayfa açılamadı ya da senaryo bitmeden süre doldu; --butce değerini büyütmeyi dene).')
        if png.exists():
            try:  # resmi oyun çerçevesinin ölçüsüne kırp
                from PIL import Image
                with Image.open(png) as ham:
                    k = ham.crop((0, 0, min(ham.width, en * olcek), min(ham.height, boy * olcek)))
                    k.load()
                k.save(png)
            except Exception as e:
                print(f'UYARI: resim kırpılamadı ({e.__class__.__name__}); "pip install pillow" ile kırpılır')
            print(f'EKRAN: {png}')
        else:
            print('EKRAN: yok')
        shutil.rmtree(prof, ignore_errors=True)
    finally:
        if sunucu:
            sunucu.terminate()


if __name__ == '__main__':
    main()
