"""Backend macOS: top, vm_stat, ioreg, pmset y AppleScript (Music y Spotify).

macOS no da la temperatura sin sudo ni tiene API pública de Spaces: la
temperatura va vacía y, en lugar de escritorios, se listan las apps abiertas.
"""
import os
import platform
import re
import shutil
import time

from common import Rate, pct, run

SEP = "\x1f"
APP_DIRS = ["/Applications", "/System/Applications", "/System/Applications/Utilities",
            "/System/Library/CoreServices", os.path.expanduser("~/Applications")]


def parse_top(out):
    """Usa la segunda muestra de `top -l 2`; la primera es el promedio desde el arranque."""
    last = out[out.rfind("Processes:"):]
    m = re.search(r"CPU usage:\s*([\d.]+)% user,\s*([\d.]+)% sys", last)
    total = round(float(m.group(1)) + float(m.group(2)), 1) if m else 0.0
    procs = []
    for line in last.splitlines():
        f = line.split()  # PID, nombre (puede llevar espacios), %CPU, memoria
        size = re.fullmatch(r"(\d+)([BKMG])[+-]?", f[-1]) if len(f) > 3 and f[0].rstrip("*").isdigit() else None
        if size and re.fullmatch(r"\d+(\.\d+)?", f[-2]):
            mb = int(size.group(1)) * {"B": 0, "K": 1 / 1024, "M": 1, "G": 1024}[size.group(2)]
            procs.append({"name": " ".join(f[1:-2]), "cpu": float(f[-2]), "mem_mb": int(mb)})
    return total, procs[:6]


def parse_vm_stat(out):
    size = int(re.search(r"page size of (\d+)", out).group(1))
    rows = (line.rstrip(".").rpartition(":") for line in out.splitlines())
    v = {k.strip('"'): int(n) for k, _, n in rows if n.strip().isdigit()}
    # igual que "Memoria usada" en Monitor de Actividad: app + fija + comprimida
    app = v.get("Anonymous pages", 0) - v.get("Pages purgeable", 0)
    return (app + v.get("Pages wired down", 0) + v.get("Pages occupied by compressor", 0)) * size


def parse_netstat(out):
    rx = tx = 0
    for line in out.splitlines():
        f = line.split()
        if len(f) >= 11 and f[0].startswith("en") and f[2].startswith("<Link"):
            rx += int(f[6])
            tx += int(f[9])
    return rx, tx


def parse_apps(out, front):
    """Apps con icono en el Dock, según `lsappinfo list` (no necesita permiso de Automatización)."""
    apps, front = [], front.strip().rstrip(":")
    blocks = []
    for line in out.splitlines():  # cada app empieza con: 12) "Nombre" ASN:...
        num, _, head = line.strip().partition(') "')
        if num.isdigit():
            blocks.append(head)
        elif blocks:
            blocks[-1] += "\n" + line
    for block in blocks:
        name, _, rest = block.split("\n", 1)[0].partition('" ASN:')
        bundle = re.search(r'bundleID="([^"]+)"', block)
        if rest and bundle and 'type="Foreground"' in block:
            apps.append({"id": bundle.group(1), "app": name, "title": "",
                         "focused": "ASN:" + rest.split()[0].rstrip(":") == front})
    return sorted(apps, key=lambda a: a["app"].lower())


def parse_batt(out):
    m = re.search(r"\b(\d{1,3})%;", out)
    return {"pct": int(m.group(1)), "plugged": "AC Power" in out} if m else None


class Backend:
    os_kind = "macos"

    def __init__(self):
        self.net_rate = Rate()
        self.cpu_model = (run(["sysctl", "-n", "machdep.cpu.brand_string"]) or "Mac").strip()
        self.mem_total = int(run(["sysctl", "-n", "hw.memsize"]) or 0)
        m = re.search(r"sec = (\d+)", run(["sysctl", "-n", "kern.boottime"]) or "")
        self.boot = int(m.group(1)) if m else int(time.time())
        self.os_name = "macOS " + platform.mac_ver()[0]
        self.caps = {"spectrum": False, "spaces": "apps"}

    @staticmethod
    def _osa(script, *args):
        out = run(["osascript", "-e", script] + list(args), timeout=5)
        return None if out is None else out.rstrip("\n")

    def system(self):
        total, procs = parse_top(run(["top", "-l", "2", "-s", "1", "-n", "6", "-o", "cpu", "-stats",
                                      "pid,command,cpu,mem"], timeout=8) or "")
        used = parse_vm_stat(run(["vm_stat"]) or "page size of 4096")
        rx, tx = self.net_rate(*parse_netstat(run(["netstat", "-ibn"]) or ""))
        g = re.search(r'"Device Utilization %"=(\d+)', run(["ioreg", "-r", "-d", "1", "-c", "IOAccelerator"]) or "")
        du = shutil.disk_usage("/System/Volumes/Data" if os.path.exists("/System/Volumes/Data") else "/")
        return {
            "os": self.os_name, "uptime_s": int(time.time()) - self.boot,
            "cpu": {"model": self.cpu_model, "pct": total, "cores": [], "temp": None},
            "coolant": None, "gpu": {"name": "GPU", "pct": float(g.group(1)), "temp": None} if g else None,
            "mem": {"used_gb": round(used / 2**30, 1), "total_gb": round(self.mem_total / 2**30, 1),
                    "pct": pct(used, self.mem_total)},
            "disk": {"used_gb": du.used >> 30, "total_gb": du.total >> 30, "pct": pct(du.used, du.used + du.free)},
            "net": {"rx": rx, "tx": tx}, "battery": parse_batt(run(["pmset", "-g", "batt"]) or ""), "procs": procs,
        }

    def volume(self):
        out = self._osa("set v to get volume settings\nreturn (output volume of v as text) & \",\" & (output muted of v)")
        m = re.match(r"(\d+),(true|false)", out or "")
        return {"level": int(m.group(1)) / 100.0, "muted": m.group(2) == "true"} if m else None

    def set_volume(self, level):
        return self._osa("set volume output volume %d" % round(level * 100)) is not None

    def toggle_mute(self):
        return self._osa("set volume output muted (not (output muted of (get volume settings)))") is not None

    def _player(self, app):
        # `is running` no abre la app; `tell` directo sí lo haría.
        art = "artwork url of t" if app == "Spotify" else '""'
        out = self._osa('''if application "%s" is not running then return ""
tell application "%s"
  if player state is stopped then return ""
  set t to current track
  set s to character id 31
  return (player state as text) & s & (name of t) & s & (artist of t) & s & (album of t) & s & ((duration of t) as text) & s & ((player position) as text) & s & %s
end tell''' % (app, app, art))
        f = (out or "").split(SEP)
        if len(f) != 7:
            return None

        def num(s):
            try:
                return float(s.replace(",", "."))
            except ValueError:
                return None
        length = num(f[4])
        if app == "Spotify" and length:
            length /= 1000
        return {"player": app, "playing": f[0] == "playing", "title": f[1], "artist": f[2], "album": f[3],
                "length": length, "position": num(f[5]), "art": f[6] or None}

    def media(self):
        # Solo se consulta lo que está abierto: AppleScript pregunta por las apps que no encuentra
        running = {a["id"] for a in self._apps() or []}
        players = [n for n, b in (("Spotify", "com.spotify.client"), ("Music", "com.apple.Music")) if b in running]
        found = [m for m in map(self._player, players) if m]
        found.sort(key=lambda m: not m["playing"])
        return found[0] if found else None

    def media_cmd(self, cmd):
        m = self.media()
        verb = {"toggle": "playpause", "next": "next track", "prev": "previous track"}[cmd]
        return bool(m) and self._osa('tell application "%s" to %s' % (m["player"], verb)) is not None

    def _apps(self):
        out = run(["lsappinfo", "list"])
        return None if out is None else parse_apps(out, run(["lsappinfo", "front"]) or "")

    def spaces(self):
        apps = self._apps()
        return None if apps is None else [{"id": "apps", "name": "Apps", "active": True, "windows": apps}]

    def focus_space(self, sid):
        return False

    def focus_window(self, wid):
        return bool(re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_.-]{0,200}", wid)) and run(["open", "-b", wid]) is not None

    def available(self, argv):
        if argv[:2] == ["open", "-a"]:
            return any(os.path.exists("%s/%s.app" % (d, argv[2])) for d in APP_DIRS)
        return bool(shutil.which(argv[0]))
