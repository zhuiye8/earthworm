@echo off
echo ==========================================
echo   Database Initialization
echo ==========================================
echo.
echo [INFO] This script will initialize the database and upload course data.
echo [INFO] Make sure Docker services are running and dependencies are installed!
echo.

if not exist "packages\db\node_modules" (
    echo [ERROR] packages\db node_modules not found.
    echo Run install-deps.bat first.
    pause
    exit /b 1
)

if not exist "packages\xingrong-courses\node_modules" (
    echo [ERROR] packages\xingrong-courses node_modules not found.
    echo Run install-deps.bat first.
    pause
    exit /b 1
)

pause

set NODE_ENV=prod

echo.
echo [1/2] Running database migrations...
cd packages\db
call npx tsx src/migrate.ts
if errorlevel 1 (
    echo [ERROR] Database migration failed!
    cd ..\..
    pause
    exit /b 1
)
cd ..\..
echo [OK] Database tables created
echo.

echo [2/2] Uploading course data...
cd packages\xingrong-courses
call npx tsx src/seed.ts
if errorlevel 1 (
    echo [ERROR] Course data upload failed!
    cd ..\..
    pause
    exit /b 1
)
cd ..\..
echo [OK] Course data uploaded
echo.

echo ==========================================
echo   Database Initialization Complete!
echo ==========================================
echo.
pause
