@echo off
setlocal
set "edge=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%edge%" set "edge=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if not exist "%edge%" goto browser
start "" "%edge%" --app="%~dp0index.html" --window-size=1440,910
exit /b
:browser
start "" "%~dp0index.html"
