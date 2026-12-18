#!/usr/bin/env bash
# Arranque de un paso para Mac/Linux: crea el entorno, instala y abre la app en http://127.0.0.1:8000
set -e
cd "$(dirname "$0")"
command -v python3 >/dev/null || { echo "Necesitas instalar Python 3.11 o superior: https://www.python.org/downloads/"; exit 1; }
[ -d .venv ] || python3 -m venv .venv
. .venv/bin/activate
pip install -q -r requirements.txt
if [ -z "$OPENAI_API_KEY" ]; then
  echo "Sin clave de OpenAI la app funciona en 'modo reglas' (menos potente)."
  read -r -s -p "Pega tu clave de OpenAI (Enter para omitir; no se guarda en ningún fichero): " OPENAI_API_KEY; echo
  export OPENAI_API_KEY
fi
echo "Abre http://127.0.0.1:8000 en tu navegador (Ctrl+C para parar)"
exec python -m fraudguard
