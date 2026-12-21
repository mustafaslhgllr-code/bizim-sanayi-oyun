# Bizim Sanayi

Orijinal, izometrik bir tarayıcı garaj oyunu (Car Town havasında ama kendine ait): sanayide bir dükkân işletiyorsun, gelen arabaları yıkıyor, tamir ediyor, modifiye ediyor, gece yarışlarına (Drag, Drift, Park) giriyorsun. Düz HTML/CSS/JS: derleme adımı yok, kütüphane yok, sınıfsız klasik script'ler ortak global'leri paylaşır, 2D canvas. Arabaların 3D stüdyosu three.js kullanır (`model3d/`).

Ayrıntılı kod bilgisi: [model3d/cikti/ORTAK.md](model3d/cikti/ORTAK.md) (script sırası, yardımcılar, yarış sözleşmeleri). Drag ve Park tasarımı: `model3d/cikti/drag/TASARIM.md`, `model3d/cikti/park/TASARIM.md`.

## Kullanıcıyla konuşma

- Kullanıcı Türk. **Her zaman Türkçe** cevap ver; samimi, kısa, "kankam" diye hitap eden, hafif emojili bir dil. İngilizce cevap verme (bir kere şikâyet etti).
- Teknik bilgisi az: adım adım, sade anlat.
- E-postasını ve kişisel bilgilerini hiçbir yere yazma. Şifre isteme, şifre yazma.

## Kesin kurallar (kullanıcının kendi istekleri)

- **Önce çiz, göster:** yeni görsel/karakter/çizim isteklerinde önce ayrı bir önizleme (ekran resmi) göster, "tamam" demeden oyuna ekleme.
- **Mustafa ve Furkan** dükkânın sahipleri: görünüşlerini asla değiştirme.
- **Çıraklar konuşmaz.**
- **Arabaların görünüşüne dokunma.** Arabalar yalnızca oyunun kendi fonksiyonlarıyla çizilir (`drawCarSide` yandan, `driftArabaCiz` üstten). İnsanların görünüşüne de dokunma. Menülerin görünüşü ancak kullanıcı isterse değişir.
- Oyundaki tüm yazılar samimi Türkçe; kod tanımlayıcıları ve yorumlar da Türkçe.
- Dosyalar UTF-8 (BOM'suz). `* -text`: satır sonlarını değiştirme.

## Klasörler

- **Kök** (`index.html`, `style.css`, `tema.css`, `drag.css`, `park.css`, `js/`, `img/`, `model3d/`): **canlı oyun.** Buraya gelen her değişiklik `main`'e gidince herkese (iPhone dahil) yayılır.
- **`deneme/`**: deneme kopyası (`deneme/index.html`, css'ler, `deneme/js/`, `deneme/img/`). Değişiklikler **önce burada** yapılır ve test edilir.
- `model3d/cikti/`: test senaryoları (`x-*.js`, `drag/`, `park/`), `oyun-test.html`, tasarım notları. Ekran resimleri ve sonuç dosyaları depoya girmez.
- `model3d/kucuk/`, `model3d/jsm/`, `model3d/draco/`, `model3d/*.js`: 3D stüdyonun çalışma dosyaları. `model3d/indir/` (büyük kaynak modeller) depoda yok.
- `bulut/`: buluttaki iş akışı için araçlar (aşağıda).
- `_yedek/araclar/`: test sunucusu `srv.py` ve Windows test aracı `oyun-test.ps1`.

## Test

```bash
python3 bulut/oyun-test.py --senaryo /model3d/cikti/x-giris.js --ad giris --telefon --butce 300000
```
- Deneme oyununu (`deneme/index.html`) görünmez Chromium'da açar, senaryoyu çalıştırır; sonucu ve yakalanan hataları JSON olarak yazar (`"hatalar": []` olmalı), ekran resmini `model3d/cikti/ekran-<ad>.png`'ye koyar.
- `--telefon` (yatay 812x375), `--dik` (dik 375x812), `--boyut 1100x700`, `--butce <ms>`, `--ek "a=1"` (oyun iframe içinde olduğu için senaryoda `T.q.get('a')`).
- Test sunucusu (127.0.0.1:8348) kapalıysa araç kendisi açıp kapatır. Chromium yoksa: `pip install playwright pillow && python3 -m playwright install --with-deps chromium`.
- Senaryo örnekleri: `model3d/cikti/x-giris.js` (açılış + menüler + drag), `model3d/cikti/park/`, `model3d/cikti/drag/`.
- localStorage'a yazan testleri yalnızca 8348'de çalıştır.

## Yayına alma (bulutta)

1. Değişikliği `deneme/` içinde yap, testten geçir (`hatalar` boş).
2. Değişen dosyanın `?v=` numarasını `deneme/index.html`'de bir artır (ör. `js/main.js?v=117` → `?v=118`).
3. Değişen dosyaları köke kopyala (`deneme/js/x.js` → `js/x.js`, `deneme/park.css` → `park.css` ...) ve `deneme/index.html`'i köke `index.html` olarak kopyala.
4. Commit + `main`'e push. **GitHub Actions** (`.github/workflows/sayfa.yml`) `bulut/site-hazirla.py` ile siteyi hazırlayıp GitHub Pages'e koyar:
   - Oyun sayfası (tarayıcıda oynanır): https://mustafaslhgllr-code.github.io/bizim-sanayi-oyun/
   - `surum.json` (sürüm + her dosyanın SHA-256 özeti). Sürüm UTC `yyyyMMddHHmmss`, her yayında büyümeli.
5. **iPhone uygulaması** (ayrı, gizli depo `mustafaslhgllr-code/bizim-sanayi-iphone`) açılışta `surum.json`'a bakar, değişen dosyaları indirir; oyunda "Oyunun yeni sürümü indi!" yazar, uygulama kapatılıp açılınca yeni sürüm gelir. Yani `main`'e push = telefona güncelleme. Uygulamanın kendisini (Swift) değiştirmek gerekmedikçe o depoya dokunma.
6. **Claude bağlantısı** (artifact, slug `bdf5566b-babb-463d-996c-1a3b72c95632`, https://claude.ai/artifact/QTVuDGz3MtLyzQVZkWTFBw): artifact araçları varsa `python3 bulut/artifact-index.py` ile `_artifact/index.html` üret; `publish_files` ile `index.html` olarak onu, değişen dosyaları da kökteki halleriyle gönder. Kullanıcıya "güncelledim" de, "yayınladım" deme. Araçlar yoksa söyle; oyun sayfası bağlantısı zaten güncel.

## Oyun içi notlar

- Promosyon kodu: Ayarlar → "dobi" → 100. seviye, 1.000.000 para, yıldız ve altın bijon (`main.js`, `ACT.promokod`). `ACT.promo` başka bir şey (reviews.js), adını değiştirme.
- Bir kerelik 5. seviye hediyesi (`ogretici.js`, `hediye5`): eğitimden sonra, 127.0.0.1/localhost dışında.
- Park oyununda direksiyon + GAZ/FREN pedalları var (`park.js`, `park.css`).
