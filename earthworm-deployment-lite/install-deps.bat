@echo off
echo ==========================================
echo   Earthworm Dependency Installer
echo ==========================================
echo.
echo [INFO] This will install workspace dependencies with pnpm.
echo [INFO] Run this once after copying the package to the server.
echo.

where pnpm >nul 2>&1
if errorlevel 1 (
    echo [ERROR] pnpm was not found in PATH.
    echo Install it via "npm install -g pnpm" or enable Corepack.
    pause
    exit /b 1
)

echo [1/2] Installing dependencies from pnpm-lock.yaml ...
pnpm install --frozen-lockfile
if errorlevel 1 (
    echo [ERROR] pnpm install failed.
    pause
    exit /b 1
)

echo [2/2] Building shared schema bundle...
pnpm schema:build
if errorlevel 1 (
    echo [ERROR] Schema build failed.
    pause
    exit /b 1
)

echo.
echo [OK] Dependencies installed successfully!
echo You can now run start-server.bat.
echo.
pause
