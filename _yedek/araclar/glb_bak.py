import json, struct, sys, os
from collections import Counter

def oku(p):
    b = open(p, 'rb').read()
    assert b[:4] == b'glTF'
    o = 12; js = None; binb = b''
    while o < len(b):
        ln, tp = struct.unpack('<II', b[o:o + 8]); d = b[o + 8:o + 8 + ln]
        if tp == 0x4E4F534A: js = json.loads(d)
        else: binb = d
        o += 8 + ln
    return js, binb

for p in sys.argv[1:]:
    js, binb = oku(p)
    bv = js.get('bufferViews', [])
    img_bytes = 0; dims = []
    img_bvs = set()
    for im in js.get('images', []):
        if 'bufferView' in im:
            v = bv[im['bufferView']]; img_bytes += v['byteLength']; img_bvs.add(im['bufferView'])
            raw = binb[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]
            w = h = None
            if raw[:8] == b'\x89PNG\r\n\x1a\n': w, h = struct.unpack('>II', raw[16:24]); f = 'png'
            elif raw[:2] == b'\xff\xd8':
                f = 'jpg'; i = 2
                while i < len(raw):
                    if raw[i] != 0xFF: break
                    m = raw[i + 1]; L = struct.unpack('>H', raw[i + 2:i + 4])[0]
                    if m in (0xC0, 0xC1, 0xC2): h, w = struct.unpack('>HH', raw[i + 5:i + 9]); break
                    i += 2 + L
            else: f = im.get('mimeType', '?')
            dims.append((f, w, h, v['byteLength']))
    ext = js.get('extensionsUsed', [])
    tris = 0
    for m in js.get('meshes', []):
        for pr in m['primitives']:
            if 'indices' in pr: tris += js['accessors'][pr['indices']]['count'] // 3
    print(os.path.basename(p), f"{os.path.getsize(p)/1e6:.1f}MB", 'img', f"{img_bytes/1e6:.1f}MB", 'n', len(dims), 'geo', f"{(len(binb)-img_bytes)/1e6:.1f}MB", 'tris', tris, 'ext', ext)
    c = Counter((f, w, h) for f, w, h, _ in dims)
    print('   ', ', '.join(f"{k[0]} {k[1]}x{k[2]} x{n}" for k, n in c.most_common(8)))
