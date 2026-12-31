# Kit de Soldadura V1: manual, ejemplos y simulador

Manual web, PDF, 34 ejemplos de Arduino y simulador de la placa didáctica con Arduino Nano.

**En línea: https://kit.diegopaeza.com**

**La página que se sube a internet es la carpeta `publicar/`.** Para verla en tu computador, abre `publicar/index.html`.

| Carpeta | Contenido |
|---|---|
| **`publicar/`** | **La página terminada: web, simulador y descargas.** Se genera sola, no se edita a mano |
| `arduino/KitSoldadura/` | Biblioteca de Arduino. Cada ejemplo tiene su `.ino` y su `guia.json` |
| `arduino/hex/` | Programas compilados que ejecuta el simulador |
| `contenido/` | Datos de la placa, textos del manual, autor (`sitio.mjs`) y logo (`marca/`) |
| `diseno/` | Estilos, interacción y simulador |
| `herramientas/` | Compilar, construir la página, dibujar los iconos (`iconos.mjs`) y generar el PDF |
| `impresion/` | Versión intermedia con la que se crea el PDF |
| `pruebas/` | Ejecutan cada `.hex` en la placa simulada |

## Cambiar algo

```sh
herramientas/compilar-ejemplos.sh     # si cambiaste un .ino (necesita arduino-cli y las bibliotecas)
node --test pruebas/*.test.mjs        # comprobar los ejemplos
node herramientas/generar-pdf.mjs     # reconstruir publicar/ y el PDF (necesita Chrome y poppler)
```

`node herramientas/construir.mjs` reconstruye solo el sitio. Si un `.ino` cambió y no se compiló, se detiene y lo indica.

Preparar arduino-cli: `arduino-cli core install arduino:avr` y
`arduino-cli lib install Servo SD "LiquidCrystal I2C" "DHT sensor library" "Adafruit Unified Sensor"`.

## Agregar un ejemplo

1. Crea `arduino/KitSoldadura/examples/<tema>/<Nombre>/<Nombre>.ino`.
2. Copia el `guia.json` de otro ejemplo y cambia sus textos, `partes` y `simulador` (las conexiones iniciales).
3. Añade una prueba en `pruebas/` y ejecuta los tres comandos. La página, el catálogo, el simulador y el PDF se actualizan solos.

## Publicar

GitHub guarda el proyecto y Vercel publica la carpeta `publicar/`.

1. En Vercel, importa este repositorio. `vercel.json` ya indica la carpeta: no hay que cambiar nada.
2. Cada cambio que se sube a `main` actualiza la página.
3. Si la dirección final no es la de `contenido/sitio.mjs`, cámbiala allí y vuelve a generar el PDF.

También funciona en Netlify (`netlify.toml`) y en Cloudflare Pages, con `publicar` como carpeta de salida y sin comando de compilación.

## Licencia y cómo citar

Copyright (c) 2026-2027 Diego Páez Ardila. Puedes usar, copiar y adaptar este trabajo, siempre que des crédito al autor.

- **Código** (`arduino/`, `diseno/js/`, `diseno/css/`, `herramientas/`, `pruebas/`): [MIT](LICENSE). Conserva el aviso de autoría en las copias.
- **Manual, textos, dibujos, esquemático y diseño de la placa**: [Creative Commons Atribución 4.0](LICENSE-CC-BY-4.0.txt). Nombra al autor, enlaza la licencia e indica los cambios.
- **Nombre y logo personal del autor** (`contenido/marca/`): no se licencian. Úsalos solo para dar crédito.

Cita sugerida:

> Páez Ardila, D. (2027). *Kit de Soldadura V1: manual, ejemplos y simulador*. Instituto Técnico Veintiséis de Marzo. https://kit.diegopaeza.com/

## Licencias de terceros

Emulador [avr8js](https://github.com/wokwi/avr8js) (MIT). Fuentes Atkinson Hyperlegible, Barlow e IBM Plex Mono (SIL OFL; textos en `diseno/fonts/`).
