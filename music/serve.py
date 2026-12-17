"""Only expose the packaged game and approved music formats on loopback."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
root=Path(__file__).resolve().parents[1]
class Game(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path!='/audio/catalog.json': return super().do_GET()
        import json
        data=json.dumps([str(f.relative_to(root)) for ext in ('mp3','opus')
                         for f in (root/'audio'/ext).glob('*.'+ext)]).encode()
        self.send_response(200)
        self.send_header('Content-Type','application/json')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        self.wfile.write(data)
    def translate_path(self,path):
        path=path.split('?')[0]
        if path=='/':path='/DunPals.html'
        if re.fullmatch(r'/(DunPals\.html|audio/(mp3|opus)/[a-z0-9_]+\.\2|music/dunpals_theme_tester\.html)',path):
            file=(root/path[1:]).resolve()
            if root in file.parents and file.is_file(): return str(file)
        return str(root/'missing-file')
    def end_headers(self):
        self.send_header('Cache-Control','no-cache')
        super().end_headers()
if __name__=='__main__':
    ThreadingHTTPServer(('127.0.0.1',8765),Game).serve_forever()
