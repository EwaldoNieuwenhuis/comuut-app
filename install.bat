@echo off
REM Comuut App - Quick Install Script voor Windows

echo.
echo  Comuut App - Quick Install
echo ==============================
echo.

REM Check if Node.js is installed
echo Checking Node.js...
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo X Node.js is niet geinstalleerd!
    echo   Download van: https://nodejs.org/
    echo   Versie 18 of hoger is vereist.
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo V Node.js %NODE_VERSION% gevonden

REM Check if npm is installed
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo X npm is niet geinstalleerd!
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
echo V npm %NPM_VERSION% gevonden
echo.

REM Check if package.json exists
if not exist "package.json" (
    echo X package.json niet gevonden!
    echo   Zorg dat je in de comuut-app folder bent.
    pause
    exit /b 1
)

echo V package.json gevonden
echo.

REM Install dependencies
echo Installeren dependencies...
echo Dit kan 1-2 minuten duren...
echo.

call npm install

if %ERRORLEVEL% EQU 0 (
    echo.
    echo V Dependencies succesvol geinstalleerd!
    echo.
    echo  Installatie compleet!
    echo.
    echo Start de app met:
    echo   npm run dev
    echo.
    echo Open vervolgens in je browser:
    echo   http://localhost:5173
    echo.
) else (
    echo.
    echo X Er ging iets mis tijdens installatie
    echo   Zie INSTALL.md voor troubleshooting
    echo.
)

pause
