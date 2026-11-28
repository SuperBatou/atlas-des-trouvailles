@echo off
setlocal
cd /d "%~dp0app"

if not exist "node_modules" (
  echo Installation des dependances...
  call npm install
  if errorlevel 1 (
    echo.
    echo Echec de l'installation des dependances.
    pause
    exit /b 1
  )
)

echo Lancement de L'Atlas des Trouvailles...
call npm run dev -- --open

pause
