"""Pruebas del servidor: quién entra, qué acepta y qué rechaza."""
import contextlib
import http.client
import io
import json
import os
import sys
import tempfile
import threading
import unittest
from unittest import mock

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "agent"))
import deck  # noqa: E402

PEER = "http://otro.tailnet.ts.net:7373"


class FakeBackend:
    os_kind = "linux"
    caps = {"spectrum": False, "spaces": "workspaces"}

    def __init__(self):
        self.calls = []
        self.art = None

    def system(self):
        return {"os": "Linux"}

    def media(self):
        return {"player": "x", "playing": True, "title": "t", "art": self.art}

    def volume(self):
        return {"level": 0.5, "muted": False}

    def spaces(self):
        return []

    def available(self, argv):
        return True

    def __getattr__(self, name):
        if name not in ("media_cmd", "set_volume", "toggle_mute", "focus_space", "focus_window"):
            raise AttributeError(name)
        return lambda *a: self.calls.append((name,) + a) or True


class FakeTailscale:
    ip, name = "127.0.0.1", "pc.tailnet.ts.net"
    ok = True

    def allowed(self, ip):
        return self.ok


class ServerCase(unittest.TestCase):
    def setUp(self):
        cfg = {"port": 0, "weather": {"city": "X", "lat": 1, "lon": 2}, "peers": [{"name": "otro", "url": PEER}],
               "buttons": [{"id": "ok", "label": "Ok", "cmd": ["true"]}, {"id": "mal", "label": "Mal", "cmd": ["false"]},
                           {"id": "nada", "label": "Nada", "cmd": ["/no/existe"]}]}
        self.srv = deck.Server(("127.0.0.1", 0), deck.Handler)
        self.port = cfg["port"] = self.srv.server_address[1]
        self.b, self.ts = FakeBackend(), FakeTailscale()
        self.deck = deck.Handler.deck = deck.Deck(cfg, self.b, self.ts)
        threading.Thread(target=self.srv.serve_forever, kwargs={"poll_interval": 0.01}, daemon=True).start()
        self.origin = "http://pc.tailnet.ts.net:%d" % self.port
        self.out = io.StringIO()
        ctx = contextlib.redirect_stdout(self.out)
        ctx.__enter__()
        self.addCleanup(ctx.__exit__, None, None, None)

    def tearDown(self):
        self.srv.shutdown()
        self.srv.server_close()

    def req(self, method, path, body=None, host=None, **headers):
        c = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        h = {"Host": host or "pc.tailnet.ts.net:%d" % self.port}
        h.update({k.replace("_", "-"): v for k, v in headers.items()})
        c.request(method, path, body, h)
        r = c.getresponse()
        data = r.read()
        c.close()
        return r, data

    def post(self, path, obj, **kw):
        kw.setdefault("Origin", self.origin)
        kw.setdefault("Content_Type", "application/json")
        r, data = self.req("POST", path, obj if isinstance(obj, bytes) else json.dumps(obj).encode(), **kw)
        return r.status, json.loads(data)


class Access(ServerCase):
    def test_unknown_device_is_rejected_everywhere(self):
        self.ts.ok = False
        for method, path in (("GET", "/"), ("GET", "/api/config"), ("HEAD", "/"), ("OPTIONS", "/api/press")):
            self.assertEqual(self.req(method, path)[0].status, 403, path)
        self.assertEqual(self.post("/api/press", {"id": "ok"})[0], 403)

    def test_foreign_host_is_rejected(self):  # DNS rebinding
        self.assertEqual(self.req("GET", "/", host="evil.example:%d" % self.port)[0].status, 403)

    def test_foreign_origin_is_rejected(self):  # CSRF
        self.assertEqual(self.post("/api/press", {"id": "ok"}, Origin="http://evil.example")[0], 403)
        self.assertEqual(self.post("/api/press", {"id": "ok"}, Origin="null")[0], 403)

    def test_post_needs_origin_and_json(self):
        r, _ = self.req("POST", "/api/press", b'{"id":"ok"}', Content_Type="application/json")
        self.assertEqual(r.status, 400)
        self.assertEqual(self.post("/api/press", {"id": "ok"}, Content_Type="text/plain")[0], 400)

    def test_bad_bodies(self):
        for body in (b"no json", b"[]", b"x" * 5000):
            self.assertEqual(self.post("/api/press", body)[0], 400)

    def test_peer_may_call_and_gets_cors(self):
        r, _ = self.req("GET", "/api/config", Origin=PEER)
        self.assertEqual((r.status, r.getheader("Access-Control-Allow-Origin")), (200, PEER))
        self.assertEqual(self.req("OPTIONS", "/api/press", Origin=PEER)[0].status, 204)

    def test_security_headers(self):
        r, _ = self.req("GET", "/")
        self.assertEqual(r.status, 200)
        self.assertEqual(r.getheader("X-Frame-Options"), "DENY")
        self.assertEqual(r.getheader("X-Content-Type-Options"), "nosniff")
        csp = r.getheader("Content-Security-Policy")
        self.assertIn("default-src 'self'", csp)
        self.assertIn("connect-src 'self' " + PEER, csp)
        self.assertNotIn("script-src", csp)

    def test_no_listing_and_no_traversal(self):
        for path in ("/img/", "/../agent/deck.py", "/%2e%2e/agent/deck.py", "/..%2fconfig/linux.json"):
            self.assertEqual(self.req("GET", path)[0].status, 404, path)


class Api(ServerCase):
    def test_config_never_exposes_commands(self):
        data = self.req("GET", "/api/config")[1]
        self.assertNotIn(b"cmd", data)
        self.assertNotIn(b"/no/existe", data)

    def test_press(self):
        self.assertEqual(self.post("/api/press", {"id": "ok"}), (200, {"ok": True, "error": ""}))
        self.assertFalse(self.post("/api/press", {"id": "mal"})[1]["ok"])
        self.assertFalse(self.post("/api/press", {"id": "nada"})[1]["ok"])
        self.assertEqual(self.post("/api/press", {"id": "rm -rf /"})[1]["error"], "Botón desconocido")

    def test_actions(self):
        self.post("/api/media", {"cmd": "next"})
        self.post("/api/volume", {"level": 7})
        self.post("/api/volume", {"mute": True})
        self.post("/api/space", {"id": 2})
        self.post("/api/window", {"id": "0x1"})
        self.assertEqual(self.b.calls, [("media_cmd", "next"), ("set_volume", 1.0), ("toggle_mute",),
                                        ("focus_space", "2"), ("focus_window", "0x1")])
        self.assertEqual(self.post("/api/media", {"cmd": "otro"})[0], 404)
        self.assertEqual(self.post("/api/volume", {"level": "x"})[0], 400)

    def test_state_and_unknown(self):
        d = json.loads(self.req("GET", "/api/state?parts=system,audio,spaces")[1])
        self.assertEqual((d["system"], d["volume"]["level"], d["spaces"]), ({"os": "Linux"}, 0.5, []))
        self.assertEqual(self.req("GET", "/api/otra")[0].status, 404)
        self.assertEqual(self.req("GET", "/api/spectrum")[0].status, 404)

    def test_art_only_serves_images(self):
        with tempfile.NamedTemporaryFile() as f:
            f.write(b"secreto")
            f.flush()
            self.b.art = "file://" + f.name
            self.assertEqual(self.req("GET", "/api/art")[0].status, 404)
            f.seek(0)
            f.write(b"\x89PNG....")
            f.flush()
            r, _ = self.req("GET", "/api/art")
            self.assertEqual((r.status, r.getheader("Content-Type")), (200, "image/png"))
        self.assertEqual(self.req("GET", "/api/art")[0].status, 404)  # ya no existe

    def test_art_drops_other_schemes(self):
        self.b.art = "javascript:alert(1)"
        self.assertIsNone(self.deck.state(["audio"])["media"]["art"])

    def test_weather(self):
        with mock.patch.object(deck.urllib.request, "urlopen", side_effect=OSError("sin red")):
            self.assertIsNone(self.deck.state(["weather"])["weather"])
        self.deck.weather.clear()
        body = mock.MagicMock()
        body.__enter__.return_value = io.BytesIO(b'{"current": {"a": 1}, "daily": {}}')
        with mock.patch.object(deck.urllib.request, "urlopen", return_value=body):
            self.assertEqual(self.deck.state(["weather"])["weather"]["current"], {"a": 1})


class Spectrum(ServerCase):
    def test_stream_starts_and_stops_one_process(self):
        proc = mock.Mock(stdout=[b"1;2;3;\n"])
        proc.poll.return_value = None
        self.b.caps = {"spectrum": True, "spaces": None}
        with mock.patch.object(deck.subprocess, "Popen", return_value=proc):
            sp = self.deck.spectrum
            sp.acquire()
            sp.acquire()
            sp.release()
            proc.terminate.assert_not_called()
            sp.release()
            proc.terminate.assert_called_once()


class Identity(unittest.TestCase):
    def ts(self, answers, owner=None):
        t = deck.Tailscale(owner)
        t._query = lambda what, ip="": answers.get(ip or what)
        return t

    @staticmethod
    def who(login, tags=None):
        return {"Node": {"Tags": tags} if tags else {}, "UserProfile": {"LoginName": login}}

    def test_only_same_untagged_account(self):
        t = self.ts({"1": self.who("yo"), "2": self.who("otro"), "3": self.who("yo", ["tag:x"])}, "yo")
        self.assertEqual([t.allowed(i) for i in "1234"], [True, False, False, False])

    def test_ready(self):
        t = self.ts({"status": {"Self": {"TailscaleIPs": ["fd7a::1", "100.64.0.1"], "DNSName": "PC.x.ts.net."}},
                     "100.64.0.1": self.who("yo")})
        t.wait_ready()
        self.assertEqual((t.ip, t.name, t.owner), ("100.64.0.1", "pc.x.ts.net", "yo"))

    def test_cli_fallback(self):
        t = deck.Tailscale()
        t.SOCK = "/no/existe"
        with mock.patch.object(deck, "run", return_value='{"a": 1}') as run:
            self.assertEqual(t._query("whois", "100.64.0.1"), {"a": 1})
        self.assertEqual(run.call_args[0][0][1:], ["whois", "--json", "100.64.0.1"])

    def test_health(self):
        with mock.patch.object(deck.Tailscale, "_query", return_value=None):
            self.assertFalse(deck.healthy({"port": 1}))
        me = {"Self": {"TailscaleIPs": ["127.0.0.1"]}}
        srv = deck.Server(("127.0.0.1", 0), deck.Handler)
        self.addCleanup(srv.server_close)
        with mock.patch.object(deck.Tailscale, "_query", return_value=me):
            self.assertTrue(deck.healthy({"port": srv.server_address[1]}))


class Config(unittest.TestCase):
    def load(self, obj):
        with tempfile.NamedTemporaryFile("w", suffix=".json") as f:
            json.dump(obj, f)
            f.flush()
            with mock.patch.object(deck, "USER_CONFIG", f.name):
                return deck.load_config()

    def test_user_overrides(self):
        self.assertEqual(self.load({"name": "mío"})["name"], "mío")

    def test_rejects_shell_strings_and_duplicates(self):
        for buttons in ([{"id": "a", "cmd": "rm -rf /"}], [{"id": "a", "cmd": ["x"]}, {"id": "a", "cmd": ["y"]}]):
            with self.assertRaises(SystemExit):
                self.load({"buttons": buttons})


if __name__ == "__main__":
    unittest.main()
