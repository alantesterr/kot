@echo off
chcp 65001 >nul
title Kot uchenyi
cd /d "%~dp0"
start "" http://127.0.0.1:8152/
python server.py || py -3 server.py
pause
