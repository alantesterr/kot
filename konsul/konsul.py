# Консул: общая подготовка группы. Сервер на ноутбуке ведущего, друзья заходят по ссылке на сайт.
# Нужен только Python 3 и cloudflared (он даёт ссылку наружу). Оценки и файлы сервер не видит.
# Слушает только этот компьютер; наружу ходит туннель cloudflared, а он пускает лишь к адресам ниже.
import gzip, http.server, json, os, re, secrets, shutil, socket, ssl, subprocess, sys, threading, time, webbrowser

SITE = os.environ.get('KONS_SITE', 'https://alantesterr.github.io/kot/')
ORIGINS = {'https://alantesterr.github.io', 'http://localhost:8152', 'http://localhost:8153', 'http://localhost:8154'}
PORT = int(os.environ.get('KONS_PORT', 47830))
HERE = os.path.dirname(os.path.abspath(__file__))
MAXP, WAIT, VER = 40, 20, 2
LK = threading.Condition()


class Err(Exception):
    pass


def cut(s, n):
    return re.sub(r'[\x00-\x08\x0b-\x1f]', ' ', str(s or ''))[:n].strip()


class Room:
    def __init__(self):
        self.hk = secrets.token_hex(16); self.link = ''; self.tun = 'Делаю ссылку'; self.v = 1; self.t0 = time.time()
        self.p = {}; self.mode = 'lobby'; self.rec = 0; self.end = 0; self.page = {'id': '', 'h': '', 'c': '', 't': '', 'path': ''}; self.pos = {}
        self.log = []; self.clear()

    def clear(self):
        self.set = None; self.sid = ''; self.i = None; self.li = 0; self.shown = set(); self.ans = {}; self.done = set(); self.ai = {}

    def note(self, k, x, **o):
        self.log.append({'t': round(time.time() - self.t0), 'k': k, 'x': cut(x, 4000), **o}); self.log = self.log[-3000:]

    def bump(self):
        self.v += 1; LK.notify_all()

    # ----- люди
    def who(self, d):
        x = self.p.get(str(d.get('id')))
        if not x or not secrets.compare_digest(x['tok'], str(d.get('tok') or '')): raise Err('Тебя нет в комнате')
        n = time.time()
        if n - x['w'] > 10: x['w'] = n; x['c'] = 0
        x['c'] += 1; x['gone'] = 0
        if x['c'] > 150: raise Err('Слишком часто')
        if n - x['at'] > 45: x['at'] = n; self.bump()
        x['at'] = n
        return x

    def join(self, d):
        host = d.get('hk') == self.hk
        if not host and sum(1 for x in self.p.values() if time.time() - x['at'] < 60) >= MAXP: raise Err('Комната полная')
        if len(self.p) > 300: raise Err('Комната полная')
        nm = cut(d.get('name'), 24) or 'Гость'; used = {x['n'] for x in self.p.values()}; b = nm; i = 2
        while nm in used: nm = '%s %d' % (b, i); i += 1
        x = {'id': 'p%d' % (len(self.p) + 1), 'tok': secrets.token_hex(12), 'n': nm, 'at': time.time(), 'w': 0, 'c': 0, 'gone': 0, 'flag': 0, 'host': host}
        self.p[x['id']] = x; self.note('in', nm); self.bump()
        return {'id': x['id'], 'tok': x['tok']}

    # ----- вопросы
    def right(self, i, a): return sorted(a) == sorted(self.set['q'][i]['r'])

    def full(self, i, me, host):
        q = self.set['q'][i]; open_ = i in self.shown; o = {'n': i, 'id': q['id'], 'q': q['q'], 'v': q['v'], 'img': q['img'], 'mul': len(q['r']) > 1, 'mine': self.ans.get(me, {}).get(i), 'open': open_, 'ai': self.ai.get(i, '')}
        o['voted'] = [k for k, a in self.ans.items() if i in a]
        if open_: o.update(r=q['r'], why=q['why'], by={k: a[i] for k, a in self.ans.items() if i in a})
        return o

    def rows(self):
        o = []
        for i in range(len(self.set['q'])):
            a = [x[i] for x in self.ans.values() if i in x]
            if a or i in self.shown: o.append([i, sum(1 for x in a if self.right(i, x)), len(a), self.set['q'][i]['q'][:200]])
        return o

    def view(self, me, host):
        n = time.time(); N = len(self.set['q']) if self.set else 0
        o = {'v': self.v, 'ver': VER, 'mode': self.mode, 'me': me, 'rec': self.rec, 'end': self.end,
             'people': [{'id': k, 'n': x['n'], 'on': n - x['at'] < 45, 'flag': x['flag'], 'host': x['host'], 'c': len(self.ans.get(k, {})), 'done': k in self.done} for k, x in self.p.items() if n - x['at'] < 45 or self.ans.get(k)]}
        if self.mode == 'show': o['show'] = {'id': self.page['id'], 't': self.page['t'], 'path': self.page['path'], 'pos': self.pos}
        if self.set and self.mode in ('ask', 'solo', 'sum'):
            o['set'] = {'id': self.sid, 'name': self.set['name'], 'k': self.set['k'], 'N': N, 'card': self.set['card']}
            if self.mode == 'solo': o['ans'] = self.ans.get(me, {})
            if self.mode in ('ask', 'sum') and self.i is not None: o['q'] = self.full(self.i, me, host)
            if self.mode == 'sum': o['rows'] = self.rows(); a = self.ans.get(me, {}); o['my'] = [sum(1 for i, x in a.items() if self.right(i, x)), len(a)]
        if host: o['link'] = self.link; o['tun'] = self.tun; o['t'] = round(n - self.t0)
        return o

    def pub(self, all_):   # вопросы без ответов; после «Собраться» вместе с ответами
        return {'id': self.sid, 'q': [{'id': q['id'], 'q': q['q'], 'v': q['v'], 'img': q['img'], 'mul': len(q['r']) > 1, **({'r': q['r'], 'why': q['why']} if all_ or i in self.shown else {})} for i, q in enumerate(self.set['q'])] if self.set else []}

    def pick(self, d, x):
        if not self.set or self.mode not in ('ask', 'solo'): raise Err('Сейчас не голосуем')
        i = d.get('i'); a = d.get('a')
        if not isinstance(i, int) or not 0 <= i < len(self.set['q']) or i in self.shown or self.mode == 'ask' and i != self.i: raise Err('Этот вопрос уже закрыт')
        n = len(self.set['q'][i]['v'])
        if not isinstance(a, list) or len(a) > n or any(not isinstance(j, int) or not 0 <= j < n for j in a): raise Err('Нет такого варианта')
        m = self.ans.setdefault(x['id'], {})
        if a: m[i] = sorted(set(a))
        else: m.pop(i, None)
        self.auto(); self.bump()

    def auto(self):   # ответили все, кто сейчас в комнате: верный ответ открывается сам
        i = self.i
        if self.mode != 'ask' or not self.set or i is None or i in self.shown: return False
        need = len(self.set['q'][i]['r']); need = need if need > 1 else 1; n = time.time(); on = [k for k, x in self.p.items() if n - x['at'] < 45]
        if not on or any(len(self.ans.get(k, {}).get(i, [])) < need for k in on): return False
        self.open_(); return True

    def open_(self):
        i = self.i; q = self.set['q'][i]; self.shown.add(i); x = [z[i] for z in self.ans.values() if i in z]; card = self.set['card']
        self.note('open', q['q'], i=i, ok=sum(1 for z in x if self.right(i, z)), all=len(x), card=card, r='' if card else '; '.join(q['v'][j] for j in q['r'])[:600], why=q['why'][:1500])

    # ----- ведущий
    def host(self, d):
        a = d.get('a')
        if a == 'page':
            self.page = {'id': secrets.token_hex(4), 'h': str(d.get('h') or '')[:2_500_000], 'c': cut(d.get('c'), 300), 't': cut(d.get('t'), 120), 'path': cut(d.get('path'), 200)}
            if self.page['t'] and (not self.log or self.log[-1].get('x') != self.page['t']): self.note('show', self.page['t'])
        elif a == 'pos': self.pos = {k: d.get(k) for k in ('s', 'm') if isinstance(d.get(k), list) and len(d[k]) < 5}
        elif a == 'mode':
            m = d.get('m')
            if m not in ('lobby', 'show', 'ask', 'solo', 'sum'): raise Err('Нет такого режима')
            if m in ('ask', 'solo', 'sum') and not self.set: raise Err('Сначала выбери тест')
            if m == 'sum':
                self.shown |= {i for x in self.ans.values() for i in x}; self.i = None; r = self.rows(); self.note('sum', self.set['name'], card=self.set['card'], ok=sum(x[1] for x in r), all=sum(x[2] for x in r))
            if m == 'ask' and self.i is None: self.i = self.li   # вернулись к вопросам после лекции или итогов
            self.mode = m
        elif a == 'set':
            s = d.get('set') or {}; q = []
            for x in (s.get('q') or [])[:500]:
                v = [str(y)[:200_000] for y in x.get('v') or []][:12]; r = [j for j in x.get('r') or [] if isinstance(j, int) and 0 <= j < len(v)]
                if len(v) > 1 and r: q.append({'id': str(x.get('id') or '')[:40], 'q': str(x.get('q'))[:400_000], 'v': v, 'r': r, 'why': str(x.get('why') or '')[:6000], 'img': str(x.get('img') or '')[:400_000]})
            if not q: raise Err('В этом тесте нет вопросов с вариантами')
            self.clear(); self.set = {'name': cut(s.get('name'), 120), 'k': cut(s.get('k'), 20), 'card': 1 if s.get('card') else 0, 'q': q}; self.sid = secrets.token_hex(4); self.mode = 'solo' if d.get('m') == 'solo' else 'ask'; self.i = 0 if self.mode == 'ask' else None
            self.note(self.mode, self.set['name']); self.mode == 'ask' and self.note('q', q[0]['q'], i=0)
        elif a == 'go':
            i = d.get('i')
            if i is not None and (not self.set or not isinstance(i, int) or not 0 <= i < len(self.set['q'])): raise Err('Нет такого вопроса')
            self.i = i
            if i is not None: self.li = i; self.note('q', self.set['q'][i]['q'], i=i)
        elif a == 'open':
            if self.i is None: raise Err('Нет вопроса')
            if self.i not in self.shown: self.open_()
        elif a == 'ai':
            if self.i is not None: self.ai[self.i] = str(d.get('t') or '')[:8000]
            self.note('ai', d.get('t'))
        elif a == 'say': self.note('say', d.get('t'))
        elif a == 'flags':
            for x in self.p.values(): x['flag'] = 0
        elif a == 'kick': self.p.pop(str(d.get('p')), None); self.ans.pop(str(d.get('p')), None)
        elif a == 'rec': self.rec = 1 if d.get('on') else 0; self.note('rec', 'Запись началась' if self.rec else 'Запись закончилась', on=self.rec)
        elif a == 'log': return {'log': self.log, 'people': [x['n'] for x in self.p.values()], 'at': self.t0}
        elif a == 'end': self.end = 1; self.note('end', 'Конец')
        else: raise Err('Не понял')
        self.bump(); return {'ok': 1}


R = Room()


def watch():   # кто-то ушёл, не ответив: остальных он не держит
    while True:
        time.sleep(2)
        with LK:
            if R.auto(): R.bump()


def save():
    last = 0
    while True:
        time.sleep(15)
        with LK: n = len(R.log); d = {'log': R.log, 'people': [x['n'] for x in R.p.values()], 'at': R.t0}
        if n == last: continue
        last = n; f = os.path.join(HERE, 'Журналы'); os.makedirs(f, exist_ok=True)
        with open(os.path.join(f, time.strftime('консул-%Y-%m-%d_%H-%M.json', time.localtime(R.t0))), 'w', encoding='utf-8') as h: json.dump(d, h, ensure_ascii=False, indent=1)


class H(http.server.BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(self, *a): pass

    def out(self, code, o):
        b = json.dumps(o, ensure_ascii=False).encode('utf-8'); z = len(b) > 900 and 'gzip' in (self.headers.get('Accept-Encoding') or '')
        if z: b = gzip.compress(b, 5)
        self.send_response(code); self.cors(); self.send_header('Content-Type', 'application/json; charset=utf-8'); self.send_header('Cache-Control', 'no-store')
        if z: self.send_header('Content-Encoding', 'gzip')
        self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)

    def cors(self):
        o = self.headers.get('Origin')
        if o in ORIGINS: self.send_header('Access-Control-Allow-Origin', o); self.send_header('Vary', 'Origin'); self.send_header('Access-Control-Allow-Headers', 'content-type'); self.send_header('Access-Control-Allow-Private-Network', 'true')

    def do_OPTIONS(self): self.send_response(204); self.cors(); self.send_header('Content-Length', '0'); self.end_headers()
    def do_GET(self): self.out(200, {'kons': 1}) if self.path.split('?')[0] == '/ping' else self.out(404, {'error': 'Нет'})

    def do_POST(self):
        try:
            n = int(self.headers.get('Content-Length') or 0); p = self.path.split('?')[0]; big = p == '/host'
            if n > (40_000_000 if big else 8000): self.close_connection = True; return self.out(413, {'error': 'Слишком много'})
            d = json.loads(self.rfile.read(n) or b'{}')
            if self.headers.get('Origin') not in ORIGINS or not isinstance(d, dict): return self.out(403, {'error': 'Чужой сайт'})
            with LK:
                if p == '/host' and not secrets.compare_digest(str(d.get('hk') or ''), R.hk): raise Err('Это не ведущий')
                x = R.who(d) if p not in ('/join', '/host') else {}; host = x.get('host')
                if p == '/join': o = R.join(d)
                elif p == '/host': o = R.host(d)
                elif p == '/poll':
                    t = time.time() + WAIT
                    while R.v == d.get('v') and time.time() < t: LK.wait(max(.05, t - time.time()))
                    x['at'] = x['at'] if x['gone'] else time.time(); o = R.view(x['id'], host)
                elif p == '/page': o = {'id': R.page['id'], 'h': R.page['h'], 'c': R.page['c']}
                elif p == '/set': o = R.pub(R.mode == 'sum')
                elif p == '/pick': R.pick(d, x); o = {'ok': 1}
                elif p == '/flag': x['flag'] = 1 if d.get('on') else 0; R.bump(); o = {'ok': 1}
                elif p == '/done': (R.done.add if d.get('on') else R.done.discard)(x['id']); R.bump(); o = {'ok': 1}
                elif p == '/name': x['n'] = cut(d.get('name'), 24) or x['n']; R.bump(); o = {'ok': 1}
                elif p == '/bye': x['at'] = 0; x['gone'] = 1; x['flag'] = 0; R.bump(); o = {'ok': 1}
                else: raise Err('Нет такого')
            self.out(200, o)
        except Err as e: self.out(400, {'error': str(e)})
        except (ConnectionError, TimeoutError): pass
        except (ValueError, TypeError, AttributeError, KeyError): self.out(400, {'error': 'Не понял запрос'})


class Srv(http.server.ThreadingHTTPServer):
    daemon_threads = True
    def handle_error(self, *a): pass   # кто-то закрыл вкладку


def tunnel():
    exe = shutil.which('cloudflared') or next((p for p in (r'C:\Program Files (x86)\cloudflared\cloudflared.exe', r'C:\Program Files\cloudflared\cloudflared.exe') if os.path.exists(p)), None)
    if not exe:
        with LK: R.tun = 'нет cloudflared'; R.bump()
        print('\n  Нет программы cloudflared, без неё друзья не зайдут.\n  Один раз выполни в PowerShell:\n      winget install --id Cloudflare.cloudflared\n  и запусти Консул ещё раз.\n'); return
    while True:
        P = subprocess.Popen([exe, 'tunnel', '--no-autoupdate', '--url', 'http://127.0.0.1:%d' % PORT], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding='utf-8', errors='replace', creationflags=getattr(subprocess, 'CREATE_NO_WINDOW', 0)); tunnel.p = P
        code = ''
        for s in P.stdout:   # адрес сами не проверяем: свежий адрес домашний интернет узнаёт не сразу и запоминает отказ
            m = re.search(r'https://([a-z0-9-]+)\.trycloudflare\.com', s)
            if m and m[1] != 'api': code = m[1]
            if code and 'Registered tunnel connection' in s: threading.Thread(target=ready, args=(code, P), daemon=True).start(); code = ''
        with LK: R.link = ''; R.tun = 'Связь оборвалась, делаю новую ссылку'; R.bump()
        time.sleep(4)


def alive(host):
    """Дошла ли ссылка. Через адрес самого Cloudflare: домашний интернет свежее имя узнаёт не сразу и запоминает отказ."""
    try:
        with socket.create_connection((socket.gethostbyname('api.trycloudflare.com'), 443), 6) as c, ssl.create_default_context().wrap_socket(c, server_hostname=host) as z:
            z.sendall(('GET /ping HTTP/1.1\r\nHost: %s\r\nUser-Agent: konsul\r\nConnection: close\r\n\r\n' % host).encode()); b = b''
            while len(b) < 4000:
                x = z.recv(2000)
                if not x: break
                b += x
            return b'"kons"' in b
    except OSError: return False


def ready(code, P):
    with LK: R.link = SITE + 'turbo.html#kons/' + code; R.tun = 'Ссылка заработает примерно через минуту'; R.bump()
    print('\n  Ссылка для друзей (заработает примерно через минуту):\n  ' + R.link + '\n'); ok = 0
    for i in range(60):   # Cloudflare разносит новый адрес по своим серверам не сразу, ждём три удачи подряд
        time.sleep(4)
        if P.poll() is not None: return
        ok = ok + 1 if alive(code + '.trycloudflare.com') else 0
        if ok > 2: print('  Ссылка работает.\n'); break
    with LK: R.tun = ''; R.bump()


if __name__ == '__main__':
    try: sys.stdout.reconfigure(encoding='utf-8')
    except Exception: pass
    try: srv = Srv(('127.0.0.1', PORT), H)
    except OSError: print('  Консул уже запущен в другом окне.'); time.sleep(6); sys.exit(1)
    threading.Thread(target=srv.serve_forever, daemon=True).start(); threading.Thread(target=save, daemon=True).start(); threading.Thread(target=watch, daemon=True).start()
    try: import ctypes; ctypes.windll.kernel32.SetThreadExecutionState(0x80000001)   # пока окно открыто, ноутбук сам не засыпает
    except Exception: pass
    me = SITE + '#konsh/' + R.hk
    print('\n  === Консул ===\n\n  Окно не закрывай, пока занимаетесь.\n  Сайт сейчас откроется сам. Не открылся? Вот твоя ссылка, она только для тебя:\n  ' + me)
    if '-t' in sys.argv: print('HK ' + R.hk, flush=True)
    else: threading.Thread(target=tunnel, daemon=True).start(); webbrowser.open(me)
    try:
        while True: time.sleep(1)
    except KeyboardInterrupt: pass
    finally:
        if getattr(tunnel, 'p', None): tunnel.p.terminate()
