"""Agentes de IA en marcha (Claude Code, OpenCode y los demás que vea herdr) y lo que consume cada uno.

Solo lee datos locales y solo salen de aquí nombres, estados y cantidades:
nunca el texto de las conversaciones ni el entorno de los procesos.
"""
import contextlib
import glob
import json
import os
import re
import shutil
import sqlite3
import sys
import time
from datetime import datetime

from common import run

HOME = os.path.expanduser("~")
OPENCODE_DB = os.path.join(HOME, ".local/share/opencode/opencode.db")
SESSION_ID = re.compile(r"[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}")
PANE_ID = re.compile(r"[A-Za-z0-9]{1,16}:[A-Za-z0-9]{1,16}")
STATUS = {"busy": "working", "waiting": "blocked", "idle": "idle"}  # Claude Code -> herdr
KNOWN = ("blocked", "done", "working", "idle")


def model_name(model):
    """claude-opus-5-5 -> Opus 5.5; qwen/qwen4-35b -> qwen4-35b."""
    m = re.fullmatch(r"claude-([a-z]+)-(\d+)(?:-(\d{1,2}))?(?:-\d{8})?", model or "")
    if m:
        return m.group(1).capitalize() + " " + ".".join(x for x in m.groups()[1:] if x)
    return (model or "").rsplit("/", 1)[-1]


class Transcript:
    """Suma el consumo de una conversación de Claude Code leyendo solo lo añadido desde la última vez."""

    def __init__(self, path):
        self.path = path
        self.reset()

    def reset(self):
        self.offset = 0
        self.messages = {}  # id -> (día, leídos, escritos); cada mensaje ocupa varias líneas
        self.model, self.context = None, 0

    def update(self):
        try:
            if os.path.getsize(self.path) < self.offset:
                self.reset()
            with open(self.path, "rb") as f:
                f.seek(self.offset)
                for line in f:
                    if not line.endswith(b"\n"):
                        break  # línea a medio escribir: queda para la próxima
                    self.offset += len(line)
                    if b'"usage"' in line and b'"assistant"' in line:
                        self._add(line)
        except OSError:
            pass
        return self

    def _add(self, line):
        try:
            d = json.loads(line)
            if d["type"] != "assistant" or d["message"]["model"] == "<synthetic>":
                return
            m, u = d["message"], d["message"]["usage"]
            read = sum(int(u.get(k) or 0) for k in
                       ("input_tokens", "cache_read_input_tokens", "cache_creation_input_tokens"))
            wrote = int(u.get("output_tokens") or 0)
            day = datetime.fromisoformat(d["timestamp"].replace("Z", "+00:00")).astimezone().date()
        except (ValueError, KeyError, TypeError, AttributeError):
            return
        old = self.messages.get(m["id"], (day, 0, 0))
        self.messages[m["id"]] = (old[0], max(read, old[1]), max(wrote, old[2]))
        self.model, self.context = m["model"], read + wrote


class Processes:
    """CPU y memoria de un proceso con todo lo que haya lanzado."""

    def __init__(self):
        self.mac = sys.platform == "darwin"
        self.ticks, self.time, self.table, self.children = {}, 0.0, {}, {}

    def update(self):
        self.table = self._ps() if self.mac else self._proc()
        self.children = {}
        for pid, row in self.table.items():
            self.children.setdefault(row["ppid"], []).append(pid)

    @staticmethod
    def _ps():
        table = {}
        for line in (run(["ps", "-axo", "pid=,ppid=,pcpu=,rss=,comm="]) or "").splitlines():
            f = line.split(None, 4)
            if len(f) == 5:
                table[int(f[0])] = {"ppid": int(f[1]), "cpu": float(f[2].replace(",", ".")), "rss": int(f[3]) * 1024,
                                    "name": os.path.basename(f[4]), "start": None}
        return table

    def _proc(self):
        table, ticks, now = {}, {}, time.monotonic()
        clk, page, dt = os.sysconf("SC_CLK_TCK"), os.sysconf("SC_PAGE_SIZE"), now - self.time
        for pid in filter(str.isdigit, os.listdir("/proc")):
            try:
                with open("/proc/%s/stat" % pid) as f:
                    s = f.read()
            except OSError:
                continue
            f, pid = s[s.rfind(")") + 2:].split(), int(pid)
            ticks[pid] = int(f[11]) + int(f[12])
            cpu = max(0, ticks[pid] - self.ticks[pid]) / clk / dt * 100 if pid in self.ticks else 0.0
            table[pid] = {"ppid": int(f[1]), "cpu": cpu, "rss": int(f[21]) * page,
                          "name": s[s.find("(") + 1:s.rfind(")")], "start": f[19]}
        self.ticks, self.time = ticks, now
        return table

    def pane(self, pid):
        """Panel de herdr en el que nació el proceso. Del entorno solo se toma ese dato."""
        if self.mac:
            m = re.search(r"\sHERDR_PANE_ID=(\S+)", run(["ps", "eww", "-o", "command=", "-p", str(pid)]) or "")
            return m.group(1) if m else None
        try:
            with open("/proc/%d/environ" % pid, "rb") as f:
                m = re.search(rb"(?:^|\0)HERDR_PANE_ID=([^\0]+)", f.read())
        except OSError:
            return None
        return m.group(1).decode("ascii", "ignore") if m else None

    def usage(self, pids):
        seen, todo = set(), [p for p in pids if p in self.table]
        while todo:
            p = todo.pop()
            if p not in seen:
                seen.add(p)
                todo += self.children.get(p, [])
        return {"cpu": round(sum(self.table[p]["cpu"] for p in seen), 1),
                "mem_mb": sum(self.table[p]["rss"] for p in seen) >> 20} if seen else None


class Agents:
    def __init__(self):
        self.procs = Processes()
        self.transcripts = {}
        self.panes = {}  # (pid, inicio) -> panel: no cambia durante la vida del proceso

    @staticmethod
    def available():
        return bool(shutil.which("herdr") or glob.glob(os.path.join(HOME, ".claude*", "sessions")))

    # ---------- fuentes ----------
    @staticmethod
    def _herdr():
        try:
            rows = json.loads(run(["herdr", "agent", "list"]) or "null")["result"]["agents"]
            return [r for r in rows if PANE_ID.fullmatch(r["pane_id"])]
        except (ValueError, KeyError, TypeError):
            return []

    def _pane(self, pid):
        key = (pid, self.procs.table[pid]["start"])
        if key not in self.panes:
            self.panes[key] = self.procs.pane(pid)
        return self.panes[key]

    def _claude(self):
        """Sesiones abiertas de Claude Code, con o sin herdr."""
        out = []
        for path in glob.glob(os.path.join(HOME, ".claude*", "sessions", "*.json")):
            try:
                with open(path, encoding="utf-8") as f:
                    d = json.load(f)
                row = self.procs.table[d["pid"]]
                # si el proceso murió sin limpiar, otro puede tener ya su número
                if not SESSION_ID.fullmatch(d["sessionId"]) or (row["start"] and d.get("procStart", row["start"]) != row["start"]):
                    continue
                out.append({"id": d["sessionId"], "pid": d["pid"], "cwd": d["cwd"], "name": d.get("name") or "",
                            "status": STATUS.get(d.get("status"), "idle"), "updated": d.get("updatedAt") or 0,
                            "since": d.get("statusUpdatedAt"), "pane": self._pane(d["pid"]),
                            "root": os.path.dirname(os.path.dirname(path))})
            except (OSError, ValueError, KeyError, TypeError):
                continue
        return sorted(out, key=lambda s: -s["updated"])

    # ---------- tokens ----------
    def _claude_tokens(self, s, live):
        base = os.path.join(glob.escape(s["root"]), "projects", "*", s["id"])
        main = glob.glob(base + ".jsonl")
        if not main:
            return None
        merged, today = {}, datetime.now().date()
        for path in main + glob.glob(base + "/subagents/**/*.jsonl", recursive=True):
            live.add(path)
            merged.update(self.transcripts.setdefault(path, Transcript(path)).update().messages)
        t, rows = self.transcripts[main[0]], [m for m in merged.values() if m[0] == today]
        return {"model": model_name(t.model), "context": t.context, "scope": "today",
                "read": sum(m[1] for m in rows), "wrote": sum(m[2] for m in rows)}

    @staticmethod
    def _opencode_tokens(title, cwd):
        """OpenCode solo guarda el acumulado de la sesión, no el del día."""
        if not os.path.exists(OPENCODE_DB):
            return None
        try:
            with contextlib.closing(sqlite3.connect("file:%s?mode=ro" % OPENCODE_DB, uri=True, timeout=1)) as db:
                r = db.execute("SELECT model, tokens_input + tokens_cache_read + tokens_cache_write,"
                               " tokens_output + tokens_reasoning FROM session_v2 WHERE title = ? AND directory = ?"
                               " ORDER BY time_updated DESC LIMIT 1", (title, cwd)).fetchone()
            return r and {"model": model_name(json.loads(r[0] or "{}").get("id")), "context": None,
                          "scope": "session", "read": r[1], "wrote": r[2]}
        except (sqlite3.Error, ValueError, AttributeError):
            return None

    # ---------- resultado ----------
    def _row(self, kind, title, cwd, status, pane, session, pids, tokens):
        since = session and session["since"]
        return {"id": pane or session["id"], "focusable": bool(pane), "kind": kind, "title": title or kind,
                "dir": os.path.basename(cwd.rstrip("/")) if cwd != HOME else "~",
                "status": status if status in KNOWN else "idle",
                "age_s": max(0, int(time.time() - since / 1000)) if since else None,
                "tokens": tokens, "usage": self.procs.usage(pids)}

    def list(self):
        self.procs.update()
        sessions, used, live, out = self._claude(), set(), set(), []
        for a in self._herdr():
            pane, kind, cwd = a["pane_id"], a.get("agent") or "agente", a.get("cwd") or ""
            title = a.get("terminal_title_stripped") or ""
            mine = [s for s in sessions if s["pane"] == pane] if kind == "claude" else []
            if kind == "claude" and not mine:  # sin acceso al entorno: por identificador o por nombre y carpeta
                sid = (a.get("agent_session") or {}).get("value")
                mine = ([s for s in sessions if s["id"] == sid]
                        or [s for s in sessions if (s["name"], s["cwd"]) == (title, cwd) and s["id"] not in used])
            used |= {s["id"] for s in mine}
            session = mine[0] if mine else None
            if session:
                tokens, pids = self._claude_tokens(session, live), [s["pid"] for s in mine]
            else:
                if kind == "opencode":
                    title = re.sub(r"^OC \| ", "", title)
                tokens = self._opencode_tokens(title, cwd) if kind == "opencode" else None
                pids = [p for p, r in self.procs.table.items() if r["name"] == kind and self._pane(p) == pane]
            out.append(self._row(kind, title, cwd, a.get("agent_status"), pane, session, pids, tokens))
        for s in sessions:
            if s["id"] not in used:
                out.append(self._row("claude", s["name"], s["cwd"], s["status"], None, s, [s["pid"]],
                                     self._claude_tokens(s, live)))
        self.transcripts = {p: t for p, t in self.transcripts.items() if p in live}
        self.panes = {k: v for k, v in self.panes.items() if k[0] in self.procs.table}
        return sorted(out, key=lambda a: KNOWN.index(a["status"]))

    @staticmethod
    def focus(pane):
        return run(["herdr", "agent", "focus", pane]) is not None
