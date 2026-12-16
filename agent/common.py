"""Utilidades compartidas por los backends. Solo librería estándar, Python 3.9+."""
import subprocess
import time


def run(argv, timeout=3.0):
    """Ejecuta argv sin shell y devuelve stdout, o None si falla."""
    try:
        p = subprocess.run(argv, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                           stdin=subprocess.DEVNULL, timeout=timeout)
    except (OSError, subprocess.TimeoutExpired):
        return None
    return p.stdout.decode("utf-8", "replace") if p.returncode == 0 else None


def pct(used, total):
    return round(100.0 * used / total, 1) if total else 0.0


class Rate:
    """Convierte contadores acumulados en tasas por segundo."""

    def __init__(self):
        self.last = None

    def __call__(self, *values):
        now = time.monotonic()
        prev, self.last = self.last, (now, values)
        if not prev or now <= prev[0]:
            return [0] * len(values)
        dt = now - prev[0]
        return [max(0, int((v - o) / dt)) for v, o in zip(values, prev[1])]
