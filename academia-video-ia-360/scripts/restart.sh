#!/bin/sh
# Reconstruye y reinicia el servidor local de producción (solo para pruebas)
cd "$(dirname "$0")/.."
pkill -f "next-server" 2>/dev/null; sleep 1
npm run build >/dev/null 2>&1 || { echo "build falló"; exit 1; }
set -a; . ./.env; set +a
nohup npx next start -p 3360 > "${LOG:-/tmp/avia-server.log}" 2>&1 &
sleep 4; curl -s -o /dev/null -w "servidor: %{http_code}\n" localhost:3360/
