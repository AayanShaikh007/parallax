@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Install Node.js 22 or newer to run Parallax.
  pause
  exit /b 1
)
node server.mjs --open
if errorlevel 1 pause
