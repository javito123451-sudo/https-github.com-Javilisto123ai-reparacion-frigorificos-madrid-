@echo off
REM Arranque de un paso para Windows: crea el entorno, instala y abre la app en http://127.0.0.1:8000
cd /d "%~dp0"
where python >nul 2>nul || (echo Necesitas instalar Python 3.11 o superior: https://www.python.org/downloads/ & pause & exit /b 1)
if not exist .venv python -m venv .venv
call .venv\Scripts\activate
pip install -q -r requirements.txt
if "%OPENAI_API_KEY%"=="" (
  echo Sin clave de OpenAI la app funciona en "modo reglas" ^(menos potente^).
  set /p OPENAI_API_KEY=Pega tu clave de OpenAI ^(Enter para omitir^): 
)
echo Abre http://127.0.0.1:8000 en tu navegador ^(Ctrl+C para parar^)
python -m fraudguard
pause
