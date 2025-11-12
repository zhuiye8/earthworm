@echo off
echo Starting frontend static server on port 3000...
where npx >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npx was not found. Install Node.js 20+ from https://nodejs.org/.
    pause
    exit /b 1
)
npx serve .output\public -l 3000
