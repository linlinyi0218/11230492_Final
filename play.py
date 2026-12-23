"""Run python3 play.py to open the portfolio with local preview streaming."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.request import urlopen
import re
import webbrowser, sys

root = Path(__file__).resolve().parent
songs = dict(re.findall(r'"([a-zA-Z0-9]{22})", "(https://p\.scdn\.co/mp3-preview/[a-f0-9]+)"', (root/'script.js').read_text(encoding='utf8')))

class Player(BaseHTTPRequestHandler):
    def do_GET(self):
        key = self.path.removeprefix('/preview/')
        if key in songs and self.path.startswith('/preview/'):
            try:
                with urlopen(songs[key], timeout=10) as stream:
                    data = stream.read()
                mime = 'audio/mpeg'
            except OSError:
                return self.send_error(502)
        elif self.path in ('/', '/script.js', '/style.css', '/images/me.png', '/images/street.png', '/images/cars.png'):
            path = root / (self.path[1:] or 'index.html')
            data = path.read_bytes()
            mime = {'.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png'}[path.suffix]
            if path.suffix == '.js':
                data = b'window.localPreview=true;\n' + data
        else:
            return self.send_error(404)
        part = re.fullmatch(r"bytes=(\d+)-(\d*)", self.headers.get("Range", ""))
        if part and mime == "audio/mpeg":
            size = len(data)
            start = int(part[1])
            end = min(size-1, int(part[2] or size-1))
            if start > end:
                return self.send_error(416)
            data = data[start:end+1]
            self.send_response(206)
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        else:
            self.send_response(200)
        if mime == "audio/mpeg":
            self.send_header("Accept-Ranges", "bytes")
        self.send_header('Content-Type', mime)
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        self.wfile.write(data)

if __name__ == '__main__':
    cloud = '--preview' in sys.argv
    server = ThreadingHTTPServer(('0.0.0.0', 3000) if cloud else ('127.0.0.1', 8765), Player)
    if not cloud:
        webbrowser.open('http://127.0.0.1:8765/')
    server.serve_forever()
