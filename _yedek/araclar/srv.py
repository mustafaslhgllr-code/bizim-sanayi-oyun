import sys, re, functools, pathlib
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
root = pathlib.Path(sys.argv[1]); out = root / 'model3d' / 'cikti'; out.mkdir(exist_ok=True)
class H(SimpleHTTPRequestHandler):
    def do_POST(self):
        n = self.path.rsplit('/', 1)[-1]
        if not re.fullmatch(r'[\w-]+\.(png|webp|json)', n) or self.headers.get('Origin') != 'http://localhost:8348': self.send_error(400); return
        (out / n).write_bytes(self.rfile.read(int(self.headers['Content-Length']))); self.send_response(204); self.end_headers()
    def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(self, *a): pass
ThreadingHTTPServer(('127.0.0.1', 8348), functools.partial(H, directory=str(root))).serve_forever()
