@echo off
REM ============================================================
REM  Providelly - deploiement Cloudflare (Workers + D1 + assets)
REM  Double-cliquez ce fichier pour mettre le site en ligne.
REM ============================================================
cd /d "%~dp0"
echo.
echo == Deploiement de Providelly ==
echo.
call wrangler deploy
echo.
echo ------------------------------------------------------------
echo  Termine. Site  : https://providelly.erroir-irect.workers.dev
echo          Admin  : https://providelly.erroir-irect.workers.dev/admin
echo ------------------------------------------------------------
rem Controle des adresses en ligne (Projects\_commun\supervision_html.bat)
set "SUPERV=%~dp0..\_commun\supervision_html.bat"
if exist "%SUPERV%" (
  echo.
  echo  Controle du site en ligne...
  call "%SUPERV%" projet TerroirDirect silencieux
  choice /C ON /T 15 /D N /M " Ouvrir la supervision de tous les sites"
  if not errorlevel 2 call "%SUPERV%"
)
pause
