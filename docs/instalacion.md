# Instalación y despliegue

Antes de empezar, revisa los [requisitos](requisitos.md). Instala primero el agente en cada PC o Mac; el servidor es opcional.

En los ejemplos, cambia `pc`, `mac`, `servidor` y `tailnet` por tus nombres. Este comando muestra el nombre completo de un equipo, terminado en punto (escríbelo sin ese punto):

    tailscale status --json | python3 -c 'import json,sys; print(json.load(sys.stdin)["Self"]["DNSName"])'

## 1. PC con Linux o Mac

    git clone git@github.com:dalejandrot/und3rdeck.git
    cd und3rdeck
    python3 agent/deck.py --check

`--check` muestra qué detecta en ese equipo. En `no_disponibles` salen los botones cuyo programa no está instalado.

Instala el servicio con los nombres de los **otros** equipos:

    ./install.sh mac.tailnet.ts.net servidor.tailnet.ts.net

Repítelo en cada equipo. Deben nombrarse entre sí: así aparecen en la barra superior y aceptan las peticiones del panel. El servicio se ejecuta desde la carpeta clonada; si la mueves, vuelve a ejecutar `./install.sh`.

## 2. Servidor con Docker (opcional)

Sirve para tener el panel siempre disponible aunque los PC estén apagados. Muestra las métricas del servidor y no tiene botones propios.

    git clone git@github.com:dalejandrot/und3rdeck.git ~/und3rdeck
    cd ~/und3rdeck
    cp deploy/server/compose.yml compose.yml
    mkdir -p user

Crea `user/deck.json`:

```json
{
  "owner": "tu-cuenta@ejemplo.com",
  "buttons": [],
  "peers": [
    { "name": "PC", "url": "http://pc.tailnet.ts.net:7373" },
    { "name": "MacBook", "url": "http://mac.tailnet.ts.net:7373" }
  ]
}
```

`owner` es tu cuenta de Tailscale. Es obligatorio si el servidor tiene una etiqueta (*tag*) en Tailscale.

    docker compose up -d
    docker compose logs --tail 5

El registro debe mostrar `Und3rDeck en http://servidor…:7373`. Después agrega el servidor en cada PC con `./install.sh servidor.tailnet.ts.net`; los equipos ya guardados se conservan.

Para que vuelva después de reiniciar el servidor, Docker debe arrancar con el sistema:

    sudo systemctl enable docker.service

## 3. Tablet

1. Conecta Tailscale con la misma cuenta.
2. Abre `http://servidor.tailnet.ts.net:7373`, o el nombre de un PC si no usas servidor. Usa el nombre y no la IP, para poder cambiar de equipo.
3. Toca el reloj para usar la pantalla completa y el título para elegir el tema.
4. Opcional: en el menú de Chrome, agrega la página a la pantalla principal.

## Configurar

El archivo es `~/.config/und3rdeck/deck.json` (en el servidor, `user/deck.json`). Reemplaza, clave por clave, a `config/linux.json` o `config/macos.json`.

| Clave | Qué hace |
|---|---|
| `name` | Nombre del equipo en la barra |
| `port` | Puerto; 7373 por defecto. `install.sh` agrega los demás equipos con el 7373 |
| `weather` | `city`, `lat` y `lon` |
| `peers` | Los otros equipos: `name` y `url` |
| `owner` | Cuenta autorizada. Por defecto, la del propio equipo |
| `buttons` | La lista completa de botones |

Ejemplo de botón:

```json
{ "id": "bloquear", "label": "Bloquear", "icon": "lock", "confirm": true, "cmd": ["omarchy-system-lock"] }
```

`cmd` es una lista de argumentos y no pasa por una shell. `confirm` pide confirmación. Los iconos son los nombres del objeto `I` en `web/app.js`. Si cambias `buttons`, copia la lista entera. Marea tiene 15 monitores para botones.

Reinicia para aplicar los cambios:

| Equipo | Comando |
|---|---|
| Linux | `systemctl --user restart und3rdeck` |
| macOS | `launchctl kickstart -k gui/$(id -u)/local.und3rdeck` |
| Servidor | `docker compose restart` |

## Actualizar

| Equipo | Comando, desde la carpeta del proyecto |
|---|---|
| Linux y macOS | `git pull && ./install.sh` |
| Servidor | `git pull && cp deploy/server/compose.yml compose.yml && docker compose up -d && docker compose restart` |

Si cambiaste `compose.yml` en el servidor, repite tus cambios después de copiarlo. Actualiza todos los equipos: cada uno usa su propia copia. Si vienes de MAGI Deck, `install.sh` retira el servicio anterior y conserva la configuración.

## Desinstalar

- **Linux y macOS:** `./install.sh --uninstall`. La configuración se conserva en `~/.config/und3rdeck`.
- **Servidor:** `docker compose down`

## Problemas frecuentes

| Qué ves | Qué revisar |
|---|---|
| La página no abre | Que Tailscale esté conectado en la tablet y en el equipo, y que el servicio esté activo |
| `No autorizado` | Que la tablet use la misma cuenta, que el nombre de la dirección sea el de Tailscale y que los equipos se nombren entre sí |
| `Esperando a Tailscale...` en el registro | Que Tailscale esté iniciado en ese equipo |
| `define "owner"` en el registro | El equipo está etiquetado: agrega `owner` a su `deck.json` |
| Un equipo sale sin señal en la barra | Que esté encendido y conectado a Tailscale |
| Un botón sale apagado | Que su programa esté instalado; compruébalo con `--check` |
| No aparecen los escritorios | Que el servicio haya arrancado dentro de la sesión de Hyprland |

Registros:

    journalctl --user -u und3rdeck -f        # Linux
    tail -f ~/Library/Logs/und3rdeck.log     # macOS
    docker compose logs -f                   # servidor
