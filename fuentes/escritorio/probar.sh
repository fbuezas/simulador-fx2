#!/usr/bin/env bash
# probar.sh <ejecutable>: abre dos veces la aplicación con FX2_PRUEBA (ver probar.js) y espera que se cierre sola con OFF.
# Si está socat (Linux), prueba además el puerto serie contra un aparato simulado (aparato.js).
set -eu
cable=
if command -v socat > /dev/null && [ "$(uname)" = Linux ]; then
  cable=$(mktemp -d); export FX2_PUERTO=$cable/puerto
  socat "pty,raw,echo=0,link=$FX2_PUERTO" "EXEC:node $PWD/aparato.js $cable/llego" & socat=$!
  trap 'kill $socat 2>/dev/null || true' EXIT
fi
for vez in 1 2; do
  FX2_PRUEBA=1 "$1" & p=$!
  for ((i = 0; i < 60; i++)); do kill -0 $p 2>/dev/null || break; sleep 1; done
  if kill -0 $p 2>/dev/null; then kill $p; echo "FALLA: la vez $vez no se cerró"; exit 1; fi
  wait $p || { echo "FALLA: la vez $vez terminó con error"; exit 1; }
done
ls ~/Downloads/pantalla-fx2.png 2>/dev/null || ls ~/pantalla-fx2.png || { echo 'FALLA: H-COPY no guardó la captura'; exit 1; }
if [ -n "$cable" ]; then grep -qx 'A=7' "$cable/llego" || { echo 'FALLA: Send no llegó por el puerto serie'; exit 1; }; echo 'Bien: Send y Receive por el puerto serie'; fi
echo 'Bien: abre, calcula, guarda la captura, se cierra con OFF y recuerda el resultado'
