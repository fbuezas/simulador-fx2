#!/usr/bin/env bash
# probar.sh <ejecutable>: abre dos veces la aplicación con FX2_PRUEBA (ver probar.js) y espera que se cierre sola con OFF.
set -eu
for vez in 1 2; do
  FX2_PRUEBA=1 "$1" & p=$!
  for ((i = 0; i < 60; i++)); do kill -0 $p 2>/dev/null || break; sleep 1; done
  if kill -0 $p 2>/dev/null; then kill $p; echo "FALLA: la vez $vez no se cerró"; exit 1; fi
  wait $p || { echo "FALLA: la vez $vez terminó con error"; exit 1; }
done
ls ~/Downloads/pantalla-fx2.png 2>/dev/null || ls ~/pantalla-fx2.png || { echo 'FALLA: H-COPY no guardó la captura'; exit 1; }
echo 'Bien: abre, calcula, guarda la captura, se cierra con OFF y recuerda el resultado'
