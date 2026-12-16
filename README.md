# Und3rDeck

Panel táctil para controlar y vigilar equipos **Linux (Omarchy/Hyprland) y macOS** desde una tablet, a través de Tailscale.

![Página de botones con el tema Kokaku, inspirado en Ghost in the Shell](docs/img/kokaku.webp)

- **Botones:** abre apps y ejecuta acciones en el equipo.
- **Sistema:** CPU, GPU, memoria, disco, red y procesos.
- **Audio:** música, volumen y visualizador.
- **Clima:** reloj y pronóstico de siete días.
- **Escritorios:** escritorios y ventanas de Hyprland, o apps abiertas en macOS.

Cada equipo corre el mismo agente, en Python y sin dependencias. La tablet abre uno y cambia entre equipos desde la barra superior.

## Instalar

Necesitas Tailscale en la tablet y en los equipos, y Python 3.9 o superior en cada equipo.

    git clone git@github.com:dalejandrot/und3rdeck.git
    cd und3rdeck
    python3 agent/deck.py --check
    ./install.sh otro-equipo.tailnet.ts.net

Después abre `http://<equipo>:7373` en la tablet.

- [Requisitos](docs/requisitos.md): qué necesita cada sistema y qué se pierde si falta algo.
- [Instalación y despliegue](docs/instalacion.md): PC, Mac, servidor con Docker, tablet, configuración, actualización y problemas frecuentes.

## Temas

| Tema | Inspiración |
|---|---|
| Magi | Evangelion |
| Kokaku | Ghost in the Shell (1995) |
| Bebop | Cowboy Bebop |
| Marea | Original: un cuarto inundado lleno de monitores |

| Magi | Kokaku |
|---|---|
| ![Magi, botones](docs/img/magi.webp) | ![Kokaku, audio](docs/img/kokaku-audio.webp) |
| ![Magi, escritorios](docs/img/magi-escritorios.webp) | ![Kokaku, sistema](docs/img/kokaku-sistema.webp) |
| ![Magi con la paleta EVA-01](docs/img/magi-eva01.webp) | ![Kokaku, clima](docs/img/kokaku-clima.webp) |

| Bebop | Marea |
|---|---|
| ![Bebop, botones](docs/img/bebop.webp) | ![Marea, botones](docs/img/marea.webp) |
| ![Bebop, sistema](docs/img/bebop-sistema.webp) | ![Marea, sistema](docs/img/marea-sistema.webp) |
| ![Bebop, audio](docs/img/bebop-audio.webp) | ![Marea, audio](docs/img/marea-audio.webp) |
| ![Selector de temas](docs/img/selector.webp) | ![Marea, escritorios](docs/img/marea-escritorios.webp) |

Las capturas usan datos de ejemplo. Toca el título para cambiar de tema; cada tablet recuerda el suyo. Magi tiene dos paletas, NERV y EVA-01.

### Modificar los temas

`web/style.css` es la base (Magi); `web/bebop.css`, `web/ghost.css` (Kokaku) y `web/marea.css` cambian la distribución sobre el mismo marcado. En `web/app.js`:
`THEMES` (marca, visualizador, tamaños del título) y `SYSTEM` (la página Sistema de cada tema). Probar uno sin guardarlo: `?theme=bebop`.
Los fondos de Marea se generan abriendo `tools/marea/cuarto.html#botones` (o `sistema`, `audio`, `clima`, `vacio`) en Chromium.
Fotos y licencias: `web/img/CREDITS.md`. No hay fotogramas ni personajes de las obras.

## Seguridad

- Escucha solo en la IP de Tailscale. No abre puertos en la LAN.
- Solo acepta dispositivos de la misma cuenta de Tailscale. Los servidores etiquetados quedan fuera.
- La tablet envía el ID del botón, nunca un comando.
- Quien tenga la tablet desbloqueada puede usar el panel. Si se pierde, elimínala de la consola de Tailscale.

## Diferencias en macOS

| | Linux | macOS |
|---|---|---|
| Temperatura de CPU y núcleos | Sí | No (exige sudo) |
| Música | Cualquier reproductor MPRIS | Music y Spotify |
| Visualizador | Sí (`cava`) | No |
| Escritorios | Escritorios y ventanas | Apps abiertas |

macOS pide permiso de Automatización solo para controlar Music o Spotify y para el botón de modo oscuro. Pruebas: `python3 -m unittest discover -s tests`
