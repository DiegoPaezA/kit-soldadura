#!/bin/sh
# Compila todos los ejemplos para Arduino Nano y falla si alguno no compila.
# Deja cada .hex en arduino/hex/: son los que ejecuta el simulador.
# Uso: herramientas/compilar-ejemplos.sh          (necesita arduino-cli)
#      ARDUINO_CLI=/ruta/arduino-cli TRABAJOS=4 herramientas/compilar-ejemplos.sh
cd "$(dirname "$0")/.." || exit 1
export CLI="${ARDUINO_CLI:-arduino-cli}"
export LIB="$PWD/arduino/KitSoldadura"
export HEX="$PWD/arduino/hex"; mkdir -p "$HEX"
TMP="$(mktemp -d)"; export TMP
trap 'rm -rf "$TMP"' EXIT
find "$LIB/examples" -name '*.ino' -print0 | xargs -0 -n 1 -P "${TRABAJOS:-4}" sh -c '
  n=$(basename "$1" .ino)
  if "$CLI" compile --fqbn arduino:avr:nano --warnings all --library "$LIB" \
       --build-path "$TMP/$n" "$(dirname "$1")" > "$TMP/$n.log" 2>&1; then
    echo "OK    $n  $(grep -Eo "\([0-9]+%\)" "$TMP/$n.log" | tr "\n" " ")"
    cp "$TMP/$n/$n.ino.hex" "$HEX/$n.hex"
    shasum -a 256 < "$1" | cut -d" " -f1 > "$HEX/$n.sha256"   # detecta .hex desactualizados
  else
    echo "ERROR $n"; cat "$TMP/$n.log"; touch "$TMP/fallo"
  fi
  grep -n "$n.ino.*warning" "$TMP/$n.log"; true
' _
total=$(find "$LIB/examples" -name '*.ino' | wc -l | tr -d ' ')
if [ -e "$TMP/fallo" ]; then echo "Hay ejemplos con errores"; exit 1; fi
echo "$total ejemplos compilados sin errores"
