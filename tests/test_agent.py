"""python3 -m unittest discover -s tests"""
import json
import os
import sys
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "agent"))
import macos  # noqa: E402
from linux import app_name  # noqa: E402

TOP = """Processes: 500 total
CPU usage: 50.0% user, 20.0% sys, 30.0% idle
PID    COMMAND          %CPU MEM
1      launchd          0.0  20M
Processes: 501 total, 3 running
CPU usage: 7.25% user, 5.10% sys, 87.65% idle
PID    COMMAND          %CPU MEM
431    WindowServer     22.5 812M+
9120   Google Chrome He 11.0 1200K-
77*    Code Helper (Ren 3.4  2G
"""
VM = """Mach Virtual Memory Statistics: (page size of 16384 bytes)
Pages free:                               10000.
Pages wired down:                         100000.
Pages purgeable:                           5000.
"Translation faults":                  123456789.
Anonymous pages:                          205000.
Pages occupied by compressor:              50000.
"""
NET = """Name       Mtu   Network       Address            Ipkts Ierrs     Ibytes    Opkts Oerrs     Obytes  Coll
lo0        16384 <Link#1>                       9999     0    9999999     9999     0    9999999     0
en0        1500  <Link#11>   aa:bb:cc:dd:ee:ff  1000     0       5000      900     0       3000     0
en0        1500  192.168.68    192.168.68.102   1000     -       5000      900     -       3000     -
utun4      1280  <Link#20>                       100     0        700      100     0        700     0
"""


class MacParsers(unittest.TestCase):
    def test_top_uses_last_sample(self):
        total, procs = macos.parse_top(TOP)
        self.assertEqual(total, 12.3)
        self.assertEqual([(p["name"], p["cpu"], p["mem_mb"]) for p in procs],
                         [("WindowServer", 22.5, 812), ("Google Chrome He", 11.0, 1), ("Code Helper (Ren", 3.4, 2048)])

    def test_memory(self):
        self.assertEqual(macos.parse_vm_stat(VM), 350000 * 16384)

    def test_network_counts_each_interface_once(self):
        self.assertEqual(macos.parse_netstat(NET), (5000, 3000))

    def test_apps_lists_only_foreground(self):
        out = (' 6) "Control Center" ASN:0x0-0x11011:\n    bundleID="com.apple.controlcenter"\n    pid = 1 type="UIElement" flavor=3\n'
               ' 7) "Finder" ASN:0x0-0x13013:\n    bundleID="com.apple.finder"\n    pid = 2 type="Foreground" flavor=3\n'
               '18) "Adobe Lightroom" ASN:0x0-0x22022: (in front) \n    bundleID="com.adobe.lr"\n    pid = 3 type="Foreground"\n')
        self.assertEqual([(a["id"], a["app"], a["focused"]) for a in macos.parse_apps(out, "ASN:0x0-0x22022:\n")],
                         [("com.adobe.lr", "Adobe Lightroom", True), ("com.apple.finder", "Finder", False)])

    def test_battery(self):
        out = "Now drawing from 'AC Power'\n -InternalBattery-0 (id=1)\t83%; charging; 0:40 remaining present: true\n"
        self.assertEqual(macos.parse_batt(out), {"pct": 83, "plugged": True})
        self.assertIsNone(macos.parse_batt("Now drawing from 'AC Power'\n"))


class Misc(unittest.TestCase):
    def test_app_names(self):
        self.assertEqual(app_name("chrome-web.whatsapp.com__-Default"), "whatsapp.com")
        self.assertEqual(app_name("com.microsoft.VSCode"), "VSCode")

    def test_configs(self):
        for name in ("linux", "macos"):
            with open(os.path.join(ROOT, "config", name + ".json"), encoding="utf-8") as f:
                buttons = json.load(f)["buttons"]
            self.assertEqual(len(buttons), 15)
            self.assertEqual(len({b["id"] for b in buttons}), 15)


if __name__ == "__main__":
    unittest.main()
