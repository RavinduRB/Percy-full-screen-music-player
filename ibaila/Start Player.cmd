@echo off
cd /d "%~dp0"
start "Percy player server" /min node server.cjs
timeout /t 1 /nobreak >nul
set "edge=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%edge%" set "edge=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if exist "%edge%" (
  start "" "%edge%" --app=http://127.0.0.1:8176/?desktop=1
) else (
  start "" http://127.0.0.1:8176
)
