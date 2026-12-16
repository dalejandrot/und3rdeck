# Requisitos

## En todos los equipos

- **Tailscale** conectado, con MagicDNS activo. Los equipos y la tablet deben usar la misma cuenta.
- **Python 3.9 o superior.** No hay paquetes de `pip` que instalar.
- **Puerto 7373** libre en la IP de Tailscale. No hay que abrirlo en el router.
- **Salida a internet** hacia `api.open-meteo.com` para el clima. No necesita cuenta ni clave; recibe la latitud y la longitud configuradas.

## Linux

El agente se instala como servicio de usuario de systemd y arranca con `graphical-session.target`. Los botones incluidos usan comandos de Omarchy: en otra distribución hay que cambiarlos.

| Para | Programa | Si falta |
|---|---|---|
| Volumen | `wpctl` (WirePlumber) | El volumen no responde |
| Música | `playerctl` y un reproductor MPRIS | No aparece la canción |
| Visualizador | `cava` | Se muestra como no disponible |
| Escritorios | `hyprctl` (Hyprland) | La página no muestra escritorios |
| GPU NVIDIA | `nvidia-smi` | GPU sin datos |
| GPU AMD | Nada: lee `/sys` | Solo muestra el porcentaje de uso |

En Arch y Omarchy:

    sudo pacman -S --needed python tailscale wireplumber playerctl cava

## macOS

- Herramientas de línea de comandos de Xcode, que incluyen `/usr/bin/python3`: `xcode-select --install`
- La app de Tailscale.
- Permiso de Automatización para controlar Music o Spotify y para el botón de modo oscuro. macOS lo pide la primera vez.

No hay visualizador ni temperatura de CPU y núcleos. En Escritorios se ven las apps abiertas.

## Servidor (opcional)

- Linux con Docker y el complemento Compose.
- Tailscale instalado en el servidor, fuera de Docker.
- El usuario que despliega debe tener UID y GID 1000. Si no, cambia `user:` en `compose.yml`.

## Tablet

- App de Tailscale conectada con la misma cuenta.
- Un navegador actual. El panel se diseñó para Chrome a 1920×1200 en horizontal, la pantalla de la Galaxy Tab A 8.0 con S Pen (SM-P205).

## Probado en

| Equipo | Versiones |
|---|---|
| Escritorio Omarchy | Python 3.14.10, Hyprland 0.57.2, WirePlumber 0.5.19, playerctl 2.4.1, cava 1.0.0, Tailscale 1.104.7 |
| Servidor | Docker 29.10.1, Compose 5.8.1, imagen `python:3.14.9-alpine3.24` |
| MacBook | macOS 27, con la versión anterior al cambio de nombre |

Los temas se revisaron en Chromium a la resolución de la tablet.
