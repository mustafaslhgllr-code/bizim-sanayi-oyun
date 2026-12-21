# Oyun testi: deneme oyununu görünmez bir Edge penceresinde açar, senaryo dosyasını oyunun içinde çalıştırır.
# Çıktı: senaryonun T.bitir(...) ile bildirdiği sonuç + yakalanan hatalar (JSON) ve sayfanın ekran resmi.
#   powershell -NoProfile -ExecutionPolicy Bypass -File _yedek\araclar\oyun-test.ps1 -Senaryo /model3d/cikti/drag/x.js -Ad drag-x
#   -Telefon : dokunmatik yatay telefon (812x375).   -Dik : dokunmatik dik telefon (375x812, oyun kendini yan çevirir).
#   -Boyut 1100x700 : pencere ölçüsü.   -Butce 12000 : sayfaya tanınan sanal süre (ms).   -Ek "a=1&b=2" : senaryoya ek parametre (T.q.get('a')).
param(
  [Parameter(Mandatory = $true)][string]$Senaryo,
  [string]$Ad = 'test',
  [string]$Boyut = '1100x700',
  [switch]$Telefon,
  [switch]$Dik,
  [int]$Butce = 12000,
  [string]$Ek = ''
)
$kok = Split-Path (Split-Path $PSScriptRoot)
$cikti = Join-Path $kok 'model3d\cikti'
$edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
$Ad = $Ad -replace '[^\w-]', ''
if (-not $Ad) { $Ad = 'test' }
if ($Senaryo -notmatch '^/model3d/cikti/[\w\-/]+\.js$') { Write-Output 'HATA: -Senaryo /model3d/cikti/ ile başlayan bir .js adresi olmalı (örnek: /model3d/cikti/drag/kalkis.js).'; exit 2 }
if (-not (Test-Path (Join-Path $kok ($Senaryo.TrimStart('/') -replace '/', '\')))) { Write-Output "HATA: senaryo dosyası yok: $Senaryo"; exit 2 }
try { $null = Invoke-WebRequest 'http://127.0.0.1:8348/deneme/index.html' -UseBasicParsing -TimeoutSec 6 } catch { Write-Output 'HATA: test sunucusu (8348) kapalı. Sunucuyu sen başlatma; bunu raporuna yaz.'; exit 3 }

# Oyun sayfasının test kopyası: en başa hata yakalayan küçük bir kanca eklenir (söz dizimi hataları dosya:satır:sütun ile görünür).
$enc = New-Object Text.UTF8Encoding $false
$kanca = '<script>window.__hata=[];addEventListener("error",function(e){__hata.push((e.message||"hata")+" @ "+String(e.filename||"").split("/").pop().split("?")[0]+":"+e.lineno+":"+e.colno)});addEventListener("unhandledrejection",function(e){__hata.push("promise: "+(e.reason&&e.reason.message||e.reason))});(function(){var ce=console.error;console.error=function(){try{__hata.push("console.error: "+[].slice.call(arguments).join(" "))}catch(x){}ce.apply(console,arguments)}})();</script>'
$yeni = [IO.File]::ReadAllText((Join-Path $kok 'deneme\index.html')).Replace('<head>', "<head>`n$kanca")
$tp = Join-Path $kok 'deneme\_test.html'
if (-not (Test-Path $tp) -or [IO.File]::ReadAllText($tp) -ne $yeni) { [IO.File]::WriteAllText($tp, $yeni, $enc) }

$olcek = 1; $bayrak = @()
if ($Telefon -or $Dik) {
  $Boyut = if ($Dik) { '375x812' } else { '812x375' }; $olcek = 2
  $bayrak += '--blink-settings=primaryHoverType=1,availableHoverTypes=1,primaryPointerType=2,availablePointerTypes=2'
}
$wh = $Boyut -split 'x'; $en = [int]$wh[0]; $boy = [int]$wh[1]; $pw = [Math]::Max(560, $en + 60); $ph = $boy + 150
$png = Join-Path $cikti "ekran-$Ad.png"; $json = Join-Path $cikti "sonuc-$Ad.json"
foreach ($eski in $png, $json) { if (Test-Path $eski) { Remove-Item $eski -Force } }
$prof = Join-Path 'C:\Users\musta\AppData\Local\Temp\claude\s\223358717661\scratchpad\edge-test' ($Ad + '-' + [guid]::NewGuid().ToString('N').Substring(0, 8))
$null = New-Item -ItemType Directory -Force $prof
$url = "http://localhost:8348/model3d/cikti/oyun-test.html?ad=$Ad&en=$en&boy=$boy&senaryo=" + [uri]::EscapeDataString($Senaryo)
if ($Ek) { $url += "&$Ek" }
$arg = @('--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-first-run', '--disable-extensions', '--mute-audio',
  "--user-data-dir=`"$prof`"", '--hide-scrollbars', "--force-device-scale-factor=$olcek", "--window-size=$pw,$ph", "--virtual-time-budget=$Butce", "--screenshot=`"$png`"") + $bayrak + @("`"$url`"")
$p = Start-Process $edge -ArgumentList $arg -PassThru -WindowStyle Hidden
if (-not $p.WaitForExit(120000)) { try { Stop-Process -Id $p.Id -Force } catch {}; Write-Output 'HATA: tarayıcı 120 saniyede bitmedi, durduruldu.' }
Start-Sleep -Milliseconds 300
if (Test-Path $json) { [IO.File]::ReadAllText($json) } else { Write-Output 'HATA: sonuç dosyası oluşmadı (sayfa açılamadı ya da senaryo bitmeden süre doldu; -Butce değerini büyütmeyi dene).' }
if (Test-Path $png) {
  try { # resmi oyun çerçevesinin ölçüsüne kırp
    Add-Type -AssemblyName System.Drawing
    $ham = [Drawing.Image]::FromFile($png); $kw = [Math]::Min($ham.Width, $en * $olcek); $kh = [Math]::Min($ham.Height, $boy * $olcek)
    $kirp = New-Object Drawing.Bitmap $kw, $kh; $gr = [Drawing.Graphics]::FromImage($kirp); $gr.DrawImage($ham, (New-Object Drawing.Rectangle 0, 0, $kw, $kh), (New-Object Drawing.Rectangle 0, 0, $kw, $kh), [Drawing.GraphicsUnit]::Pixel)
    $gr.Dispose(); $ham.Dispose(); $kirp.Save($png, [Drawing.Imaging.ImageFormat]::Png); $kirp.Dispose()
  } catch { Write-Output "UYARI: resim kırpılamadı: $($_.Exception.Message)" }
  Write-Output "EKRAN: $png"
} else { Write-Output 'EKRAN: yok' }
try { Remove-Item $prof -Recurse -Force -ErrorAction Stop } catch {}
