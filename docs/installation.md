# Installation and deployment

Check the [requirements](requirements.md) first. Install the agent on each PC or Mac; the server is optional.

In the examples, replace `pc`, `mac`, `server` and `tailnet` with your own names. This command prints a computer's full name. It ends with a dot: leave that dot out.

    tailscale status --json | python3 -c 'import json,sys; print(json.load(sys.stdin)["Self"]["DNSName"])'

## 1. Linux PC or Mac

    git clone https://github.com/dalejandrot/und3rdeck.git
    cd und3rdeck
    python3 agent/deck.py --check

`--check` shows what the agent detects on that computer. `no_disponibles` lists the buttons whose program is not installed.

Install the service with the names of the **other** computers:

    ./install.sh mac.tailnet.ts.net server.tailnet.ts.net

Repeat on every computer. They must list each other: that is how they appear in the top bar and accept requests from the panel. The service runs from the cloned folder, so run `./install.sh` again if you move it.

## 2. Docker server (optional)

Use it to keep the panel available when your PCs are off. It shows the server's metrics and has no buttons of its own.

    git clone https://github.com/dalejandrot/und3rdeck.git ~/und3rdeck
    cd ~/und3rdeck
    cp deploy/server/compose.yml compose.yml
    mkdir -p user

Create `user/deck.json`:

```json
{
  "owner": "your-account@example.com",
  "buttons": [],
  "peers": [
    { "name": "PC", "url": "http://pc.tailnet.ts.net:7373" },
    { "name": "MacBook", "url": "http://mac.tailnet.ts.net:7373" }
  ]
}
```

`owner` is your Tailscale account. It is required if the server has a Tailscale tag.

    docker compose up -d --build
    docker compose ps

After about 30 seconds the status should be `healthy`. Then add the server on each PC with `./install.sh server.tailnet.ts.net`; computers you added before are kept.

For the panel to come back after a server restart, Docker must start with the system:

    sudo systemctl enable docker.service

## 3. Tablet

1. Connect Tailscale with the same account.
2. Open `http://server.tailnet.ts.net:7373`, or a PC's name if you have no server. Use the name, not the IP, so you can switch computers.
3. Tap the clock for full screen and the title to choose a theme.
4. Optional: add the page to the home screen from Chrome's menu.

## Settings

The file is `~/.config/und3rdeck/deck.json` (`user/deck.json` on the server). Each key replaces the same key in `config/linux.json` or `config/macos.json`.

| Key | What it does |
|---|---|
| `name` | The computer's name in the top bar |
| `port` | Port, 7373 by default. `install.sh` adds other computers with 7373 |
| `weather` | `city`, `lat` and `lon` |
| `peers` | The other computers: `name` and `url` |
| `owner` | The allowed account. By default, the computer's own |
| `buttons` | The full list of buttons |

Example button:

```json
{ "id": "lock", "label": "Lock", "icon": "lock", "confirm": true, "cmd": ["omarchy-system-lock"] }
```

`cmd` is a list of arguments and does not go through a shell. `confirm` asks before running. Icons are the names in the `I` object in `web/app.js`. To change `buttons`, copy the whole list. Marea has 15 monitors for buttons.

Restart to apply changes:

| Computer | Command |
|---|---|
| Linux | `systemctl --user restart und3rdeck` |
| macOS | `launchctl kickstart -k gui/$(id -u)/local.und3rdeck` |
| Server | `docker compose restart` |

## Update

| Computer | Command, from the project folder |
|---|---|
| Linux and macOS | `git pull && ./install.sh` |
| Server | `git pull && cp deploy/server/compose.yml compose.yml && docker compose up -d --build` |

If you changed `compose.yml` on the server, apply your changes again after copying it. Update every computer: each one uses its own copy. If you come from MAGI Deck, `install.sh` removes the old service and keeps your settings.

## Uninstall

- **Linux and macOS:** `./install.sh --uninstall`. Your settings stay in `~/.config/und3rdeck`.
- **Server:** `docker compose down`

## Troubleshooting

| What you see | What to check |
|---|---|
| The page does not open | Tailscale is connected on the tablet and the computer, and the service is running |
| `No autorizado` (not authorized) | The tablet uses the same account, the address uses the Tailscale name, and the computers list each other |
| `Esperando a Tailscale...` in the log (waiting for Tailscale) | Tailscale is running on that computer |
| `define "owner"` in the log | The computer is tagged: add `owner` to its `deck.json` |
| A computer shows no signal in the top bar | It is on and connected to Tailscale |
| A button is dimmed | Its program is installed; check with `--check` |
| No workspaces are shown | The service started inside the Hyprland session |

Logs:

    journalctl --user -u und3rdeck -f        # Linux
    tail -f ~/Library/Logs/und3rdeck.log     # macOS
    docker compose logs -f                   # server
