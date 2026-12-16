"""Backends con los programas del sistema simulados."""
import json
import os
import sys
import unittest
from unittest import mock

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "agent"))
import common  # noqa: E402
import linux  # noqa: E402
import macos  # noqa: E402


class FakeRun:
    """Responde según el inicio del comando y recuerda lo que se ejecutó."""

    def __init__(self, answers):
        self.answers, self.calls = answers, []

    def __call__(self, argv, timeout=3.0):
        self.calls.append(argv)
        line = " ".join(argv)
        return next((v for k, v in self.answers.items() if line.startswith(k)), None)


class Case(unittest.TestCase):
    module = None

    def backend(self, answers):
        self.run_ = FakeRun(answers)
        p = mock.patch.object(self.module, "run", self.run_)
        p.start()
        self.addCleanup(p.stop)
        return self.module.Backend()


class Common(unittest.TestCase):
    def test_run(self):
        self.assertEqual(common.run([sys.executable, "-c", "print('a;b')"]), "a;b\n")
        self.assertIsNone(common.run([sys.executable, "-c", "raise SystemExit(3)"]))
        self.assertIsNone(common.run(["/no/existe"]))

    def test_rate(self):
        r = common.Rate()
        self.assertEqual(r(1, 2), [0, 0])
        r.last = (r.last[0] - 2, (0, 10))
        rx, tx = r(1000, 5)
        self.assertTrue(400 < rx <= 500)
        self.assertEqual(tx, 0)
        self.assertEqual(common.pct(1, 0), 0.0)


class Linux(Case):
    module = linux

    @unittest.skipUnless(sys.platform.startswith("linux"), "lee /proc")
    def test_system(self):
        b = self.backend({"nvidia-smi": "NVIDIA GeForce RTX 1, 41, 61, 2048, 16384, [N/A]\n"})
        b.system()
        s = b.system()
        self.assertEqual((s["gpu"]["name"], s["gpu"]["mem_used_gb"], s["gpu"]["watts"]), ("RTX 1", 2.0, None))
        self.assertTrue(0 <= s["cpu"]["pct"] <= 100 and s["mem"]["total_gb"] > 0 and len(s["procs"]) <= 6)
        json.dumps(s)

    def test_volume(self):
        b = self.backend({"wpctl get-volume": "Volume: 0.40 [MUTED]\n", "wpctl set": ""})
        self.assertEqual(b.volume(), {"level": 0.4, "muted": True})
        self.assertTrue(b.set_volume(0.333) and b.toggle_mute())
        self.assertIn(["wpctl", "set-volume", "@DEFAULT_AUDIO_SINK@", "0.33"], self.run_.calls)

    def test_media_prefers_playing(self):
        row = linux.SEP.join
        b = self.backend({"playerctl -a": row(["a", "Paused", "A", "", "", "", "", ""]) + "\n" +
                          row(["b", "Playing", "T", "X", "Y", "2000000", "1000000", "file:///x.png"]) + "\n", "playerctl -p b": ""})
        m = b.media()
        self.assertEqual((m["player"], m["length"], m["position"], m["art"]), ("b", 2.0, 1.0, "file:///x.png"))
        self.assertTrue(b.media_cmd("toggle"))
        self.assertEqual(self.run_.calls[-1], ["playerctl", "-p", "b", "play-pause"])

    def test_no_media(self):
        b = self.backend({})
        self.assertIsNone(b.media())
        self.assertFalse(b.media_cmd("next"))
        self.assertIsNone(b.volume())

    def test_spaces(self):
        win = {"workspace": {"id": 1}, "at": [0, 0], "address": "0xa", "class": "kitty", "title": "t", "focusHistoryID": 0}
        b = self.backend({"hyprctl -j workspaces": '[{"id":1,"name":"1"},{"id":-9,"name":"special"}]',
                          "hyprctl -j clients": json.dumps([win]), "hyprctl -j activeworkspace": '{"id":1}'})
        b.has_hypr = True
        self.assertEqual(b.spaces(), [{"id": "1", "name": "1", "active": True, "windows": [
            {"id": "0xa", "app": "kitty", "title": "t", "focused": True}]}])
        b.has_hypr = False
        self.assertIsNone(b.spaces())

    def test_focus_rejects_injection(self):
        b = self.backend({"hyprctl dispatch workspace": "ok", "hyprctl dispatch focuswindow": "ok"})
        for bad in ('1" })', "0", "1\n", "-1", "1;ls"):
            self.assertFalse(b.focus_space(bad), bad)
        for bad in ('0x1" })', "0x1\n", "kitty", "0x", "0x" + "a" * 40):
            self.assertFalse(b.focus_window(bad), bad)
        self.assertEqual(self.run_.calls, [])
        self.assertTrue(b.focus_space("3") and b.focus_window("0xabc"))

    def test_available(self):
        b = self.backend({})
        self.assertTrue(b.available(["sh"]))
        self.assertFalse(b.available(["no-existe-este-programa"]))


class Mac(Case):
    module = macos
    APPS = ' 1) "Music" ASN:0x0-0x1:\n    bundleID="com.apple.Music"\n    type="Foreground"\n'

    def test_system(self):
        b = self.backend({"sysctl -n machdep": "Apple M4\n", "sysctl -n hw.memsize": "17179869184", "sysctl -n kern": "{ sec = 1000, usec = 0 }",
                          "ioreg": '"Device Utilization %"=12', "pmset": "'AC Power' 80%; charging"})
        s = b.system()
        self.assertEqual((s["cpu"]["model"], s["gpu"]["pct"], s["mem"]["total_gb"], s["battery"]["pct"]), ("Apple M4", 12.0, 16.0, 80))

    def test_volume(self):
        b = self.backend({"osascript -e set v to": "35,false\n", "osascript": ""})
        self.assertEqual(b.volume(), {"level": 0.35, "muted": False})
        self.assertTrue(b.set_volume(0.5) and b.toggle_mute())

    def test_media(self):
        track = macos.SEP.join(["playing", "T", "A", "D", "210,5", "3.0", ""])
        b = self.backend({"lsappinfo list": self.APPS, "osascript -e if application \"Music\"": track + "\n", "osascript": ""})
        m = b.media()
        self.assertEqual((m["player"], m["playing"], m["length"], m["art"]), ("Music", True, 210.5, None))
        self.assertTrue(b.media_cmd("prev"))
        self.assertIn("previous track", self.run_.calls[-1][2])

    def test_focus_rejects_injection(self):
        b = self.backend({"lsappinfo list": self.APPS, "open -b": ""})
        for bad in ("-a Terminal", "../x", "com.x\n", "", "a b", "a" * 300):
            self.assertFalse(b.focus_window(bad), bad)
        self.assertEqual([c for c in self.run_.calls if c[0] == "open"], [])
        self.assertTrue(b.focus_window("com.apple.Music"))
        self.assertFalse(b.focus_space("1"))
        self.assertEqual(b.spaces()[0]["windows"][0]["app"], "Music")

    def test_available(self):
        b = self.backend({})
        self.assertFalse(b.available(["open", "-a", "No Existe Esta App"]))
        self.assertTrue(b.available(["sh"]))


if __name__ == "__main__":
    unittest.main()
