# İç görünüş resimlerini alt alta, adıyla tek sayfaya dizer: python3 bulut/ic-sayfa.py cikti.png "ad=Başlık" ...
import sys
from PIL import Image, ImageDraw, ImageFont
L = [a.split('=', 1) for a in sys.argv[2:]]; W, H, B = 1218, 562, 52
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 28); o = Image.new('RGB', (W, (H + B) * len(L)), '#12141c'); d = ImageDraw.Draw(o)
for i, (k, t) in enumerate(L):
    d.text((18, i * (H + B) + 9), t, font=f, fill='#ffc629'); o.paste(Image.open(f'model3d/cikti/ekran-ic-{k}.png').convert('RGB').resize((W, H), Image.LANCZOS), (0, i * (H + B) + B))
o.save(sys.argv[1])
