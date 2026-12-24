@echo off
cd /d "%~dp0"
title Konsul
chcp 65001 >nul
where py >nul 2>nul
if not errorlevel 1 goto withpy
where python >nul 2>nul
if not errorlevel 1 goto withpython
echo.
echo  Nuzhen Python. Kak postavit, napisano v fayle, on seychas otkroetsya.
for %%f in (*.txt) do start "" "%%f"
goto done
:withpy
py -3 konsul.py %*
goto done
:withpython
python konsul.py %*
:done
pause
