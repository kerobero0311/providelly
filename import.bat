@echo off
REM ============================================================
REM  Terroir Direct - import de VRAIES entreprises (open data SIRENE)
REM  Usage : import.bat 60   (departement, defaut 60 = Oise)
REM ============================================================
cd /d "%~dp0"
set DEP=%1
if "%DEP%"=="" set DEP=60
echo.
echo == Import des entreprises alimentaires du departement %DEP% ==
py scripts\import_reel.py %DEP% scripts\import_reel.sql
if errorlevel 1 ( echo Echec de l'extraction. & pause & exit /b 1 )
echo.
echo == Chargement dans la base D1 ==
call wrangler d1 execute terroir-direct --remote --file=scripts\import_reel.sql
echo.
echo Termine pour le departement %DEP%.
pause
