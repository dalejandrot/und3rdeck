"""Agentes: de dónde sale cada dato, cómo se suman los tokens y qué no puede salir."""
import json
import os
import sqlite3
import sys
import tempfile
import time
import unittest
from datetime import datetime, timedelta, timezone
from unittest import mock

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "agent"))
import agents  # noqa: E402
import deck  # noqa: E402

SID = "00000000-0000-4000-8000-00000000000%d"
NOW = datetime.now(timezone.utc)


def answer(mid, out, read=10, cached=90, when=NOW, model="claude-opus-5-5"):
    return json.dumps({"type": "assistant", "timestamp": when.isoformat().replace("+00:00", "Z"), "message": {
        "id": mid, "model": model, "content": "texto privado",
        "usage": {"input_tokens": read, "cache_read_input_tokens": cached, "output_tokens": out}}}, separators=(",", ":")) + "\n"


def pane(pid, **kw):
    return dict({"agent": "claude", "agent_status": "idle", "cwd": "/w/tienda", "pane_id": pid,
                 "terminal_title_stripped": "Tarea"}, **kw)


class Home(unittest.TestCase):
    """Carpeta personal falsa con sesiones, conversaciones y procesos."""

    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.home = tmp.name
        self.table, self.env, self.herdr = {}, {}, []
        self.patch(agents, "HOME", self.home)
        self.patch(agents, "OPENCODE_DB", os.path.join(self.home, "opencode.db"))
        self.patch(agents, "run", lambda argv, timeout=3.0: json.dumps({"result": {"agents": self.herdr}}))
        self.a = agents.Agents()
        self.patch(self.a.procs, "update", self.processes)
        self.patch(self.a.procs, "pane", lambda pid: self.env.get(pid))

    def patch(self, *a):
        p = mock.patch.object(*a)
        p.start()
        self.addCleanup(p.stop)

    def processes(self):
        self.a.procs.table = self.table
        self.a.procs.children = {}
        for p, r in self.table.items():
            self.a.procs.children.setdefault(r["ppid"], []).append(p)

    def proc(self, pid, name="claude", ppid=1, cpu=1.0, mb=100):
        self.table[pid] = {"ppid": ppid, "cpu": cpu, "rss": mb << 20, "name": name, "start": str(pid)}

    def write(self, path, text, mode="w"):
        path = os.path.join(self.home, path)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, mode, encoding="utf-8") as f:
            f.write(text)
        return path

    def session(self, n, pid, lines="", **kw):
        d = {"pid": pid, "procStart": str(pid), "sessionId": SID % n, "cwd": "/w/tienda", "name": "Tarea", "status": "busy",
             "updatedAt": n, "statusUpdatedAt": (time.time() - 90) * 1000}
        self.write(".claude/sessions/%d.json" % pid, json.dumps(dict(d, **kw)))
        return self.write(".claude/projects/-w-tienda/%s.jsonl" % (SID % n), lines)


class Sources(Home):
    def test_herdr_agent_with_tokens_and_process_tree(self):
        self.proc(10)
        self.proc(11, "node", ppid=10, cpu=4.0, mb=50)
        self.proc(99, "otro", cpu=80.0)
        self.env[10] = "w1:p1"
        self.herdr = [pane("w1:p1", agent_status="blocked")]
        self.session(1, 10, answer("a", 5))
        (r,) = self.a.list()
        self.assertEqual((r["id"], r["status"], r["title"], r["dir"], r["focusable"]), ("w1:p1", "blocked", "Tarea", "tienda", True))
        self.assertEqual(r["usage"], {"cpu": 5.0, "mem_mb": 150})
        self.assertEqual(r["tokens"], {"model": "Opus 5.5", "context": 105, "scope": "today", "read": 100, "wrote": 5})
        self.assertTrue(89 <= r["age_s"] <= 92)
        self.assertNotIn("privado", json.dumps(r))

    def test_matches_without_process_environment(self):
        self.proc(10)
        self.proc(20)
        self.session(1, 10, answer("a", 5), name="Otra")
        self.session(2, 20, answer("b", 7))
        self.herdr = [pane("w1:p1", agent_session={"value": SID % 1}), pane("w1:p2")]
        self.assertEqual({r["id"]: r["tokens"]["wrote"] for r in self.a.list()}, {"w1:p1": 5, "w1:p2": 7})

    def test_latest_session_wins_in_a_shared_pane(self):
        for n, pid in ((1, 10), (2, 20)):
            self.proc(pid)
            self.env[pid] = "w1:p1"
            self.session(n, pid, answer("m%d" % n, n))
        self.herdr = [pane("w1:p1")]
        (r,) = self.a.list()
        self.assertEqual((r["tokens"]["wrote"], r["usage"]["mem_mb"]), (2, 200))

    def test_claude_without_herdr(self):
        self.proc(10)
        self.session(1, 10, answer("a", 5), status="waiting")
        with mock.patch.object(agents, "run", lambda argv, timeout=3.0: None):
            (r,) = self.a.list()
        self.assertEqual((r["status"], r["focusable"], r["id"]), ("blocked", False, SID % 1))

    def test_ignores_dead_reused_and_hostile_sessions(self):
        self.session(1, 10)  # proceso muerto
        self.proc(20)
        self.session(2, 20, procStart="7")  # otro proceso con el mismo número
        self.proc(30)
        self.session(3, 30, sessionId="../../../etc/passwd")
        self.write(".claude/sessions/40.json", "{roto")
        self.herdr = [pane("--help"), {"sin": "panel"}][:1]
        self.assertEqual(self.a.list(), [])

    def test_waiting_agents_come_first(self):
        self.herdr = [pane("w1:p%d" % i, agent="codex", agent_status=s) for i, s in enumerate(("idle", "working", "raro", "blocked", "done"))]
        self.assertEqual([r["status"] for r in self.a.list()], ["blocked", "done", "working", "idle", "idle"])

    def test_opencode(self):
        self.herdr = [pane("w1:p1", agent="opencode", terminal_title_stripped="OC | Hola")]
        self.proc(10, "opencode")
        self.env[10] = "w1:p1"
        self.assertIsNone(self.a.list()[0]["tokens"])  # sin base de datos
        db = sqlite3.connect(agents.OPENCODE_DB)
        self.addCleanup(db.close)
        self.assertIsNone(self.a.list()[0]["tokens"])  # sin la tabla esperada
        db.execute("CREATE TABLE session_v2 (title, directory, model, tokens_input, tokens_cache_read, tokens_cache_write,"
                   " tokens_output, tokens_reasoning, time_updated)")
        db.execute("INSERT INTO session_v2 VALUES ('Hola', '/w/tienda', '{\"id\": \"x/qwen\"}', 1, 2, 3, 4, 5, 6)")
        db.commit()
        (r,) = self.a.list()
        self.assertEqual((r["title"], r["tokens"]["model"], r["tokens"]["read"], r["tokens"]["wrote"], r["tokens"]["scope"]),
                         ("Hola", "qwen", 6, 9, "session"))
        self.assertEqual(r["usage"]["mem_mb"], 100)

    def test_subagents_count_and_shared_messages_count_once(self):
        self.proc(10)
        self.session(1, 10, answer("a", 5) + answer("b", 1))
        self.write(".claude/projects/-w-tienda/%s/subagents/x.jsonl" % (SID % 1), answer("a", 5) + answer("c", 10))
        self.assertEqual(self.a.list()[0]["tokens"]["wrote"], 16)

    def test_available(self):
        with mock.patch.object(agents.shutil, "which", return_value=None):
            self.assertFalse(self.a.available())
            self.session(1, 10)
            self.assertTrue(self.a.available())


class Tokens(Home):
    def test_incremental_streamed_and_old_messages(self):
        old = answer("viejo", 1000, when=NOW - timedelta(days=3))
        path = self.write("t.jsonl", old + answer("a", 1) + answer("a", 8) + answer("s", 99, model="<synthetic>") + '{"usage" "assistant" roto\n')
        t = agents.Transcript(path).update()
        self.assertEqual([m[2] for m in t.messages.values()], [1000, 8])
        half = answer("b", 4)
        self.write("t.jsonl", half[:20], "a")
        self.assertEqual(len(t.update().messages), 2)  # línea a medio escribir
        self.write("t.jsonl", half[20:], "a")
        self.assertEqual(t.update().messages["b"][2], 4)
        self.write("t.jsonl", answer("c", 3))  # archivo reemplazado por uno más corto
        self.assertEqual(list(t.update().messages), ["c"])
        os.unlink(path)
        self.assertEqual(list(t.update().messages), ["c"])

    def test_model_names(self):
        for raw, nice in (("claude-opus-5-5", "Opus 5.5"), ("claude-opus-5", "Opus 5"), ("claude-haiku-4-5-20251001", "Haiku 4.5"),
                          ("qwen/qwen4", "qwen4"), (None, "")):
            self.assertEqual(agents.model_name(raw), nice)


class Procs(unittest.TestCase):
    @unittest.skipUnless(sys.platform.startswith("linux"), "lee /proc")
    def test_linux(self):
        p = agents.Processes()
        p.update()
        p.update()
        self.assertGreater(p.usage([os.getpid()])["mem_mb"], 0)
        self.assertIsNone(p.usage([2 ** 30]))
        self.assertIsNone(p.pane(2 ** 30))

    def test_mac(self):
        with mock.patch.object(agents.sys, "platform", "darwin"):
            p = agents.Processes()
        with mock.patch.object(agents, "run", return_value="  10     1  2,5  2048 /opt/bin/claude\n   11    10  1.0  1024 node\n"):
            p.update()
        self.assertEqual(p.usage([10]), {"cpu": 3.5, "mem_mb": 3})
        self.assertEqual(p.table[10]["name"], "claude")
        with mock.patch.object(agents, "run", return_value="claude CLAVE=secreta HERDR_PANE_ID=w1:p2 X=1"):
            self.assertEqual(p.pane(10), "w1:p2")


class Focus(unittest.TestCase):
    def deck(self, rows, spaces=None):
        d = deck.Deck.__new__(deck.Deck)
        d.ai, d.b, d.spaces = mock.Mock(), mock.Mock(), mock.Mock()
        d.ai.focus.return_value = True
        d.b.spaces.return_value = spaces
        d.agents = mock.Mock() if rows is not None else None
        if d.agents:
            d.agents.get.return_value = rows
        return d

    def test_only_listed_agents(self):
        d = self.deck([{"id": "w1:p1", "focusable": True}, {"id": "suelto", "focusable": False}])
        for bad in ("w1:p9", "--help", "suelto", "None"):
            self.assertEqual(d.post("/api/agent", {"id": bad})[0], False)
        d.ai.focus.assert_not_called()
        self.assertTrue(d.post("/api/agent", {"id": "w1:p1"})[0])
        d.ai.focus.assert_called_once_with("w1:p1")
        self.assertFalse(self.deck(None).focus_agent("w1:p1"))

    def test_raises_the_herdr_window(self):
        d = self.deck([{"id": "w1:p1", "focusable": True}], [{"windows": [{"id": "0x1", "app": "zen"}, {"id": "0x2", "app": "herdr"}]}])
        d.focus_agent("w1:p1")
        d.b.focus_window.assert_called_once_with("0x2")

    def test_command(self):
        with mock.patch.object(agents, "run", return_value="") as run:
            self.assertTrue(agents.Agents.focus("w1:p1"))
        run.assert_called_once_with(["herdr", "agent", "focus", "w1:p1"])


if __name__ == "__main__":
    unittest.main()
