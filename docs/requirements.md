# Requirements

## Every computer

- **Tailscale**, connected and with MagicDNS on. The computers and the tablet must use the same account.
- **Python 3.9 or later.** There are no `pip` packages to install.
- **Port 7373** free on the Tailscale IP. You do not need to open it on your router.
- **Internet access** to `api.open-meteo.com` for the weather. It needs no account or key, and receives the latitude and longitude in your settings.

## Linux

The agent runs as a systemd user service and starts with `graphical-session.target`. The default buttons use Omarchy commands, so change them on other distributions.

| For | Program | If it is missing |
|---|---|---|
| Volume | `wpctl` (WirePlumber) | Volume does not respond |
| Music | `playerctl` and an MPRIS player | No song is shown |
| Visualizer | `cava` | Shown as not available |
| Workspaces | `hyprctl` (Hyprland) | The page shows no workspaces |
| AI agents | `herdr`, or Claude Code on its own | Without herdr, only Claude Code sessions are listed and they cannot be opened from the tablet |
| NVIDIA GPU | `nvidia-smi` | No GPU data |
| AMD GPU | Nothing: it reads `/sys` | Only usage is shown |

On Arch and Omarchy:

    sudo pacman -S --needed python tailscale wireplumber playerctl cava

## macOS

- Xcode command line tools, which include `/usr/bin/python3`: `xcode-select --install`
- The Tailscale app.
- Automation permission to control Music or Spotify and for the dark mode button. macOS asks the first time.

There is no visualizer and no CPU temperature or per-core usage. The Workspaces page shows open apps.

## Server (optional)

- Linux with Docker and the Compose plugin.
- Tailscale installed on the server itself, outside Docker.
- The agent runs with UID and GID 1000. If your user is different, change `user:` in `compose.yml`.

## Tablet

- The Tailscale app, connected with the same account.
- A current browser. The panel was designed for Chrome at 1920×1200 in landscape, the screen of the Galaxy Tab A 8.0 with S Pen (SM-P205).

## Tested on

| Computer | Versions |
|---|---|
| Omarchy desktop | Python 3.14.10, Hyprland 0.57.2, WirePlumber 0.5.19, playerctl 2.4.1, cava 1.0.0, Tailscale 1.104.7 |
| Server | Docker 29.10.1, Compose 5.8.1 |
| MacBook | macOS 27, with the version before the app was renamed |

The themes were checked in Chromium at the tablet's resolution.
