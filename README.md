# Und3rDeck

[![Local scan](docs/security/scan.svg)](docs/security/report.md)
[![SonarQube security](docs/security/sonar-security.svg)](docs/security/report.md)
[![SonarQube reliability](docs/security/sonar-reliability.svg)](docs/security/report.md)
[![SonarQube maintainability](docs/security/sonar-maintainability.svg)](docs/security/report.md)
[![Trivy image](docs/security/trivy-image.svg)](docs/security/report.md)
[![Gitleaks](docs/security/gitleaks.svg)](docs/security/report.md)
[![Tests](docs/security/tests.svg)](docs/security/report.md)
[![Python coverage](docs/security/coverage.svg)](docs/security/report.md)

A touch panel to control and monitor **Linux (Omarchy/Hyprland) and macOS** computers from a tablet, over Tailscale.

![Overview page with the Kokaku theme, inspired by Ghost in the Shell](docs/img/kokaku-resumen.webp)

- **Overview:** the first page. A single health verdict for all your computers with the reason in plain words, AI agents and what is playing.
- **AI agents:** Claude Code, OpenCode and any other agent that [herdr](https://herdr.dev) detects, on all your computers. Shows which ones wait for you, and the context, tokens, CPU and memory each one uses. Tap an agent to open it in herdr.
- **Buttons:** open apps and run actions on the computer.
- **System:** CPU, GPU, memory, disk, network and processes.
- **Audio:** music, volume and visualizer.
- **Weather:** clock and seven-day forecast.
- **Workspaces:** Hyprland workspaces and windows, or open apps on macOS.

Every computer runs the same agent, written in Python with no dependencies. The tablet opens one of them and switches between computers from the top bar. The panel itself is in Spanish for now.

## Screenshots

The Kokaku theme, with sample data.

| | |
|---|---|
| ![AI agents page](docs/img/kokaku-agentes.webp) | ![Buttons page](docs/img/kokaku-botones.webp) |
| ![System page](docs/img/kokaku-sistema.webp) | ![Audio page](docs/img/kokaku-audio.webp) |
| ![Weather page](docs/img/kokaku-clima.webp) | ![Workspaces page](docs/img/kokaku-escritorios.webp) |

## Install

You need Tailscale on the tablet and on every computer, and Python 3.9 or later on every computer.

    git clone https://github.com/dalejandrot/und3rdeck.git
    cd und3rdeck
    python3 agent/deck.py --check
    ./install.sh other-computer.tailnet.ts.net

Then open `http://<computer>:7373` on the tablet.

- [Requirements](docs/requirements.md): what each system needs, and what you lose if something is missing.
- [Installation and deployment](docs/installation.md): PC, Mac, Docker server, tablet, settings, updates and troubleshooting.
- [Security](SECURITY.md): how access works, what is scanned and the known limits.

## Themes

| Theme | Inspired by |
|---|---|
| Magi | Evangelion |
| Kokaku | Ghost in the Shell (1995) |
| Bebop | Cowboy Bebop |
| Marea | Original: a flooded room full of monitors |

![Theme picker with the four themes](docs/img/selector.webp)

Tap the title to change the theme; each tablet remembers its own. Magi has two palettes, NERV and EVA-01.

### Editing themes

`web/style.css` is the base (Magi). `web/bebop.css`, `web/ghost.css` (Kokaku) and `web/marea.css` change the layout on top of the same markup. In `web/app.js`, `THEMES` holds the brand, visualizer size and title sizes, and `SYSTEM` draws the System page of each theme. Add `?theme=bebop` to the address to try a theme without saving it.

To regenerate the Marea backgrounds, open `tools/marea/cuarto.html#botones` (or `sistema`, `audio`, `clima`, `vacio`) in Chromium.

Photos and licenses are listed in [web/img/CREDITS.md](web/img/CREDITS.md). The project contains no frames or characters from the original works and is not affiliated with their owners.

## Differences on macOS

| | Linux | macOS |
|---|---|---|
| CPU temperature and cores | Yes | No (temperature needs sudo) |
| Music | Any MPRIS player | Music and Spotify |
| Visualizer | Yes (`cava`) | No |
| Workspaces | Workspaces and windows | Open apps |

## Tests

    python3 -m unittest discover -s tests

## License

The code is under the [MIT License](LICENSE). Photos and fonts keep their own licenses, listed in [web/img/CREDITS.md](web/img/CREDITS.md).
