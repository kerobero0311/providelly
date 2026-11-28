@echo off
REM ============================================================
REM  Terroir Direct - deploiement Cloudflare (Workers + D1 + assets)
REM  Double-cliquez ce fichier pour mettre le site en ligne.
REM ============================================================
cd /d "%~dp0"
echo.
echo == Deploiement de Terroir Direct ==
echo.
call wrangler deploy
echo.
echo ------------------------------------------------------------
echo  Termine. Site  : https://terroir-direct.erroir-irect.workers.dev
echo          Admin  : https://terroir-direct.erroir-irect.workers.dev/admin
echo ------------------------------------------------------------
pause
