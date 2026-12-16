"""Backend Linux: /proc, hwmon, nvidia-smi, playerctl, wpctl y Hyprland."""
import glob
import json
import os
import platform
import re
import shutil
import time

from common import Rate, pct, run

SEP = "\x1f"
CLK = os.sysconf("SC_CLK_TCK")
PAGE = os.sysconf("SC_PAGE_SIZE")


def app_name(cls):
    """Nombre legible: las web apps de Chromium llegan como chrome-web.whatsapp.com__-Default."""
    m = re.match(r"^(?:chrome|chromium|brave|msedge)-(.+?)__", cls)
    if m:
        return re.sub(r"^(www|web|app)\.", "", m.group(1))
    return cls.split(".")[-1] or "?"


def _read(path, default=""):
    try:
        with open(path) as f:
            return f.read().strip()
    except OSError:
        return default


class Backend:
    os_kind = "linux"

    def __init__(self):
        self.cpu_prev = {}
        self.proc_prev = {}
        self.proc_time = 0.0
        self.net_rate = Rate()
        m = re.search(r"model name\s*:\s*(.+)", _read("/proc/cpuinfo"))
        self.cpu_model = re.sub(r" \d{1,3}-Core Processor|\(R\)|\(TM\)", "", m.group(1)) if m else platform.machine()
        osr = dict(line.split("=", 1) for line in _read("/etc/os-release").splitlines() if "=" in line)
        self.os_name = osr.get("PRETTY_NAME", "Linux").strip('"')
        self.has_hypr = bool(shutil.which("hyprctl"))
        self.caps = {"spectrum": bool(shutil.which("cava")),
                     "spaces": "workspaces" if self.has_hypr else None}

    # ---------- sistema ----------
    def _cpu(self):
        total, cores = 0.0, []
        for line in _read("/proc/stat").splitlines():
            if not line.startswith("cpu"):
                break
            f = line.split()
            v = [int(x) for x in f[1:9]]
            idle, tot = v[3] + v[4], sum(v)
            oi, ot = self.cpu_prev.get(f[0], (0, 0))
            self.cpu_prev[f[0]] = (idle, tot)
            p = round(100.0 * (1 - (idle - oi) / (tot - ot)), 1) if tot > ot else 0.0
            p = min(100.0, max(0.0, p))
            if f[0] == "cpu":
                total = p
            else:
                cores.append(p)
        return total, cores

    def _temps(self):
        cpu = coolant = None
        for d in glob.glob("/sys/class/hwmon/hwmon*"):
            name = _read(d + "/name")
            for f in glob.glob(d + "/temp*_input"):
                raw = _read(f)
                if not raw.lstrip("-").isdigit():
                    continue
                label = _read(f.replace("_input", "_label")).lower()
                val = int(raw) / 1000.0
                if name in ("k10temp", "coretemp") and (label in ("tctl", "package id 0") or cpu is None):
                    cpu = val
                elif "coolant" in label:
                    coolant = val
        return cpu, coolant

    def _gpu(self):
        out = run(["nvidia-smi", "--query-gpu=name,utilization.gpu,temperature.gpu,memory.used,memory.total,power.draw",
                   "--format=csv,noheader,nounits"])
        if out:
            f = [x.strip() for x in out.splitlines()[0].split(",")]

            def num(s):
                try:
                    return float(s)
                except ValueError:
                    return None
            return {"name": f[0].replace("NVIDIA GeForce ", ""), "pct": num(f[1]), "temp": num(f[2]),
                    "mem_used_gb": round((num(f[3]) or 0) / 1024, 1),
                    "mem_total_gb": round((num(f[4]) or 0) / 1024, 1), "watts": num(f[5])}
        for d in sorted(glob.glob("/sys/class/drm/card*/device/gpu_busy_percent")):
            return {"name": "GPU", "pct": float(_read(d, "0")), "temp": None}
        return None

    def _net(self):
        rx = tx = 0
        for line in _read("/proc/net/dev").splitlines()[2:]:
            name, data = line.split(":", 1)
            # solo interfaces físicas: evita contar dos veces docker, veth y tailscale
            if os.path.exists("/sys/class/net/%s/device" % name.strip()):
                f = data.split()
                rx += int(f[0])
                tx += int(f[8])
        return self.net_rate(rx, tx)

    def _procs(self):
        now, cur = time.monotonic(), {}
        for p in os.listdir("/proc"):
            if not p.isdigit():
                continue
            s = _read("/proc/%s/stat" % p)
            if not s:
                continue
            name, rest = s[s.find("(") + 1:s.rfind(")")], s[s.rfind(")") + 2:].split()
            cur[p] = (name, int(rest[11]) + int(rest[12]), int(rest[21]) * PAGE)
        dt, agg = now - self.proc_time, {}
        for p, (name, ticks, rss) in cur.items():
            old = self.proc_prev.get(p)
            a = agg.setdefault(name, [0.0, 0])
            a[0] += max(0, ticks - old[1]) / CLK / dt * 100 if old else 0.0
            a[1] += rss
        self.proc_prev, self.proc_time = cur, now
        top = sorted(agg.items(), key=lambda kv: -kv[1][0])[:6]
        return [{"name": n, "cpu": round(c, 1), "mem_mb": m >> 20} for n, (c, m) in top]

    def _battery(self):
        for d in glob.glob("/sys/class/power_supply/BAT*"):
            return {"pct": int(_read(d + "/capacity", "0")), "plugged": _read(d + "/status") != "Discharging"}
        return None

    def system(self):
        mem = {k: int(v) * 1024 for k, v in re.findall(r"^(\w+):\s+(\d+) kB", _read("/proc/meminfo"), re.M)}
        used = mem["MemTotal"] - mem["MemAvailable"]
        total, cores = self._cpu()
        temp, coolant = self._temps()
        rx, tx = self._net()
        du = shutil.disk_usage("/")
        return {
            "os": self.os_name, "uptime_s": int(float(_read("/proc/uptime").split()[0])),
            "cpu": {"model": self.cpu_model, "pct": total, "cores": cores, "temp": temp},
            "coolant": coolant, "gpu": self._gpu(),
            "mem": {"used_gb": round(used / 2**30, 1), "total_gb": round(mem["MemTotal"] / 2**30, 1),
                    "pct": pct(used, mem["MemTotal"])},
            "disk": {"used_gb": du.used >> 30, "total_gb": du.total >> 30, "pct": pct(du.used, du.used + du.free)},
            "net": {"rx": rx, "tx": tx}, "battery": self._battery(), "procs": self._procs(),
        }

    # ---------- audio ----------
    def volume(self):
        m = re.match(r"Volume: ([\d.]+)( \[MUTED\])?", run(["wpctl", "get-volume", "@DEFAULT_AUDIO_SINK@"]) or "")
        return {"level": float(m.group(1)), "muted": bool(m.group(2))} if m else None

    def set_volume(self, level):
        return run(["wpctl", "set-volume", "@DEFAULT_AUDIO_SINK@", "%.2f" % level]) is not None

    def toggle_mute(self):
        return run(["wpctl", "set-mute", "@DEFAULT_AUDIO_SINK@", "toggle"]) is not None

    def media(self):
        keys = ["playerInstance", "status", "title", "artist", "album", "mpris:length", "position", "mpris:artUrl"]
        out = run(["playerctl", "-a", "metadata", "--format", SEP.join("{{%s}}" % k for k in keys)]) or ""
        rows = [r.split(SEP) for r in out.split("\n") if r.count(SEP) == len(keys) - 1]
        if not rows:
            return None
        rows.sort(key=lambda r: {"Playing": 0, "Paused": 1}.get(r[1], 2))
        r = rows[0]

        def sec(s):
            return int(s) / 1e6 if s.isdigit() else None
        return {"player": r[0], "playing": r[1] == "Playing", "title": r[2], "artist": r[3], "album": r[4],
                "length": sec(r[5]), "position": sec(r[6]), "art": r[7] or None}

    def media_cmd(self, cmd):
        m = self.media()
        verb = {"toggle": "play-pause", "next": "next", "prev": "previous"}[cmd]
        return bool(m) and run(["playerctl", "-p", m["player"], verb]) is not None

    # ---------- escritorios ----------
    def _hypr(self, what):
        try:
            return json.loads(run(["hyprctl", "-j", what]) or "null")
        except ValueError:
            return None

    def spaces(self):
        if not self.has_hypr:
            return None
        ws, clients = self._hypr("workspaces"), self._hypr("clients")
        active = self._hypr("activeworkspace") or {}
        if ws is None or clients is None:
            return None
        out = []
        for w in sorted((w for w in ws if w["id"] > 0), key=lambda w: w["id"]):
            wins = sorted((c for c in clients if c["workspace"]["id"] == w["id"]), key=lambda c: (c["at"][0], c["at"][1]))
            out.append({"id": str(w["id"]), "name": w["name"], "active": w["id"] == active.get("id"),
                        "windows": [{"id": c["address"], "app": app_name(c["class"]), "title": c["title"],
                                     "focused": c["focusHistoryID"] == 0} for c in wins]})
        return out

    def _focus(self, field, value):
        # Hyprland con configuración Lua (Omarchy actual); si no, la sintaxis clásica.
        out = run(["hyprctl", "dispatch", 'hl.dsp.focus({ %s = "%s" })' % (field, value)])
        if out and out.strip() == "ok":
            return True
        out = run(["hyprctl", "dispatch", "workspace" if field == "workspace" else "focuswindow", value])
        return bool(out) and out.strip() == "ok"

    def focus_space(self, sid):
        return bool(re.fullmatch(r"[1-9]\d{0,2}", sid)) and self._focus("workspace", sid)

    def focus_window(self, wid):
        return bool(re.fullmatch(r"0x[0-9a-f]{1,16}", wid)) and self._focus("window", "address:" + wid)

    def available(self, argv):
        return bool(shutil.which(argv[0]))
