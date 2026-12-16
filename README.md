# Und3rDeck

Panel táctil con cuatro temas (Magi, Kokaku, Bebop y Marea) para controlar y vigilar equipos **Linux (Omarchy/Hyprland) y macOS** desde una
Galaxy Tab A 8.0 con S Pen (SM-P205). Páginas: botones, sistema, audio, reloj y clima, escritorios.

Cada equipo corre el mismo agente (Python 3.9+, sin dependencias). La tablet abre uno y cambia entre equipos desde la barra superior.

## Usar

    python3 agent/deck.py --check      # qué detecta en este equipo
    python3 agent/deck.py              # probar sin instalar (Ctrl+C para parar)
    ./install.sh [otro-equipo.tailnet.ts.net ...]   # servicio que arranca con la sesión
    ./install.sh --uninstall

Cada equipo debe nombrar a los demás: así aparecen en la barra y aceptan sus peticiones.

En la tablet, con Tailscale activo: `http://<equipo>:7373`. Usar el nombre, no la IP, para poder cambiar de equipo.
Tocar el reloj = pantalla completa. Tocar el título = elegir tema. Magi tiene dos paletas, NERV y EVA-01. Cada tablet recuerda el suyo, por equipo que abre.

## Configurar

`~/.config/und3rdeck/deck.json` reemplaza, clave por clave, a `config/linux.json` o `config/macos.json`.
Para cambiar los botones, copia la lista `buttons` completa. `cmd` es una lista de argumentos, sin shell. `confirm: true` pide confirmación.
Iconos: los nombres del objeto `I` en `web/app.js`. Después: `systemctl --user restart und3rdeck`
(en macOS, `launchctl kickstart -k gui/$(id -u)/local.und3rdeck`).

## Temas

| Tema | Inspiración |
|---|---|
| Magi | Evangelion |
| Kokaku | Ghost in the Shell (1995) |
| Bebop | Cowboy Bebop |
| Marea | Original: un cuarto inundado lleno de monitores |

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

## En un servidor (und3rc0rp-2)

`deploy/server/compose.yml` corre el agente en Docker, como base siempre encendida: sirve el panel y muestra las métricas del servidor.
Los botones siguen viviendo en el agente de cada PC. Va en `~/und3rdeck` del servidor, con `user/deck.json`:
`owner` (tu cuenta de Tailscale; obligatorio si el servidor está etiquetado), `peers` y `buttons: []`.
