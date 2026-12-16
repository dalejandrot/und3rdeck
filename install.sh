#!/usr/bin/env bash
# Instala MAGI Deck como servicio del usuario (systemd en Linux, launchd en macOS).
# Uso: ./install.sh [otro-equipo.tailnet.ts.net ...]    |    ./install.sh --uninstall
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"
CONF="$HOME/.config/magi-deck/deck.json"
UNIT="$HOME/.config/systemd/user/magi-deck.service"
LABEL="local.magi-deck"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
OS="$(uname -s)"

if [[ "${1:-}" == "--uninstall" ]]; then
  if [[ $OS == Darwin ]]; then
    launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
    rm -f "$PLIST"
  else
    systemctl --user disable --now magi-deck.service || true
    rm -f "$UNIT"
    systemctl --user daemon-reload
  fi
  echo "Servicio eliminado. La configuración sigue en $CONF"
  exit 0
fi

if [[ $OS == Darwin ]]; then PY=/usr/bin/python3; else PY="$(command -v /usr/bin/python3 || command -v python3)"; fi
"$PY" -c 'import sys; sys.exit(sys.version_info < (3, 9))' || { echo "Se necesita Python 3.9 o superior" >&2; exit 1; }

if [[ $# -gt 0 ]]; then
  "$PY" - "$CONF" "$@" <<'PY'
import json, os, sys
path, hosts = sys.argv[1], sys.argv[2:]
cfg = json.load(open(path, encoding="utf-8")) if os.path.exists(path) else {}
peers = {p["url"]: p for p in cfg.get("peers", [])}
for h in hosts:
    url = "http://%s:7373" % h
    peers.setdefault(url, {"name": h.split(".")[0], "url": url})
cfg["peers"] = list(peers.values())
os.makedirs(os.path.dirname(path), exist_ok=True)
with open(path, "w", encoding="utf-8") as f:
    json.dump(cfg, f, indent=2, ensure_ascii=False)
PY
fi

if [[ $OS == Darwin ]]; then
  mkdir -p "$(dirname "$PLIST")"
  "$PY" - "$PLIST" "$LABEL" "$PY" "$DIR" <<'PY'
import os, plistlib, sys
path, label, py, d = sys.argv[1:]
with open(path, "wb") as f:
    plistlib.dump({"Label": label, "ProgramArguments": [py, "-u", d + "/agent/deck.py"], "RunAtLoad": True,
                   "KeepAlive": True, "ThrottleInterval": 10, "AbandonProcessGroup": True,
                   "StandardOutPath": os.path.expanduser("~/Library/Logs/magi-deck.log"),
                   "StandardErrorPath": os.path.expanduser("~/Library/Logs/magi-deck.log"),
                   "EnvironmentVariables": {"PATH": "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"}}, f)
PY
  launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
  launchctl bootstrap "gui/$(id -u)" "$PLIST"
  echo "Instalado. Registro: ~/Library/Logs/magi-deck.log"
else
  mkdir -p "$(dirname "$UNIT")"
  cat > "$UNIT" <<UNITEOF
[Unit]
Description=MAGI Deck (panel para la tablet)
PartOf=graphical-session.target
After=graphical-session.target

[Service]
ExecStart="$PY" -u "$DIR/agent/deck.py"
Restart=always
RestartSec=5
# Lo que se abra desde la tablet debe sobrevivir a un reinicio del agente
KillMode=process

[Install]
WantedBy=graphical-session.target
UNITEOF
  systemctl --user daemon-reload
  systemctl --user enable magi-deck.service
  systemctl --user restart magi-deck.service
  echo "Instalado. Registro: journalctl --user -u magi-deck"
fi
