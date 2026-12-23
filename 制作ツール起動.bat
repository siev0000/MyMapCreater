@echo off
cd /d "%~dp0"
if /i "%~1"=="--background" (
    python tools\preview_server.py --background
) else (
    python tools\preview_server.py
)
if errorlevel 1 pause
