@echo off
cd /d "%~dp0"
python tools\preview_server.py --stop
if errorlevel 1 pause
