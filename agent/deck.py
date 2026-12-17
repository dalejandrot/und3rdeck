#!/usr/bin/env python3
"""Und3rDeck: agente que corre en cada equipo y sirve el panel a la tablet.

Seguridad:
- Escucha solo en la IP de Tailscale de este equipo, nunca en la LAN.
- Solo acepta dispositivos de la misma cuenta de Tailscale (`tailscale whois`).
- Valida Host y Origin, para que otra web abierta en la tablet no pulse botones.
- El cliente solo envía IDs: los comandos viven en la configuración de este equipo.
"""
import argparse
import hashlib
import http.client
import json
import os
import platform
import shutil
import signal
import socket
import subprocess
import sys
import tempfile
import threading
import time
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urlparse

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from agents import Agents  # noqa: E402
from common import run  # noqa: E402

ROOT = os.path.dirname(HERE)
WEB = os.path.join(ROOT, "web")
IS_MAC = platform.system() == "Darwin"
USER_CONFIG = os.path.expanduser("~/.config/und3rdeck/deck.json")
BARS = 32


def load_config():
    """Configuración por defecto del sistema, con las claves del usuario por encima."""
    with open(os.path.join(ROOT, "config", "macos.json" if IS_MAC else "linux.json"), encoding="utf-8") as f:
        cfg = json.load(f)
    if os.path.exists(USER_CONFIG):
        with open(USER_CONFIG, encoding="utf-8") as f:
            cfg.update(json.load(f))
    ids = [b["id"] for b in cfg["buttons"]]
    if len(ids) != len(set(ids)):
        raise SystemExit("Configuración: hay botones con el mismo id")
    for b in cfg["buttons"]:
        if not isinstance(b.get("cmd"), list) or not b["cmd"]:
            raise SystemExit("Configuración: el botón %s necesita cmd como lista" % b["id"])
    return cfg


class Tailscale:
    """Identidad del equipo y de quien se conecta."""

    SOCK = "/var/run/tailscale/tailscaled.sock"

    def __init__(self, owner=None):
        self.bin = shutil.which("tailscale") or "/Applications/Tailscale.app/Contents/MacOS/Tailscale"
        self.cache = {}
        self.ip = self.name = None
        self.owner = owner

    def _query(self, what, ip=""):
        """Socket local de tailscaled (Linux y contenedores) o, si no existe, el CLI (macOS)."""
        if not os.path.exists(self.SOCK):
            return json.loads(run([self.bin, what, "--json"] + ([ip] if ip else [])) or "null")
        c = http.client.HTTPConnection("local-tailscaled.sock", timeout=3)
        c.sock = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
        try:
            c.sock.settimeout(3)
            c.sock.connect(self.SOCK)
            c.request("GET", "/localapi/v0/" + what + ("?addr=" + ip if ip else ""))
            r = c.getresponse()
            return json.loads(r.read()) if r.status == 200 else None
        finally:
            c.close()

    def _login(self, ip):
        try:
            d = self._query("whois", ip)
            if d["Node"].get("Tags"):
                return None  # un servidor etiquetado no es un dispositivo personal
            return d["UserProfile"]["LoginName"]
        except (OSError, http.client.HTTPException, ValueError, KeyError, TypeError):
            return None

    def wait_ready(self):
        while True:
            try:
                me = self._query("status")["Self"]
                self.ip = next(a for a in me["TailscaleIPs"] if ":" not in a)
                self.name = me["DNSName"].rstrip(".").lower()
                self.owner = self.owner or self._login(self.ip)
                if self.owner:
                    return
                print("Equipo etiquetado en Tailscale: define \"owner\" en la configuración", flush=True)
            except (OSError, http.client.HTTPException, ValueError, KeyError, TypeError, StopIteration):
                print("Esperando a Tailscale...", flush=True)
            time.sleep(5)

    def allowed(self, ip):
        now = time.monotonic()
        hit = self.cache.get(ip)
        if not hit or now - hit[0] > 60:
            login = self._login(ip)
            hit = (now, bool(login) and login == self.owner)
            self.cache[ip] = hit
        return hit[1]


class Cached:
    """Calcula bajo demanda y comparte el resultado: sin tablet conectada, consumo cero."""

    def __init__(self, fn, ttl):
        self.fn, self.ttl, self.t, self.v = fn, ttl, -1e9, None
        self.lock = threading.Lock()

    def get(self):
        with self.lock:
            if time.monotonic() - self.t > self.ttl:
                self.v = self.fn()
                self.t = time.monotonic()
            return self.v

    def clear(self):
        self.t = -1e9


class Spectrum:
    """Un solo proceso cava compartido, vivo mientras alguien mire el visualizador."""

    def __init__(self):
        self.lock = threading.Lock()
        self.users, self.proc, self.frame = 0, None, ""

    def acquire(self):
        with self.lock:
            self.users += 1
            if self.proc is None or self.proc.poll() is not None:
                cfg = ("[general]\nbars=%d\nframerate=25\n[output]\nmethod=raw\nraw_target=/dev/stdout\n"
                       "data_format=ascii\nascii_max_range=100\nchannels=mono\n" % BARS)
                fd, path = tempfile.mkstemp(prefix="und3rdeck-cava-")
                with os.fdopen(fd, "w") as f:
                    f.write(cfg)
                self.proc = subprocess.Popen(["cava", "-p", path], stdout=subprocess.PIPE,
                                             stderr=subprocess.DEVNULL, stdin=subprocess.DEVNULL)
                threading.Thread(target=self._pump, args=(self.proc, path), daemon=True).start()

    def _pump(self, proc, path):
        for line in proc.stdout:
            self.frame = line.decode("ascii", "ignore").strip().rstrip(";")
        self.frame = ""
        os.unlink(path)

    def release(self):
        with self.lock:
            self.users -= 1
            if self.users == 0 and self.proc:
                self.proc.terminate()
                self.proc.wait()
                self.proc = None


class Deck:
    def __init__(self, cfg, backend, ts):
        self.cfg, self.b, self.ts = cfg, backend, ts
        self.port = cfg["port"]
        self.system = Cached(backend.system, 1.5)
        self.media = Cached(backend.media, 0.7)
        self.volume = Cached(backend.volume, 0.7)
        self.spaces = Cached(backend.spaces, 0.7)
        self.weather = Cached(self._weather, 900)
        self.ai = Agents()
        self.agents = Cached(self.ai.list, 2) if self.ai.available() else None
        self.spectrum = Spectrum()
        self.buttons = {b["id"]: b for b in cfg["buttons"]}
        self.hosts = {"%s:%d" % (h, self.port) for h in (ts.ip, ts.name, ts.name.split(".")[0])}
        # http a propósito: Tailscale ya cifra el tráfico entre equipos (WireGuard)
        self.origins = {"http://" + h for h in self.hosts}  # NOSONAR(S5332)
        peers = " ".join(sorted("http://" + urlparse(p["url"]).netloc for p in cfg.get("peers", [])))  # NOSONAR(S5332)
        self.csp = ("default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https: %s; "
                    "connect-src 'self' %s; object-src 'none'; base-uri 'none'; form-action 'none'; "
                    "frame-ancestors 'none'" % (peers, peers))
        for p in cfg.get("peers", []):
            u = urlparse(p["url"])  # vale abrir el otro equipo con nombre completo o corto
            self.origins |= {"http://%s:%d" % (h, u.port or 80) for h in (u.hostname, u.hostname.split(".")[0])}  # NOSONAR(S5332)

    def _weather(self):
        c = self.cfg["weather"]
        url = ("https://api.open-meteo.com/v1/forecast?latitude=%s&longitude=%s&timezone=auto&forecast_days=7"
               "&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m"
               "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max"
               % (float(c["lat"]), float(c["lon"])))
        try:
            with urllib.request.urlopen(url, timeout=8) as r:  # nosec B310: https fijo, solo cambian dos números
                d = json.load(r)
            return {"city": c["city"], "current": d["current"], "daily": d["daily"]}
        except (OSError, ValueError, KeyError) as e:
            print("Clima no disponible:", e, flush=True)
            return None

    def public_config(self):
        return {"name": self.cfg.get("name") or self.ts.name.split(".")[0], "os_kind": self.b.os_kind,
                "caps": dict(self.b.caps, agents=bool(self.agents)), "peers": self.cfg.get("peers", []),
                "buttons": [{"id": b["id"], "label": b["label"], "icon": b.get("icon", "app"),
                             "confirm": bool(b.get("confirm")), "available": self.b.available(b["cmd"])}
                            for b in self.cfg["buttons"]]}

    def state(self, parts):
        out = {"ts": time.time()}
        if "system" in parts:
            out["system"] = self.system.get()
        if "audio" in parts:
            m = self.media.get()
            if m:
                m = dict(m)
                art = m["art"]
                if art and art.startswith("file://"):
                    m["art"] = "/api/art?k=" + hashlib.sha256(art.encode()).hexdigest()[:16]
                elif art and not art.startswith("https://"):
                    m["art"] = None
            out["media"], out["volume"] = m, self.volume.get()
        if "spaces" in parts:
            out["spaces"] = self.spaces.get()
        if "agents" in parts:
            out["agents"] = self.agents.get() if self.agents else None
        if "weather" in parts:
            out["weather"] = self.weather.get()
        return out

    def art(self):
        """Solo la carátula que anuncia el reproductor, y solo si es de verdad una imagen."""
        m = self.media.get()
        if not m or not (m["art"] or "").startswith("file://"):
            return None
        try:
            with open(unquote(urlparse(m["art"]).path), "rb") as f:
                data = f.read(8 << 20)
        except OSError:
            return None
        for magic, mime in ((b"\x89PNG", "image/png"), (b"\xff\xd8\xff", "image/jpeg"), (b"RIFF", "image/webp")):
            if data.startswith(magic):
                return mime, data
        return None

    def press(self, bid):
        b = self.buttons.get(bid)
        if not b:
            return False, "Botón desconocido"
        try:
            p = subprocess.Popen(b["cmd"], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL,
                                 stderr=subprocess.DEVNULL, start_new_session=True, cwd=os.path.expanduser("~"))
        except OSError as e:
            return False, e.strerror or "No se pudo ejecutar"
        try:
            code = p.wait(1.0)
        except subprocess.TimeoutExpired:
            threading.Thread(target=p.wait, daemon=True).start()
            return True, ""
        return code == 0, "" if code == 0 else "Terminó con código %d" % code

    def focus_agent(self, aid):
        """Muestra el agente en herdr y, si el escritorio lo permite, trae su ventana al frente."""
        if not any(a["id"] == aid and a["focusable"] for a in (self.agents.get() if self.agents else [])):
            return False
        ok = self.ai.focus(aid)
        wins = [w for s in self.b.spaces() or [] for w in s["windows"] if w["app"].lower() == "herdr"]
        if ok and wins:
            self.b.focus_window(wins[0]["id"])
            self.spaces.clear()
        return ok

    def post(self, path, d):
        if path == "/api/press":
            return self.press(str(d.get("id")))
        if path == "/api/media" and d.get("cmd") in ("toggle", "next", "prev"):
            ok = self.b.media_cmd(d["cmd"])
            self.media.clear()
        elif path == "/api/volume":
            if d.get("mute"):
                ok = self.b.toggle_mute()
            else:
                ok = self.b.set_volume(min(1.0, max(0.0, float(d["level"]))))
            self.volume.clear()
        elif path == "/api/space":
            ok = self.b.focus_space(str(d.get("id")))
            self.spaces.clear()
        elif path == "/api/window":
            ok = self.b.focus_window(str(d.get("id")))
            self.spaces.clear()
        elif path == "/api/agent":
            ok = self.focus_agent(str(d.get("id")))
            self.agents and self.agents.clear()
        else:
            return None, "No existe"
        return ok, "" if ok else "El equipo no respondió"


class Handler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    timeout = 60
    deck = None
    extensions_map = dict(SimpleHTTPRequestHandler.extensions_map, **{".webp": "image/webp"})  # falta en Python < 3.13

    def __init__(self, *a, **kw):
        super().__init__(*a, directory=WEB, **kw)

    def log_message(self, fmt, *args):
        pass

    def end_headers(self):
        origin = self.headers.get("Origin") if self.headers else None
        if origin in self.deck.origins:
            self.send_header("Access-Control-Allow-Origin", origin)
        self.send_header("Vary", "Origin")
        self.send_header("Cache-Control", "no-store" if self.path.startswith("/api/") else "no-cache")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Content-Security-Policy", self.deck.csp)
        super().end_headers()

    def list_directory(self, path):
        self.send_error(404)

    def _send(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _guard(self):
        origin = self.headers.get("Origin")
        ok = (self.headers.get("Host", "").lower() in self.deck.hosts
              and (origin is None or origin in self.deck.origins)
              and self.deck.ts.allowed(self.client_address[0]))
        if not ok:
            self.close_connection = True
            print("Rechazado:", self.client_address[0], self.command, self.path.split("?")[0], flush=True)
            self._send(403, {"ok": False, "error": "No autorizado"})
        return ok

    def do_OPTIONS(self):
        if self._guard():
            self.send_response(204)
            self.send_header("Access-Control-Allow-Methods", "GET, POST")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.send_header("Access-Control-Max-Age", "600")
            self.send_header("Content-Length", "0")
            self.end_headers()

    def do_HEAD(self):
        if self._guard():
            super().do_HEAD()

    def do_GET(self):
        if not self._guard():
            return
        url = urlparse(self.path)
        if url.path == "/api/config":
            self._send(200, self.deck.public_config())
        elif url.path == "/api/state":
            self._send(200, self.deck.state((parse_qs(url.query).get("parts") or [""])[0].split(",")))
        elif url.path == "/api/art":
            art = self.deck.art()
            if not art:
                return self._send(404, {"ok": False})
            self.send_response(200)
            self.send_header("Content-Type", art[0])
            self.send_header("Content-Length", str(len(art[1])))
            self.end_headers()
            self.wfile.write(art[1])
        elif url.path == "/api/spectrum" and self.deck.b.caps["spectrum"]:
            self._spectrum()
        elif url.path.startswith("/api/"):
            self._send(404, {"ok": False})
        else:
            super().do_GET()

    def _spectrum(self):
        self.close_connection = True
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream")
        self.send_header("Connection", "close")
        self.end_headers()
        sp = self.deck.spectrum
        sp.acquire()
        try:
            last, sent = None, 0.0
            while True:
                now = time.monotonic()
                if sp.frame != last:
                    last, sent = sp.frame, now
                    self.wfile.write(("data: %s\n\n" % last).encode())
                elif now - sent > 5:  # latido: detecta tablets desconectadas
                    sent = now
                    self.wfile.write(b": ping\n\n")
                time.sleep(0.05)
        except OSError:
            pass
        finally:
            sp.release()

    def do_POST(self):
        if not self._guard():
            return
        try:
            n = int(self.headers.get("Content-Length", "0"))
            # Exigir Origin y JSON obliga al navegador a pasar por la comprobación CORS
            if n > 4096 or not self.headers.get("Origin") or \
                    self.headers.get("Content-Type", "").split(";")[0] != "application/json":
                raise ValueError
            d = json.loads(self.rfile.read(n))
            ok, err = self.deck.post(self.path, d)
        except (ValueError, KeyError, TypeError, AttributeError):
            self.close_connection = True
            return self._send(400, {"ok": False, "error": "Petición inválida"})
        self._send(404 if ok is None else 200, {"ok": bool(ok), "error": err})


class Server(ThreadingHTTPServer):
    daemon_threads = True


def healthy(cfg):
    """El puerto responde en la IP de Tailscale (para el HEALTHCHECK de Docker)."""
    try:
        me = Tailscale()._query("status")["Self"]
        ip = next(a for a in me["TailscaleIPs"] if ":" not in a)
        socket.create_connection((ip, cfg["port"]), 3).close()
        return True
    except (OSError, http.client.HTTPException, ValueError, KeyError, TypeError, StopIteration):
        return False


def make_backend():
    if IS_MAC:
        from macos import Backend
    else:
        from linux import Backend
    return Backend()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--check", action="store_true", help="muestra qué detecta en este equipo y termina")
    ap.add_argument("--health", action="store_true", help="termina con 0 si el agente está respondiendo")
    args = ap.parse_args()
    if args.health:
        sys.exit(0 if healthy(load_config()) else 1)
    cfg, backend = load_config(), make_backend()
    if args.check:
        backend.system()
        time.sleep(1)
        print(json.dumps({"system": backend.system(), "media": backend.media(), "volume": backend.volume(),
                          "spaces": backend.spaces(), "agents": Agents().list(), "caps": backend.caps,
                          "no_disponibles": [b["id"] for b in cfg["buttons"] if not backend.available(b["cmd"])]},
                         indent=1, ensure_ascii=False))
        return
    ts = Tailscale(cfg.get("owner"))
    ts.wait_ready()
    Handler.deck = Deck(cfg, backend, ts)
    while True:
        try:
            srv = Server((ts.ip, cfg["port"]), Handler)
            break
        except OSError as e:
            print("No se puede abrir el puerto todavía:", e, flush=True)
            time.sleep(5)
    signal.signal(signal.SIGTERM, lambda *_: sys.exit(0))
    print("Und3rDeck en http://%s:%d" % (ts.name, cfg["port"]), flush=True)  # NOSONAR(S5332)
    # http a propósito: solo escucha en la IP de Tailscale, que ya cifra (WireGuard)
    srv.serve_forever()  # NOSONAR(S5332)


if __name__ == "__main__":
    main()
