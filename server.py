# Запускает сайт на этом компьютере и сохраняет изменения из админки. Снаружи недоступен.
import base64, http.server, json, os, re, shutil, sys, time
ROOT = os.path.dirname(os.path.abspath(__file__)); BK = os.path.join(ROOT, 'backup')
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8152
JSONS = ('data/group.json', 'data/schedule.json')
FILE = re.compile(r'^data/files/[a-z0-9]{1,12}/[^/\\:*?"<>|\x00-\x1f]{1,150}\.(pdf|docx?|txt|pptx?|xlsx?|png|jpe?g|zip|rar|7z|mp3|mp4)$', re.I)

def full(p):
    if p not in JSONS and (not FILE.match(p) or '..' in p): raise ValueError('Такой файл сохранять нельзя: ' + str(p)[:80])
    return os.path.join(ROOT, *p.split('/'))

def save(d):
    put = []
    for f in d.get('files') or []:
        b = f['text'].encode('utf-8') if 'text' in f else base64.b64decode(f['b64'], validate=True)
        if f['path'] in JSONS:
            j = json.loads(b)
            if not (j.get('subjects') and ('timeSlots' in j or 'files' in j)): raise ValueError('Данные неполные')
        put.append((full(f['path']), f['path'], b))
    rm = [(full(p), p) for p in d.get('del') or [] if p not in JSONS]
    b = os.path.join(BK, time.strftime('%Y-%m-%d_%H-%M-%S')); new = []
    for a, p in [(x[0], x[1]) for x in put] + rm:
        if os.path.exists(a):
            t = os.path.join(b, *p.split('/')); os.makedirs(os.path.dirname(t), exist_ok=True); shutil.copy2(a, t)
        else: new.append(p)
    os.makedirs(b, exist_ok=True); json.dump(new, open(os.path.join(b, 'new.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    for a, p, x in put:
        os.makedirs(os.path.dirname(a), exist_ok=True); open(a + '.tmp', 'wb').write(x); os.replace(a + '.tmp', a)
    for a, p in rm:
        if os.path.exists(a): os.remove(a)
    for o in sorted(os.listdir(BK))[:-15]: shutil.rmtree(os.path.join(BK, o), ignore_errors=True)

def undo():
    l = sorted(os.listdir(BK)) if os.path.isdir(BK) else []
    if not l: raise ValueError('Прошлых версий нет')
    b = os.path.join(BK, l[-1])
    for p in json.load(open(os.path.join(b, 'new.json'), encoding='utf-8')):
        if os.path.exists(full(p)): os.remove(full(p))
    if os.path.isdir(os.path.join(b, 'data')): shutil.copytree(os.path.join(b, 'data'), os.path.join(ROOT, 'data'), dirs_exist_ok=True)
    shutil.rmtree(b)

class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8'}
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def end_headers(self): self.send_header('Cache-Control', 'no-cache'); super().end_headers()
    def log_message(self, *a): pass
    def ok(self): return self.headers.get('Host') in ('127.0.0.1:%d' % PORT, 'localhost:%d' % PORT)
    def js(self, c, o):
        b = json.dumps(o, ensure_ascii=False).encode('utf-8'); self.send_response(c); self.send_header('Content-Type', 'application/json; charset=utf-8'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        if not self.ok(): return self.js(403, {'error': 'Чужой адрес'})
        if self.path.split('?')[0] == '/api/ping': return self.js(200, {'kot': 1})
        super().do_GET()
    def do_POST(self):
        o = self.headers.get('Origin')
        if not self.ok() or self.headers.get('X-Kot') != '1' or (o and o != 'http://' + self.headers['Host']): return self.js(403, {'error': 'Сохранять можно только с самого сайта'})
        try:
            n = int(self.headers.get('Content-Length') or 0)
            if n > 400_000_000: raise ValueError('Слишком большие файлы')
            d = json.loads(self.rfile.read(n) or b'{}')
            if self.path == '/api/save': save(d)
            elif self.path == '/api/undo': undo()
            else: return self.js(404, {'error': 'Нет такого действия'})
            self.js(200, {'ok': 1})
        except Exception as e: self.js(400, {'error': str(e)})

if __name__ == '__main__':
    print('Сайт: http://127.0.0.1:%d/   Чтобы выключить, закрой это окно.' % PORT)
    http.server.ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever()
