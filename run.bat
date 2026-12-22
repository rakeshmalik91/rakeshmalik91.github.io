@echo off
setlocal
cd /d "%~dp0"

set "PORT=8000"
if not "%~1"=="" set "PORT=%~1"

where python >nul 2>nul
if errorlevel 1 (
  echo Python is required to run the local server.
  pause
  exit /b 1
)

echo Serving %CD% at http://localhost:%PORT%/
start "" "http://localhost:%PORT%/"
python -m http.server %PORT%
